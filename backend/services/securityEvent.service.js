import { query } from "../config/db.js";

function safeMetadata(value) {
  try {
    return JSON.parse(
      JSON.stringify(value ?? {}, (_key, item) =>
        typeof item === "bigint" ? item.toString() : item
      )
    );
  } catch {
    return {
      serializationError: true,
    };
  }
}

function truncateText(value, max = 12000) {
  if (value == null) return null;
  const text = String(value);
  return text.length > max ? text.slice(0, max) : text;
}

export async function recordSecurityEvent({
  eventType,
  severity = "info",
  actorType = "system",
  actorId = null,
  ipAddress = null,
  userAgent = null,
  metadata = {},
} = {}) {
  if (!eventType) return null;

  try {
    const result = await query(
      `
      insert into public.security_events (
        event_type,
        severity,
        actor_type,
        actor_id,
        ip_address,
        user_agent,
        metadata
      )
      values ($1, $2, $3, $4, $5, $6, $7::jsonb)
      returning id, event_type, severity, created_at
      `,
      [
        truncateText(eventType, 120),
        severity,
        actorType,
        actorId,
        ipAddress,
        truncateText(userAgent, 1000),
        JSON.stringify(safeMetadata(metadata)),
      ]
    );

    return result.rows[0] || null;
  } catch (error) {
    // Security logging must never take the application down.
    console.error("Security event logging failed:", error.message);
    return null;
  }
}

export async function listSecurityEvents(limit = 50) {
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);

  const result = await query(
    `
    select
      id,
      event_type,
      severity,
      actor_type,
      actor_id,
      ip_address,
      user_agent,
      metadata,
      created_at
    from public.security_events
    order by created_at desc
    limit $1
    `,
    [safeLimit]
  );

  return result.rows;
}
