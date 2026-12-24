import { randomUUID } from "node:crypto";

import { query } from "../config/db.js";
import {
  createDiagnostic,
  diagnosticFromError,
} from "./securityDiagnostics.service.js";
import { recordSecurityEvent } from "./securityEvent.service.js";

const openIncidents = new Map();

function createIncidentId() {
  const compact = new Date().toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);

  return `INC-${compact}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export async function ensureServiceIncident({
  service,
  errorCode,
  message,
  stack = null,
  location = null,
  stage = null,
  exitCode = null,
  signal = null,
  metadata = {},
} = {}) {
  if (!service) return null;

  const existing = openIncidents.get(service);
  if (existing) {
    existing.updatedAt = new Date().toISOString();
    existing.lastError = createDiagnostic({
      errorCode,
      message,
      stack,
      location,
      stage,
      exitCode,
      signal,
      extra: metadata,
    });
    return clone(existing);
  }

  const incident = {
    incidentId: createIncidentId(),
    service,
    status: "open",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    recoveryAttempts: 0,
    maxRecoveryAttempts: 3,
    lastError: createDiagnostic({
      errorCode,
      message,
      stack,
      location,
      stage,
      exitCode,
      signal,
      extra: metadata,
    }),
  };

  openIncidents.set(service, incident);

  await recordSecurityEvent({
    eventType: "service_failure",
    severity: "warning",
    actorType: "system",
    metadata: incident,
  });

  return clone(incident);
}

export async function ensureErrorIncident({
  service,
  error,
  fallbackCode,
  stage,
  metadata = {},
} = {}) {
  const diagnostic = diagnosticFromError(error, fallbackCode, stage);

  return ensureServiceIncident({
    service,
    errorCode: diagnostic.errorCode,
    message: diagnostic.message,
    stack: diagnostic.stack,
    location: diagnostic.location,
    stage: diagnostic.stage,
    exitCode: diagnostic.exitCode,
    signal: diagnostic.signal,
    metadata: {
      ...metadata,
    },
  });
}

export function getOpenIncident(service) {
  const incident = openIncidents.get(service);
  return incident ? clone(incident) : null;
}

export function getOpenIncidents() {
  return [...openIncidents.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(clone);
}

export async function markIncidentCritical(service, reason = null) {
  const incident = openIncidents.get(service);
  if (!incident) return null;

  if (incident.status === "critical") {
    return clone(incident);
  }

  incident.status = "critical";
  incident.updatedAt = new Date().toISOString();
  incident.criticalReason = reason || "Automatic recovery limit reached.";

  await recordSecurityEvent({
    eventType: "critical_incident",
    severity: "critical",
    actorType: "system",
    metadata: clone(incident),
  });

  return clone(incident);
}

export async function resolveServiceIncident(
  service,
  { resolution = "Service recovered.", actorType = "system", actorId = null } = {}
) {
  const incident = openIncidents.get(service);
  if (!incident) return null;

  incident.status = "resolved";
  incident.updatedAt = new Date().toISOString();
  incident.resolution = resolution;

  openIncidents.delete(service);

  await recordSecurityEvent({
    eventType: "service_recovered",
    severity: "info",
    actorType,
    actorId,
    metadata: clone(incident),
  });

  return clone(incident);
}

export async function listRecentPersistedIncidents(limit = 30) {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);

  const result = await query(
    `
    select
      id,
      event_type,
      severity,
      metadata,
      created_at
    from public.security_events
    where metadata ? 'incidentId'
      and event_type in (
        'service_failure',
        'critical_incident',
        'service_recovered',
        'service_recovery_failed'
      )
    order by created_at desc
    limit $1
    `,
    [safeLimit]
  );

  return result.rows;
}
