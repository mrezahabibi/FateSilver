
import dotenv from 'dotenv';

dotenv.config();

function required(name) {
  const value = process.env[name];

  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function optional(name, fallback = '') {
  const value = process.env[name];

  return value === undefined || value.trim() === ''
    ? fallback
    : value;
}

function optionalInt(name, fallback) {
  const value = process.env[name];
  const parsed = value ? Number.parseInt(value, 10) : NaN;

  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: optional('NODE_ENV', 'development'),

  isProduction:
    optional('NODE_ENV', 'development') === 'production',

  port: optionalInt('PORT', 4000),

  appBaseUrl: optional(
    'APP_BASE_URL',
    'http://localhost:4000'
  ),

  frontendBaseUrl: optional(
    'FRONTEND_BASE_URL',
    'http://localhost:5173'
  ),

  corsAllowedOrigins: optional(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:5173'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .concat(
      optional('NODE_ENV', 'development') === 'production'
        ? [
            'https://apo.liara.cloud',
            'https://fatesilver.ir',
            'https://www.fatesilver.ir',
          ]
        : []
    ),

  databaseUrl: required('DATABASE_URL'),

  session: {
    secret: required('SESSION_SECRET'),

    cookieName: optional(
      'SESSION_COOKIE_NAME',
      'fatesilver_session'
    ),

    maxAgeMs: optionalInt(
      'SESSION_MAX_AGE_MS',
      7 * 24 * 60 * 60 * 1000
    ),

    adminMaxAgeMs: optionalInt(
      'ADMIN_SESSION_MAX_AGE_MS',
      8 * 60 * 60 * 1000
    ),

    adminPre2faTtlMs: optionalInt(
      'ADMIN_PRE_2FA_TTL_MS',
      5 * 60 * 1000
    ),
  },

  bcryptSaltRounds: optionalInt(
    'BCRYPT_SALT_ROUNDS',
    12
  ),

  rateLimit: {
    windowMs: optionalInt(
      'RATE_LIMIT_WINDOW_MS',
      15 * 60 * 1000
    ),

    maxRequests: optionalInt(
      'RATE_LIMIT_MAX_REQUESTS',
      100
    ),

    authMaxRequests: optionalInt(
      'AUTH_RATE_LIMIT_MAX_REQUESTS',
      10
    ),

    otpMaxRequests: optionalInt(
      'OTP_RATE_LIMIT_MAX_REQUESTS',
      5
    ),
  },

  meliPayamak: {
    username: optional('MELIPAYAMAK_USERNAME'),
    password: optional('MELIPAYAMAK_PASSWORD'),
    senderNumber: optional('MELIPAYAMAK_SENDER_NUMBER'),
    otpTemplateId: optional('MELIPAYAMAK_OTP_TEMPLATE_ID'),

    apiBaseUrl: optional(
      'MELIPAYAMAK_API_BASE_URL',
      'https://console.melipayamak.com'
    ),

    otpUrl: optional('MELIPAYAMAK_OTP_URL'),

    get isConfigured() {
      return Boolean(this.otpUrl);
    },
  },

  smtp: {
    host: optional('SMTP_HOST'),

    port: optionalInt(
      'SMTP_PORT',
      587
    ),

    secure:
      optional('SMTP_SECURE', 'false') === 'true',

    user: optional('SMTP_USER'),
    password: optional('SMTP_PASSWORD'),

    fromName: optional(
      'SMTP_FROM_NAME',
      'FateSilver'
    ),

    fromEmail: optional('SMTP_FROM_EMAIL'),

    get isConfigured() {
      return Boolean(
        this.host &&
        this.user &&
        this.password &&
        this.fromEmail
      );
    },
  },

  nerkh: {
    apiCode: optional('NERKH_API_CODE'),

    get isConfigured() {
      return Boolean(this.apiCode);
    },
  },

  silverPrice: {
    apiUrl: optional(
      'COMMODITY_PRICE_API_URL',
      'https://api.commoditypriceapi.com/v2/rates/latest?symbols=XAG'
    ),

    apiKey: optional(
      'COMMODITY_PRICE_API_KEY'
    ),

    get isConfigured() {
      return Boolean(this.apiKey);
    },
  },

  admin2fa: {
    issuer: optional(
      'ADMIN_2FA_ISSUER',
      'FateSilver'
    ),
  },
};

