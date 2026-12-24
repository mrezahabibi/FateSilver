import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Database,
  RefreshCw,
  Rss,
  Server,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";

import { api } from "@/services/apiClient";

type HealthStatus =
  | "healthy"
  | "degraded"
  | "critical"
  | "recovering"
  | "disabled"
  | "running"
  | "stopped"
  | "failed"
  | "unknown";

interface SecurityControl {
  enabled: boolean;
  label: string;
  bodyLimit?: string;
  httpOnly?: boolean;
  preMfaShortSession?: boolean;
  smsOtp?: boolean;
  authenticator?: boolean;
  production?: boolean;
  nodeEnv?: string;
}

interface Diagnostic {
  errorCode?: string;
  message?: string;
  stage?: string | null;
  location?: {
    file?: string;
    function?: string | null;
    line?: number;
    column?: number;
  } | null;
  exitCode?: number | null;
  signal?: string | null;
  stack?: string | null;
}

interface RecoveryState {
  attempts?: number;
  maxAutoAttempts?: number;
  lastAttemptAt?: string | null;
  lastSuccessAt?: string | null;
  lastFailureAt?: string | null;
}

interface ServiceHealth {
  id: string;
  label: string;
  status: HealthStatus;
  restartable?: boolean;
  enabled?: boolean;
  running?: boolean;
  consecutiveFailures?: number;
  lastCheckAt?: string | null;
  lastSuccessAt?: string | null;
  lastFailureAt?: string | null;
  lastStartAt?: string | null;
  lastFinishAt?: string | null;
  error?: Diagnostic | null;
  lastError?: Diagnostic | null;
  recovery?: RecoveryState | null;
  incidentId?: string | null;
  uptimeSeconds?: number;
  intervalMs?: number;
  note?: string;
}

interface SecurityHealth {
  status: HealthStatus;
  checkedAt: string;
  services: ServiceHealth[];
  monitor: {
    intervalMs: number;
    intervalSeconds: number;
  };
}

interface SecurityEvent {
  id: number;
  event_type: string;
  severity: "info" | "warning" | "critical";
  actor_type?: string | null;
  metadata?: Record<string, unknown>;
  created_at: string;
}

interface Incident {
  incidentId: string;
  service: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  recoveryAttempts: number;
  maxRecoveryAttempts: number;
  lastError?: Diagnostic | null;
  criticalReason?: string;
  resolution?: string;
}

interface SecurityStatusResponse {
  role: string | null;
  controls: Record<string, SecurityControl>;
  health: SecurityHealth;
  incidents: {
    open: Incident[];
    recent: SecurityEvent[];
  };
  events: SecurityEvent[];
  marketProviders: Record<string, ProviderHealth>;
  uptimeSeconds: number;
}


interface ProviderHealth {
  id: string;
  label: string;
  role: string;
  status: "healthy" | "failed" | "unknown";
  lastCheckedAt?: string | null;
  lastSuccessAt?: string | null;
  lastFailureAt?: string | null;
  lastError?: {
    errorCode?: string;
    message?: string;
  } | null;
}
const descriptions: Record<string, string> = {
  helmet: "هدرهای امنیتی و محافظت پایه HTTP.",
  cors: "محدودسازی مبدأهای مجاز برای API.",
  rateLimit: "محدودسازی درخواست‌های عمومی، ورود و OTP.",
  captcha: "محافظت کپچا در فرآیند ورود مدیریت.",
  mfa: "احراز هویت چندمرحله‌ای با SMS و Authenticator.",
  session: "نشست امن HttpOnly و نشست کوتاه پیش از MFA.",
  requestLimit: "محدودیت اندازه درخواست‌های ورودی.",
  administratorAccessControl:
    "دسترسی این بخش فقط برای Administrator.",
  environment: "محیط اجرای واقعی Backend.",
};

const serviceIcons: Record<string, typeof Activity> = {
  api: Server,
  database: Database,
  "rss-scheduler": Rss,
  "market-engine": Zap,
};

function formatTime(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("fa-IR");
}

function statusMeta(status: HealthStatus) {
  switch (status) {
    case "healthy":
      return {
        label: "سالم",
        className:
          "border-emerald-400/20 bg-emerald-400/5 text-emerald-300",
        Icon: CheckCircle2,
      };
    case "recovering":
    case "running":
      return {
        label: "در حال بازیابی",
        className:
          "border-amber-400/20 bg-amber-400/5 text-amber-300",
        Icon: RefreshCw,
      };
    case "disabled":
      return {
        label: "غیرفعال",
        className:
          "border-white/10 bg-white/[0.03] text-silver-500",
        Icon: AlertCircle,
      };
    case "critical":
    case "failed":
      return {
        label: "بحرانی",
        className:
          "border-red-400/20 bg-red-400/5 text-red-300",
        Icon: XCircle,
      };
    case "degraded":
      return {
        label: "ناپایدار",
        className:
          "border-orange-400/20 bg-orange-400/5 text-orange-300",
        Icon: AlertCircle,
      };
    default:
      return {
        label: "نامشخص",
        className:
          "border-white/10 bg-white/[0.03] text-silver-500",
        Icon: AlertCircle,
      };
  }
}

function OverallStatus({ status }: { status: HealthStatus }) {
  const meta = statusMeta(status);
  const Icon = meta.Icon;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${meta.className}`}
    >
      <Icon size={15} />
      {meta.label}
    </div>
  );
}

export default function SecurityPage() {
  const [data, setData] = useState<SecurityStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [recovering, setRecovering] = useState<string | null>(null);

  const loadSecurity = useCallback(async () => {
    try {
      setError("");
      const result = await api.get<SecurityStatusResponse>(
        "/admin/security"
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت وضعیت امنیتی با خطا مواجه شد."
      );
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      await loadSecurity();
      if (mounted) setLoading(false);
    })();

    const timer = window.setInterval(() => {
      if (mounted) void loadSecurity();
    }, 15000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [loadSecurity]);

  const refreshNow = async () => {
    setRefreshing(true);
    await loadSecurity();
    setRefreshing(false);
  };

  const recover = async (service: string) => {
    setRecovering(service);
    setActionError("");

    try {
      const result = await api.post<{
        success: boolean;
        service: string;
        message?: string;
        error?: {
          code?: string;
          message?: string;
        };
      }>(`/admin/security/services/${service}/recover`, {
        reason: "بازیابی دستی از مرکز کنترل امنیت.",
      });

      if (!result.success) {
        setActionError(
          `${result.error?.code || "RECOVERY_FAILED"}: ${
            result.error?.message || "بازیابی موفق نبود."
          }`
        );
      }

      await loadSecurity();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "عملیات بازیابی با خطا مواجه شد."
      );
    } finally {
      setRecovering(null);
    }
  };

  const controls = useMemo(
    () => (data ? Object.entries(data.controls) : []),
    [data]
  );

  const openIncidents = data?.incidents.open ?? [];

  const displayOverallStatus = useMemo<HealthStatus>(() => {
    const statuses =
      data?.health.services?.map(
        (service) => service.status
      ) ?? [];

    if (
      statuses.some(
        (status) =>
          status === "critical" ||
          status === "failed"
      )
    ) {
      return "critical";
    }

    if (
      statuses.some(
        (status) =>
          status === "degraded" ||
          status === "recovering" ||
          status === "stopped" ||
          status === "unknown"
      )
    ) {
      return "degraded";
    }

    return "healthy";
  }, [data]);
  return (
    <main dir="rtl" className="space-y-6">
      <div>
        <div className="text-xs font-semibold tracking-[0.18em] text-silver-500">
          SYSTEM / SECURITY
        </div>
        <h1 className="mt-2 text-2xl font-bold text-silver-50">
          مرکز کنترل امنیت و سلامت سیستم
        </h1>
        <p className="mt-2 text-sm text-silver-500">
          مانیتورینگ واقعی سرویس‌ها، تشخیص خطا، بازیابی کنترل‌شده و ثبت رویدادها
        </p>
      </div>

      {loading && !data && (
        <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6 text-sm text-silver-400">
          در حال دریافت وضعیت سیستم...
        </div>
      )}

      {!loading && error && !data && (
        <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-sm leading-7 text-red-200">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-2xl border border-orange-400/20 bg-orange-400/5 p-4 text-sm leading-7 text-orange-200">
          {actionError}
        </div>
      )}

      {data && (
        <>
          <section className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-silver-300">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-silver-50">
                    سلامت کلی سیستم
                  </h2>
                  <p className="mt-1 text-xs text-silver-500">
                    آخرین بررسی: {formatTime(data.health.checkedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <OverallStatus status={displayOverallStatus} />
                <button
                  type="button"
                  onClick={refreshNow}
                  disabled={refreshing}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-silver-300 transition hover:bg-white/[0.05] disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={refreshing ? "animate-spin" : ""}
                  />
                  بررسی مجدد
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs text-silver-600">Uptime</div>
                <div className="mt-2 text-lg font-semibold text-silver-100">
                  {Math.floor(data.uptimeSeconds / 3600)}h{" "}
                  {Math.floor((data.uptimeSeconds % 3600) / 60)}m
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs text-silver-600">
                  مانیتورینگ
                </div>
                <div className="mt-2 text-lg font-semibold text-silver-100">
                  هر {data.health.monitor.intervalSeconds}s
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs text-silver-600">
                  رخدادهای باز
                </div>
                <div className="mt-2 text-lg font-semibold text-silver-100">
                  {openIncidents.length}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs text-silver-600">
                  نقش فعلی
                </div>
                <div className="mt-2 text-lg font-semibold text-silver-100">
                  {data.role || "—"}
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            {data.health.services.map((service) => {
              const Icon =
                serviceIcons[service.id] || Activity;
              const meta = statusMeta(service.status);
              const StatusIcon = meta.Icon;
              const diagnostic =
                service.error || service.lastError;

              return (
                <article
                  key={service.id}
                  className="rounded-2xl border border-white/10 bg-ink-900/70 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-silver-400">
                        <Icon size={19} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-silver-100">
                          {service.label}
                        </h3>
                        <p className="mt-1 text-[11px] text-silver-600">
                          آخرین بررسی:{" "}
                          {formatTime(service.lastCheckAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${meta.className}`}
                    >
                      <StatusIcon size={13} />
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg border border-white/10 p-3">
                      <div className="text-silver-600">
                        آخرین موفقیت
                      </div>
                      <div className="mt-1 text-silver-300">
                        {formatTime(service.lastSuccessAt)}
                      </div>
                    </div>

                    <div className="rounded-lg border border-white/10 p-3">
                      <div className="text-silver-600">
                        خطای متوالی
                      </div>
                      <div className="mt-1 text-silver-300">
                        {service.consecutiveFailures ?? 0}
                      </div>
                    </div>
                  </div>

                  {service.recovery && (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs">
                      <span className="text-silver-600">
                        Recovery
                      </span>
                      <span className="text-silver-300">
                        {service.recovery.attempts ?? 0} /{" "}
                        {service.recovery.maxAutoAttempts ?? 3}
                      </span>
                    </div>
                  )}

                  {diagnostic && (
                    <div className="mt-3 rounded-xl border border-red-400/10 bg-red-400/[0.03] p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-red-200">
                        <ShieldAlert size={14} />
                        Diagnostic
                      </div>

                      <div className="mt-3 space-y-2 text-[11px] leading-6">
                        {diagnostic.errorCode && (
                          <div>
                            <span className="text-silver-600">
                              Error Code:
                            </span>{" "}
                            <span className="font-mono text-red-200">
                              {diagnostic.errorCode}
                            </span>
                          </div>
                        )}

                        {diagnostic.message && (
                          <div>
                            <span className="text-silver-600">
                              Message:
                            </span>{" "}
                            <span className="text-silver-300">
                              {diagnostic.message}
                            </span>
                          </div>
                        )}

                        {diagnostic.stage && (
                          <div>
                            <span className="text-silver-600">
                              Stage:
                            </span>{" "}
                            <span className="text-silver-300">
                              {diagnostic.stage}
                            </span>
                          </div>
                        )}

                        {diagnostic.location ? (
                          <div>
                            <span className="text-silver-600">
                              Location:
                            </span>{" "}
                            <span className="font-mono text-silver-300">
                              {diagnostic.location.file}
                              {diagnostic.location.line
                                ? `:${diagnostic.location.line}`
                                : ""}
                              {diagnostic.location.column
                                ? `:${diagnostic.location.column}`
                                : ""}
                              {diagnostic.location.function
                                ? ` — ${diagnostic.location.function}`
                                : ""}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-silver-600">
                              Location:
                            </span>{" "}
                            <span className="text-silver-400">
                              unavailable
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {service.note && (
                    <p className="mt-3 text-[11px] leading-6 text-silver-600">
                      {service.note}
                    </p>
                  )}

                  {service.restartable && service.status !== "healthy" && (
                    <button
                      type="button"
                      onClick={() => void recover(service.id)}
                      disabled={recovering === service.id}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-silver-200 transition hover:bg-white/[0.05] disabled:opacity-50"
                    >
                      <Wrench size={14} />
                      {recovering === service.id
                        ? "در حال بازیابی..."
                        : "بازیابی دستی"}
                    </button>
                  )}
                </article>
              );
            })}
          </section>


          <section className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <div className="flex items-center gap-3">
              <Zap size={20} className="text-silver-300" />
              <div>
                <h2 className="text-lg font-semibold text-silver-50">
                  سلامت Providerهای بازار
                </h2>
                <p className="mt-1 text-xs text-silver-600">
                  وضعیت سرویس‌هایی که Market Engine برای دریافت داده استفاده می‌کند
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-3">
              {Object.values(data.marketProviders).map((provider) => {
                const providerStatus =
                  provider.status === "healthy"
                    ? {
                        label: "سالم",
                        className:
                          "border-emerald-400/20 bg-emerald-400/5 text-emerald-300",
                        Icon: CheckCircle2,
                      }
                    : provider.status === "failed"
                      ? {
                          label: "خراب",
                          className:
                            "border-red-400/20 bg-red-400/5 text-red-300",
                          Icon: XCircle,
                        }
                      : {
                          label: "نامشخص",
                          className:
                            "border-white/10 bg-white/[0.03] text-silver-500",
                          Icon: AlertCircle,
                        };

                const ProviderIcon = providerStatus.Icon;


                return (
                  <article
                    key={provider.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-silver-100">
                          {provider.label}
                        </h3>
                        <p className="mt-1 text-[11px] text-silver-600">
                          {provider.role}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] ${providerStatus.className}`}
                      >
                        <ProviderIcon size={12} />
                        {providerStatus.label}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-[11px] leading-6">
                      <div>
                        <span className="text-silver-600">
                          آخرین بررسی:
                        </span>{" "}
                        <span className="text-silver-300">
                          {formatTime(provider.lastCheckedAt)}
                        </span>
                      </div>

                      <div>
                        <span className="text-silver-600">
                          آخرین موفقیت:
                        </span>{" "}
                        <span className="text-silver-300">
                          {formatTime(provider.lastSuccessAt)}
                        </span>
                      </div>

                      {provider.lastError?.errorCode && (
                        <div>
                          <span className="text-silver-600">
                            Error Code:
                          </span>{" "}
                          <span className="font-mono text-red-200">
                            {provider.lastError.errorCode}
                          </span>
                        </div>
                      )}

                      {provider.lastError?.message && (
                        <div>
                          <span className="text-silver-600">
                            خطا:
                          </span>{" "}
                          <span className="text-red-200">
                            {provider.lastError.message}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          {openIncidents.length > 0 && (
            <section className="rounded-2xl border border-red-400/10 bg-ink-900/70 p-6">
              <div className="flex items-center gap-3">
                <ShieldAlert size={20} className="text-red-300" />
                <div>
                  <h2 className="text-lg font-semibold text-silver-50">
                    رخدادهای باز
                  </h2>
                  <p className="mt-1 text-xs text-silver-600">
                    رخدادهایی که هنوز رفع‌شدن آن‌ها تأیید نشده است
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {openIncidents.map((incident) => (
                  <div
                    key={incident.incidentId}
                    className="rounded-xl border border-white/10 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-red-200">
                        {incident.incidentId}
                      </span>
                      <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-silver-500">
                        {incident.service}
                      </span>
                      <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-silver-500">
                        {incident.recoveryAttempts} /{" "}
                        {incident.maxRecoveryAttempts}
                      </span>
                    </div>

                    <div className="mt-3 text-xs leading-6 text-silver-300">
                      <div>
                        کد خطا:{" "}
                        <span className="font-mono text-red-200">
                          {incident.lastError?.errorCode || "—"}
                        </span>
                      </div>
                      <div>
                        محل:{" "}
                        <span className="font-mono text-silver-300">
                          {incident.lastError?.location?.file
                            ? `${incident.lastError.location.file}:${incident.lastError.location.line || ""}`
                            : "unavailable"}
                        </span>
                      </div>
                      <div>
                        ایجاد: {formatTime(incident.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <div className="flex items-center gap-3">
              <Activity size={20} className="text-silver-300" />
              <div>
                <h2 className="text-lg font-semibold text-silver-50">
                  رویدادهای امنیتی
                </h2>
                <p className="mt-1 text-xs text-silver-600">
                  ثبت خودکار خطاها، بازیابی‌ها و رخدادهای بحرانی
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {data.events.length === 0 ? (
                <div className="rounded-xl border border-white/10 p-4 text-xs text-silver-600">
                  هنوز رویداد ثبت‌شده‌ای وجود ندارد.
                </div>
              ) : (
                data.events.slice(0, 15).map((event) => (
                  <div
                    key={String(event.id)}
                    className="flex flex-col gap-2 rounded-xl border border-white/10 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <div className="font-mono text-xs text-silver-300">
                        {event.event_type}
                      </div>
                      <div className="mt-1 text-[11px] text-silver-600">
                        {typeof event.metadata?.service === "string"
                          ? `سرویس: ${event.metadata.service}`
                          : "system event"}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-silver-600">
                      <span>{event.severity}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={12} />
                        {formatTime(event.created_at)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-silver-300" />
              <div>
                <h2 className="text-lg font-semibold text-silver-50">
                  کنترل‌های امنیتی
                </h2>
                <p className="mt-1 text-xs text-silver-600">
                  وضعیت Policyهای امنیتی فعال؛ این موارد از داخل پنل خاموش نمی‌شوند
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              {controls.map(([key, control]) => (
                <article
                  key={key}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-silver-400">
                        {key === "mfa" ? (
                          <Smartphone size={19} />
                        ) : key === "session" ? (
                          <UserCheck size={19} />
                        ) : key === "administratorAccessControl" ? (
                          <UserCheck size={19} />
                        ) : key === "environment" ? (
                          <Server size={19} />
                        ) : (
                          <ShieldCheck size={19} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-silver-100">
                          {control.label}
                        </h3>
                        <p className="mt-1 text-xs leading-6 text-silver-600">
                          {descriptions[key] ??
                            "کنترل امنیتی فعال در سیستم."}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-2.5 py-1 text-[11px] text-emerald-300">
                      فعال
                    </span>
                  </div>

                  {key === "mfa" && (
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-silver-500">
                      {control.smsOtp && (
                        <span className="rounded-lg border border-white/10 px-2.5 py-1.5">
                          SMS OTP
                        </span>
                      )}
                      {control.authenticator && (
                        <span className="rounded-lg border border-white/10 px-2.5 py-1.5">
                          Authenticator
                        </span>
                      )}
                    </div>
                  )}

                  {key === "session" && (
                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-silver-500">
                      {control.httpOnly && (
                        <span className="rounded-lg border border-white/10 px-2.5 py-1.5">
                          HttpOnly
                        </span>
                      )}
                      {control.preMfaShortSession && (
                        <span className="rounded-lg border border-white/10 px-2.5 py-1.5">
                          Pre-MFA Session
                        </span>
                      )}
                    </div>
                  )}

                  {key === "requestLimit" && control.bodyLimit && (
                    <div className="mt-4 text-xs text-silver-600">
                      سقف درخواست:{" "}
                      <span className="text-silver-300">
                        {control.bodyLimit}
                      </span>
                    </div>
                  )}

                  {key === "environment" && (
                    <div className="mt-4 text-xs text-silver-600">
                      Environment:{" "}
                      <span className="font-mono text-silver-300">
                        {control.nodeEnv || "—"}
                      </span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
