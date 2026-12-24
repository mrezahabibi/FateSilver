import { query } from '../config/db.js';
import { env } from '../config/env.js';
import {
  generateToken,
  getClientIp,
  hashToken,
} from '../utils/auth.js';

export async function createAdminSession(
  req,
  adminUserId,
  is2faVerified = false
) {
  const token = generateToken(32);
  const tokenHash = hashToken(token);

  const ttl = is2faVerified
    ? env.session.adminMaxAgeMs
    : env.session.adminPre2faTtlMs;

  await query(
    `
    insert into public.admin_sessions (
      admin_user_id,
      token_hash,
      is_2fa_verified,
      user_agent,
      ip_address,
      expires_at,
      last_seen_at
    )
    values ($1, $2, $3, $4, $5, $6, now())
    `,
    [
      adminUserId,
      tokenHash,
      is2faVerified,
      req.get('user-agent') || null,
      getClientIp(req),
      new Date(Date.now() + ttl),
    ]
  );

  return token;
}

export async function revokeAdminSession(token) {
  if (!token) return;

  await query(
    `
    update public.admin_sessions
    set revoked_at = now()
    where token_hash = $1
      and revoked_at is null
    `,
    [hashToken(token)]
  );
}

export async function revokeAllAdminSessions(
  adminUserId
) {
  if (!adminUserId) return;

  await query(
    `
    update public.admin_sessions
    set revoked_at = now()
    where admin_user_id = $1
      and revoked_at is null
    `,
    [adminUserId]
  );
}



export async function verifyAdminSession(token) {
  if (!token) return null;

  const result = await query(
    `
    select
      s.id,
      s.admin_user_id,
      s.is_2fa_verified,
      s.expires_at,
      s.revoked_at,
      u.email,
      u.username as display_name,
      u.role,
      u.is_active,
      u.must_change_password
    from public.admin_sessions s
    join public.admin_users u
      on u.id = s.admin_user_id
    where s.token_hash = $1
      and s.revoked_at is null
      and s.expires_at > now()
      and u.is_active = true
    limit 1
    `,
    [hashToken(token)]
  );

  const session = result.rows[0];
  if (!session) return null;

  // Extend verified sessions only near expiry.
  // Pre-2FA sessions keep their original short expiration.
  const touched = await query(
    `
    update public.admin_sessions
    set
      last_seen_at = now(),
      expires_at = case
        when is_2fa_verified = true
          and expires_at <= now() + interval '1 hour'
        then now() + ($2::double precision * interval '1 millisecond')
        else expires_at
      end
    where id = $1
      and revoked_at is null
      and expires_at > now()
    returning expires_at
    `,
    [session.id, env.session.adminMaxAgeMs]
  );

  if (!touched.rows[0]) return null;

  session.expires_at = touched.rows[0].expires_at;
  return session;
}
export async function upgradeAdminSessionTo2FA(
  token
) {
  if (!token) return null;

  const result = await query(
    `
    update public.admin_sessions
    set
      is_2fa_verified = true,
      expires_at = $2,
      last_seen_at = now()
    where token_hash = $1
      and revoked_at is null
      and expires_at > now()
      and is_2fa_verified = false
    returning id
    `,
    [
      hashToken(token),
      new Date(Date.now() + env.session.adminMaxAgeMs),
    ]
  );

  return result.rows[0] || null;
}
