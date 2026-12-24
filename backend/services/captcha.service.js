import crypto from 'node:crypto';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const ALL = `${LETTERS}${DIGITS}`;

const CAPTCHA_LENGTH = 6;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = Number.POSITIVE_INFINITY;

const store = new Map();

function randomChar(characters) {
  return characters[crypto.randomInt(0, characters.length)];
}

function shuffle(value) {
  const chars = [...value];

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

function hashValue(value) {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
}

function cleanupExpired() {
  const now = Date.now();

  for (const [id, captcha] of store.entries()) {
    if (captcha.expiresAt <= now) {
      store.delete(id);
    }
  }
}

export function createCaptcha() {
  cleanupExpired();

  const characters = [
    randomChar(LETTERS),
    randomChar(LETTERS),
    randomChar(DIGITS),
    randomChar(DIGITS),
    randomChar(ALL),
    randomChar(ALL),
  ];

  const code = shuffle(characters);

  const id = crypto.randomUUID();

  store.set(id, {
    codeHash: hashValue(code),
    expiresAt: Date.now() + CAPTCHA_TTL_MS,
    attempts: 0,
  });

  return {
    id,
    code,
    expiresIn: CAPTCHA_TTL_MS,
  };
}

export function verifyCaptcha(id, code) {
  cleanupExpired();

  const captcha = store.get(id);

  if (!captcha) {
    return {
      valid: false,
      reason: 'expired',
    };
  }

  if (captcha.attempts >= MAX_ATTEMPTS) {
    store.delete(id);

    return {
      valid: false,
      reason: 'too_many_attempts',
    };
  }

  captcha.attempts += 1;

  const normalizedCode = String(code || '')
    .trim()
    .toUpperCase();

  const valid =
    normalizedCode.length === CAPTCHA_LENGTH &&
    hashValue(normalizedCode) === captcha.codeHash;

  if (valid) {
    store.delete(id);

    return {
      valid: true,
    };
  }

  return {
    valid: false,
    reason: 'invalid',
    attemptsRemaining: MAX_ATTEMPTS - captcha.attempts,
  };
}
