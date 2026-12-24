import { AppError } from "../../middleware/errorHandler.js";
import { getClientIp } from "../../utils/auth.js";

import { env } from "../../config/env.js";

import {
  runSecurityHealthCheck,
  getLastSecurityHealth,
} from "../../services/securityMonitor.service.js";

import {
  getOpenIncidents,
  listRecentPersistedIncidents,
} from "../../services/securityIncident.service.js";

import { listSecurityEvents } from "../../services/securityEvent.service.js";

import {
  getRecoveryStatus,
  manualRecoverService,
} from "../../services/securityRecovery.service.js";

function getSecurityControls() {
  return {
    helmet: {
      enabled: true,
      label: "Security Headers / Helmet",
    },

    cors: {
      enabled: true,
      label: "Restricted CORS",
    },

    rateLimit: {
      enabled: true,
      label: "General / Authentication / OTP Rate Limits",
    },

    captcha: {
      enabled: true,
      label: "Login CAPTCHA",
    },

    mfa: {
      enabled: true,
      smsOtp: true,
      authenticator: true,
      label: "Multi-Factor Authentication",
    },

    session: {
      enabled: true,
      httpOnly: true,
      preMfaShortSession: true,
      label: "Secure Admin Sessions",
    },

    requestLimit: {
      enabled: true,
      bodyLimit: "1mb",
      label: "Request Body Limit",
    },

    administratorAccessControl: {
      enabled: true,
      label: "Administrator-only Security Access",
    },

    environment: {
      production: env.isProduction,
      nodeEnv: env.nodeEnv,
      label: "Runtime Environment",
    },
  };
}


function getMarketProviderSecurityHealth(health) {
  const market = health?.services?.find(
    (service) => service.id === "market-engine"
  );

  const marketError =
    market?.error?.message ||
    market?.lastError?.message ||
    "";

  const marketSucceeded =
    market?.status === "healthy";

  const nerkhFailed =
    /nerkh|usd price|18k gold|24k gold|gold ounce/i.test(
      marketError
    );

  const gtaSilverFailed =
    /gta silver|silver 990|silver 925|silver ounce/i.test(
      marketError
    );

  const nobitexFailed =
    /nobitex|usdt\/irr/i.test(
      marketError
    );

  function provider(
    id,
    label,
    role,
    failed,
    lastError = null
  ) {
    let status = "unknown";

    if (failed) {
      status = "failed";
    } else if (marketSucceeded) {
      status = "healthy";
    }

    return {
      id,
      label,
      role,
      status,
      lastCheckedAt: market?.lastCheckAt || null,
      lastSuccessAt:
        status === "healthy"
          ? market?.lastSuccessAt || null
          : null,
      lastFailureAt:
        status === "failed"
          ? market?.lastFailureAt || null
          : null,
      lastError:
        status === "failed"
          ? {
              errorCode:
                lastError?.errorCode ||
                market?.error?.errorCode ||
                market?.lastError?.errorCode ||
                "MARKET_PROVIDER_FAILED",
              message:
                lastError?.message ||
                marketError ||
                "Provider health check failed.",
            }
          : null,
    };
  }

  return {
    nerkh: provider(
      "nerkh",
      "Nerkh",
      "USD / Gold",
      nerkhFailed
    ),

    gtaSilver: provider(
      "gta-silver",
      "GTA Silver",
      "Silver",
      gtaSilverFailed
    ),

    nobitex: provider(
      "nobitex",
      "Nobitex",
      "USDT / Crypto",
      nobitexFailed
    ),
  };
}
export async function getSecurityStatus(req, res, next) {
  try {
    const [health, events, recentIncidents] =
      await Promise.all([
        runSecurityHealthCheck(),
        listSecurityEvents(40),
        listRecentPersistedIncidents(20),
      ]);

    res.json({
      role: req.adminSession?.role || null,
      controls: getSecurityControls(),
      health,
      incidents: {
        open: getOpenIncidents(),
        recent: recentIncidents,
      },
      events,
      marketProviders: getMarketProviderSecurityHealth(health),
      uptimeSeconds: Math.round(process.uptime()),
    });
  } catch (error) {
    next(error);
  }
}

export async function getSecurityHealth(req, res, next) {
  try {
    const health =
      (await runSecurityHealthCheck()) ||
      getLastSecurityHealth();

    res.json({
      role: req.adminSession?.role || null,
      health,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSecurityIncidents(_req, res, next) {
  try {
    res.json({
      open: getOpenIncidents(),
      recent: await listRecentPersistedIncidents(50),
    });
  } catch (error) {
    next(error);
  }
}

export async function getSecurityEvents(_req, res, next) {
  try {
    res.json({
      events: await listSecurityEvents(100),
    });
  } catch (error) {
    next(error);
  }
}

export async function recoverSecurityService(req, res, next) {
  try {
    const service = String(req.params.service || "").trim();

    if (!service) {
      throw new AppError(
        "نام سرویس مشخص نشده است.",
        400,
        "SERVICE_REQUIRED"
      );
    }

    const reason =
      typeof req.body?.reason === "string"
        ? req.body.reason.trim().slice(0, 500)
        : "Manual recovery requested by Administrator.";

    const result = await manualRecoverService(service, {
      adminUserId: req.adminSession?.adminUserId || null,
      ipAddress: getClientIp(req),
      userAgent: req.get("user-agent") || null,
      reason:
        reason ||
        "Manual recovery requested by Administrator.",
    });

    if (!result.supported) {
      throw new AppError(
        "برای این سرویس Recovery کنترل‌شده تعریف نشده است.",
        400,
        result.code
      );
    }

    if (!result.success) {
      const error = result.error;

      res.json({
        success: false,
        service,
        error: {
          code:
            error?.code ||
            "MANUAL_RECOVERY_FAILED",
          message:
            error?.message ||
            "بازیابی دستی سرویس موفق نبود.",
          stack:
            env.isProduction
              ? undefined
              : error?.stack || undefined,
        },
        recovery: result.status,
      });

      return;
    }

    res.json({
      success: true,
      service,
      message: "عملیات بازیابی با موفقیت اجرا شد.",
      recovery: result.status,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSecurityRecoveryStatus(_req, res) {
  const services = [
    "database",
    "rss-scheduler",
    "market-engine",
  ];

  res.json({
    services: Object.fromEntries(
      services.map((service) => [
        service,
        getRecoveryStatus(service),
      ])
    ),
  });
}
