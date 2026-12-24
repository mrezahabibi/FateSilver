import { query } from "../config/db.js";

import {
  getRssSchedulerState,
  restartRssScheduler,
} from "./rssScheduler.service.js";
import {
  getMarketData,
  getMarketHealth,
} from "./market.service.js";
import { recordSecurityEvent } from "./securityEvent.service.js";

const MAX_AUTO_RECOVERY_ATTEMPTS = 3;
const RECOVERY_COOLDOWN_MS = 30_000;

const recoveryState = new Map();

const HANDLERS = {
  "rss-scheduler": async () => {
    await restartRssScheduler({ trigger: "recovery" });
    return getRssSchedulerState();
  },

  "market-engine": async () => {
    await getMarketData();
    return getMarketHealth();
  },

  database: async () => {
    await query("select 1 as ok");
    return {
      service: "database",
      status: "healthy",
    };
  },
};

function getState(service) {
  if (!recoveryState.has(service)) {
    recoveryState.set(service, {
      attempts: 0,
      lastAttemptAt: null,
      lastSuccessAt: null,
      lastFailureAt: null,
    });
  }

  return recoveryState.get(service);
}

export function isRecoverySupported(service) {
  return Boolean(HANDLERS[service]);
}

export function getRecoveryStatus(service) {
  return {
    ...getState(service),
    maxAutoAttempts: MAX_AUTO_RECOVERY_ATTEMPTS,
  };
}

export function resetRecoveryState(service) {
  recoveryState.set(service, {
    attempts: 0,
    lastAttemptAt: null,
    lastSuccessAt: new Date().toISOString(),
    lastFailureAt: null,
  });
}

export async function attemptAutoRecovery(
  service,
  { incidentId = null, reason = "Automatic service recovery." } = {}
) {
  if (!isRecoverySupported(service)) {
    return {
      attempted: false,
      success: false,
      reason: "SERVICE_RECOVERY_NOT_SUPPORTED",
      status: getRecoveryStatus(service),
    };
  }

  const state = getState(service);
  const now = Date.now();

  if (
    state.lastAttemptAt &&
    now - Date.parse(state.lastAttemptAt) < RECOVERY_COOLDOWN_MS
  ) {
    return {
      attempted: false,
      success: false,
      reason: "RECOVERY_COOLDOWN",
      status: getRecoveryStatus(service),
    };
  }

  if (state.attempts >= MAX_AUTO_RECOVERY_ATTEMPTS) {
    return {
      attempted: false,
      success: false,
      reason: "RECOVERY_LIMIT_REACHED",
      status: getRecoveryStatus(service),
    };
  }

  state.attempts += 1;
  state.lastAttemptAt = new Date().toISOString();

  await recordSecurityEvent({
    eventType: "auto_recovery_started",
    severity: "warning",
    actorType: "system",
    metadata: {
      incidentId,
      service,
      attempt: state.attempts,
      maxAttempts: MAX_AUTO_RECOVERY_ATTEMPTS,
      reason,
    },
  });

  try {
    const result = await HANDLERS[service]();

    state.lastSuccessAt = new Date().toISOString();

    await recordSecurityEvent({
      eventType: "auto_recovery_action_succeeded",
      severity: "info",
      actorType: "system",
      metadata: {
        incidentId,
        service,
        attempt: state.attempts,
      },
    });

    return {
      attempted: true,
      success: true,
      result,
      status: getRecoveryStatus(service),
    };
  } catch (error) {
    state.lastFailureAt = new Date().toISOString();

    await recordSecurityEvent({
      eventType: "service_recovery_failed",
      severity:
        state.attempts >= MAX_AUTO_RECOVERY_ATTEMPTS
          ? "critical"
          : "warning",
      actorType: "system",
      metadata: {
        incidentId,
        service,
        attempt: state.attempts,
        maxAttempts: MAX_AUTO_RECOVERY_ATTEMPTS,
        errorCode: error?.code || "RECOVERY_HANDLER_FAILED",
        message: error?.message || String(error),
        stack: error?.stack || null,
      },
    });

    return {
      attempted: true,
      success: false,
      error,
      status: getRecoveryStatus(service),
    };
  }
}

export async function manualRecoverService(
  service,
  {
    adminUserId = null,
    ipAddress = null,
    userAgent = null,
    reason = "Manual recovery requested by Administrator.",
  } = {}
) {
  if (!isRecoverySupported(service)) {
    return {
      supported: false,
      success: false,
      code: "SERVICE_RECOVERY_NOT_SUPPORTED",
      status: null,
    };
  }

  const state = getState(service);
  state.lastAttemptAt = new Date().toISOString();

  await recordSecurityEvent({
    eventType: "manual_recovery_started",
    severity: "warning",
    actorType: "admin",
    actorId: adminUserId,
    ipAddress,
    userAgent,
    metadata: {
      service,
      reason,
    },
  });

  try {
    const result = await HANDLERS[service]();

    state.lastSuccessAt = new Date().toISOString();

    await recordSecurityEvent({
      eventType: "manual_recovery_succeeded",
      severity: "info",
      actorType: "admin",
      actorId: adminUserId,
      ipAddress,
      userAgent,
      metadata: {
        service,
        reason,
      },
    });

    return {
      supported: true,
      success: true,
      result,
      status: getRecoveryStatus(service),
    };
  } catch (error) {
    state.lastFailureAt = new Date().toISOString();

    await recordSecurityEvent({
      eventType: "manual_recovery_failed",
      severity: "critical",
      actorType: "admin",
      actorId: adminUserId,
      ipAddress,
      userAgent,
      metadata: {
        service,
        reason,
        errorCode: error?.code || "MANUAL_RECOVERY_FAILED",
        message: error?.message || String(error),
        stack: error?.stack || null,
      },
    });

    return {
      supported: true,
      success: false,
      error,
      status: getRecoveryStatus(service),
    };
  }
}

export { MAX_AUTO_RECOVERY_ATTEMPTS };
