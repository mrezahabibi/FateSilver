import { env } from "../config/env.js";

function configured(value) {
  return Boolean(value);
}

export function getSecurityEnvironmentHealth() {
  const externalMonitoringConfigured =
    process.env.EXTERNAL_MONITORING_ENABLED === "true" ||
    configured(process.env.EXTERNAL_MONITORING_URL);

  return {
    nodeEnv: env.nodeEnv,
    production: env.isProduction,
    dependencies: {
      database: {
        configured: configured(env.databaseUrl),
        label: "Database",
      },
      sms: {
        configured: Boolean(env.smsIr?.isConfigured),
        label: "SMS Provider",
      },
      smtp: {
        configured: Boolean(env.smtp?.isConfigured),
        label: "SMTP",
      },
      nerkh: {
        configured: Boolean(env.nerkh?.apiCode),
        label: "Nerkh API",
      },
      externalMonitoring: {
        configured: externalMonitoringConfigured,
        label: "External Monitoring",
      },
    },
    backup: {
      status: "external",
      label: "Database Backup",
      note: "ÙˆØ¶Ø¹ÛŒØª Backup Ø§Ø² Ø¯Ø§Ø®Ù„ Ù¾Ø±Ø¯Ø§Ø²Ø´ Backend ØªØ£ÛŒÛŒØ¯ Ù†Ù…ÛŒâ€ŒØ´ÙˆØ¯ Ùˆ Ø¨Ø§ÛŒØ¯ ØªÙˆØ³Ø· Ø³Ø±ÙˆÛŒØ³ Backup/Provider Ø¨Ø±Ø±Ø³ÛŒ Ø´ÙˆØ¯.",
    },
  };
}
