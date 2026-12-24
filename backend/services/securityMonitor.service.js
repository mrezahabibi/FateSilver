import { query } from "../config/db.js";
import {
  getRssSchedulerState,
} from "./rssScheduler.service.js";
import {
  getMarketData,
  getMarketHealth,
} from "./market.service.js";
import {
  ensureServiceIncident,
  markIncidentCritical,
  resolveServiceIncident,
  getOpenIncident,
} from "./securityIncident.service.js";
import {
  attemptAutoRecovery,
  getRecoveryStatus,
  isRecoverySupported,
  resetRecoveryState,
} from "./securityRecovery.service.js";

const MONITOR_INTERVAL_MS = Math.max(
  30_000,
  Number(process.env.SECURITY_MONITOR_INTERVAL_MS || 60_000)
);

const dbState = {
  status: "unknown",
  lastCheckAt: null,
  lastSuccessAt: null,
  lastFailureAt: null,
  consecutiveFailures: 0,
  lastError: null,
};

let timer = null;
let inFlight = null;
let lastSnapshot = null;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function serviceStatusFromFailures(failures, failedStatus = "degraded") {
  return failures >= 3 ? "critical" : failedStatus;
}

async function checkDatabase() {
  const checkedAt = new Date().toISOString();
  dbState.lastCheckAt = checkedAt;

  try {
    const startedAt = Date.now();
    const result = await query(
      "select 1 as ok, to_regclass('public.security_events') as security_events_table"
    );
    const latencyMs = Date.now() - startedAt;
    const securityEventsReady = Boolean(result.rows[0]?.security_events_table);

    if (!securityEventsReady) {
      const error = new Error(
        "Security events table is missing from the active database."
      );
      error.code = "DATABASE_SECURITY_EVENTS_MISSING";
      throw error;
    }

    dbState.status = "healthy";
    dbState.lastSuccessAt = checkedAt;
    dbState.consecutiveFailures = 0;
    dbState.lastError = null;

    return {
      id: "database",
      label: "Database",
      status: "healthy",
      restartable: true,
      lastCheckAt: checkedAt,
      lastSuccessAt: dbState.lastSuccessAt,
      lastFailureAt: dbState.lastFailureAt,
      consecutiveFailures: 0,
      latencyMs,
      securityEventsReady: true,
      error: null,
      recovery: getRecoveryStatus("database"),
    };
  } catch (error) {
    dbState.status = serviceStatusFromFailures(
      dbState.consecutiveFailures + 1
    );
    dbState.lastFailureAt = checkedAt;
    dbState.consecutiveFailures += 1;
    dbState.lastError = {
      errorCode: "DATABASE_HEALTH_CHECK_FAILED",
      message: error?.message || String(error),
      stack: error?.stack || null,
    };

    return {
      id: "database",
      label: "Database",
      status: serviceStatusFromFailures(dbState.consecutiveFailures),
      restartable: true,
      lastCheckAt: checkedAt,
      lastSuccessAt: dbState.lastSuccessAt,
      lastFailureAt: dbState.lastFailureAt,
      consecutiveFailures: dbState.consecutiveFailures,
      error: dbState.lastError,
      recovery: getRecoveryStatus("database"),
    };
  }
}

function checkApi() {
  return {
    id: "api",
    label: "Backend API",
    status: "healthy",
    restartable: false,
    lastCheckAt: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    consecutiveFailures: 0,
    error: null,
    recovery: null,
    note: "این سرویس از داخل همان پردازه مانیتور می‌شود؛ توقف کامل پردازه فقط با مانیتورینگ بیرونی قابل تشخیص است.",
  };
}

function checkRssScheduler() {
  const state = getRssSchedulerState();

  if (!state.enabled) {
    return {
      id: "rss-scheduler",
      label: state.label,
      status: "disabled",
      restartable: false,
      ...state,
      recovery: getRecoveryStatus("rss-scheduler"),
    };
  }

  let status = state.status;

  if (status === "failed") {
    status = state.consecutiveFailures >= 3
      ? "critical"
      : "degraded";
  } else if (status === "running" || status === "recovering") {
    status = "recovering";
  } else if (status === "stopped") {
    status = "degraded";
  } else if (status !== "healthy") {
    status = "degraded";
  }

  return {
    id: "rss-scheduler",
    label: state.label,
    status,
    restartable: true,
    ...state,
    recovery: getRecoveryStatus("rss-scheduler"),
  };
}

async function checkMarketEngine() {
  const state = getMarketHealth();
  const now = Date.now();
  const lastChecked = state.lastCheckedAt
    ? Date.parse(state.lastCheckedAt)
    : 0;

  const shouldCheck =
    !lastChecked ||
    Number.isNaN(lastChecked) ||
    now - lastChecked >= 5 * 60 * 1000;

  if (shouldCheck) {
    try {
      await getMarketData();
    } catch {
      // getMarketData() already records the diagnostic state.
    }
  }

  const refreshed = getMarketHealth();

  let status = refreshed.status;

  if (status === "failed") {
    status =
      refreshed.consecutiveFailures >= 3
        ? "critical"
        : "degraded";
  }

  return {
    id: "market-engine",
    label: "Market Engine",
    status,
    restartable: true,
    ...refreshed,
    recovery: getRecoveryStatus("market-engine"),
  };
}

async function handleFailure(service) {
  if (
    service.status !== "degraded" &&
    service.status !== "critical"
  ) {
    return service;
  }

  const error = service.error || {
    errorCode: `${service.id.toUpperCase().replaceAll("-", "_")}_FAILED`,
    message: `${service.label} is unhealthy.`,
  };

  const incident = await ensureServiceIncident({
    service: service.id,
    errorCode: error.errorCode,
    message: error.message,
    stack: error.stack || null,
    location: error.location || null,
    stage: error.stage || null,
    exitCode: error.exitCode || null,
    signal: error.signal || null,
    metadata: {
      consecutiveFailures: service.consecutiveFailures || 0,
    },
  });

  service.incidentId = incident?.incidentId || null;

  if (!isRecoverySupported(service.id)) {
    if (service.status === "critical") {
      await markIncidentCritical(
        service.id,
        "Automatic recovery is not supported for this service."
      );
    }
    return service;
  }

  const recoveryStatus = getRecoveryStatus(service.id);

  if (
    recoveryStatus.attempts >= 3
  ) {
    await markIncidentCritical(
      service.id,
      "Automatic recovery limit reached."
    );
    service.status = "critical";
    return service;
  }

  const recovery = await attemptAutoRecovery(service.id, {
    incidentId: incident?.incidentId || null,
    reason: `Automatic recovery for ${service.label}.`,
  });

  service.recovery = recovery.status;

  if (!recovery.attempted) {
    if (recovery.reason === "RECOVERY_LIMIT_REACHED") {
      await markIncidentCritical(
        service.id,
        "Automatic recovery limit reached."
      );
      service.status = "critical";
    }
    return service;
  }

  // Re-check the service after the controlled recovery action.
  let refreshed;

  if (service.id === "rss-scheduler") {
    refreshed = checkRssScheduler();
  } else if (service.id === "market-engine") {
    refreshed = await checkMarketEngine();
  } else if (service.id === "database") {
    refreshed = await checkDatabase();
  }

  if (
    refreshed &&
    refreshed.status === "healthy"
  ) {
    resetRecoveryState(service.id);
    await resolveServiceIncident(service.id, {
      resolution: "Automatic recovery completed successfully.",
    });
    return refreshed;
  }

  if (
    getRecoveryStatus(service.id).attempts >= 3
  ) {
    await markIncidentCritical(
      service.id,
      "Automatic recovery failed after 3 attempts."
    );
    if (refreshed) refreshed.status = "critical";
    return refreshed || service;
  }

  if (refreshed) {
    refreshed.status =
      refreshed.status === "critical"
        ? "critical"
        : "recovering";
    refreshed.incidentId = incident?.incidentId || null;
    return refreshed;
  }

  return service;
}

async function resolveHealthyService(service) {
  if (service.status !== "healthy") {
    return service;
  }

  if (!getOpenIncident(service.id)) {
    resetRecoveryState(service.id);
    return service;
  }

  resetRecoveryState(service.id);
  await resolveServiceIncident(service.id, {
    resolution: "Service returned to healthy state.",
  });

  return service;
}

function computeOverallStatus(services) {
  const active = services.filter(
    (service) => service.status !== "disabled"
  );

  if (active.some((service) => service.status === "critical")) {
    return "critical";
  }

  if (
    active.some(
      (service) =>
        service.status === "degraded" ||
        service.status === "recovering" ||
        service.status === "unknown"
    )
  ) {
    return "degraded";
  }

  return "healthy";
}

async function performHealthCheck() {
  const checkedAt = new Date().toISOString();

  let database = await checkDatabase();
  const api = checkApi();
  let rss = checkRssScheduler();
  let market = await checkMarketEngine();

  database = await handleFailure(database);
  rss = await handleFailure(rss);
  market = await handleFailure(market);

  database = await resolveHealthyService(database);
  rss = await resolveHealthyService(rss);
  market = await resolveHealthyService(market);

  const services = [api, database, rss, market];

  const securityHealth = {
    status: computeOverallStatus(services),
    checkedAt,
    services,
    monitor: {
      intervalMs: MONITOR_INTERVAL_MS,
      intervalSeconds: Math.round(MONITOR_INTERVAL_MS / 1000),
    },
  };

  lastSnapshot = clone(securityHealth);
  return securityHealth;
}

export async function runSecurityHealthCheck() {
  if (inFlight) {
    return inFlight;
  }

  inFlight = performHealthCheck();

  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export function getLastSecurityHealth() {
  return lastSnapshot ? clone(lastSnapshot) : null;
}

export function startSecurityMonitor() {
  if (timer) return () => stopSecurityMonitor();

  void runSecurityHealthCheck();

  timer = globalThis.setInterval(() => {
    void runSecurityHealthCheck();
  }, MONITOR_INTERVAL_MS);

  timer.unref?.();

  console.log(
    `Security monitor: enabled, interval=${Math.round(
      MONITOR_INTERVAL_MS / 1000
    )}s`
  );

  return () => stopSecurityMonitor();
}

export function stopSecurityMonitor() {
  if (!timer) return;

  globalThis.clearInterval(timer);
  timer = null;
}
