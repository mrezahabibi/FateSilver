import { authenticator } from 'otplib';
import { query } from '../config/db.js';
import { decryptSecret, encryptSecret } from '../utils/encryption.js';

const ENCRYPTED_SECRET_PREFIX = 'enc:v1:';

authenticator.options = {
  step: 30,
  window: 1,
};

function readStoredSecret(value) {
  if (!value) return null;

  return value.startsWith(ENCRYPTED_SECRET_PREFIX)
    ? decryptSecret(value.slice(ENCRYPTED_SECRET_PREFIX.length))
    : value;
}

export function generateAdmin2FASecret(email) {
  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(email, 'FateSilver', secret);

  return { secret, otpauthUrl };
}

export function verifyAdmin2FACode(secret, code) {
  const plainSecret = readStoredSecret(secret);
  if (!plainSecret) return false;

  return authenticator.verify({
    token: String(code),
    secret: plainSecret,
  });
}

export async function saveAdmin2FASecret(adminUserId, secret) {
  const encryptedSecret =
    ENCRYPTED_SECRET_PREFIX + encryptSecret(secret);

  await query(
    `
    update public.admin_users
    set
      two_factor_secret = $2,
      two_factor_enabled = false,
      recovery_codes_hashes = '[]'::jsonb,
      updated_at = now()
    where id = $1
    `,
    [adminUserId, encryptedSecret]
  );
}

export async function getAdmin2FASecret(adminUserId) {
  const result = await query(
    `
    select two_factor_secret
    from public.admin_users
    where id = $1
    limit 1
    `,
    [adminUserId]
  );

  const storedSecret = result.rows[0]?.two_factor_secret || null;
  if (!storedSecret) return null;
  if (storedSecret.startsWith(ENCRYPTED_SECRET_PREFIX)) {
    return readStoredSecret(storedSecret);
  }

  // Upgrade legacy plaintext TOTP secrets the first time they are read.
  const encryptedSecret =
    ENCRYPTED_SECRET_PREFIX + encryptSecret(storedSecret);

  await query(
    `
    update public.admin_users
    set two_factor_secret = $2,
        updated_at = now()
    where id = $1
      and two_factor_secret = $3
    `,
    [adminUserId, encryptedSecret, storedSecret]
  );

  return storedSecret;
}

export async function enableAdmin2FA(adminUserId) {
  await query(
    `
    update public.admin_users
    set
      two_factor_enabled = true,
      updated_at = now()
    where id = $1
    `,
    [adminUserId]
  );
}

export async function disableAdmin2FA(adminUserId) {
  await query(
    `
    update public.admin_users
    set
      two_factor_enabled = false,
      two_factor_secret = null,
      recovery_codes_hashes = '[]'::jsonb,
      updated_at = now()
    where id = $1
    `,
    [adminUserId]
  );
}
