import {
  Activity,
  ArrowUpLeft,
  Bell,
  FileText,
  MessageSquare,
  Package,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AdminPageHeader from "../components/AdminPageHeader";

const stats = [
  {
    label: "محصولات",
    value: "—",
    description: "محصول فعال",
    icon: Package,
  },
  {
    label: "مشتریان",
    value: "—",
    description: "ثبت‌شده در سیستم",
    icon: Users,
  },
  {
    label: "درخواست‌ها",
    value: "—",
    description: "در انتظار بررسی",
    icon: MessageSquare,
  },
  {
    label: "اخبار و مقالات",
    value: "—",
    description: "محتوای منتشرشده",
    icon: FileText,
  },
];
const activities = [
  {
    title: "سیستم آماده است",
    description: "داشبورد مدیریت FateSilver فعال شد.",
    time: "اکنون",
    icon: Activity,
  },
  {
    title: "مرکز امنیت",
    description: "کنترل دسترسی و رویدادهای امنیتی از این بخش مدیریت می‌شوند.",
    time: "—",
    icon: ShieldCheck,
  },
  {
    title: "بازار",
    description: "Price Engine و تابلوی نرخ در بخش Market قرار دارند.",
    time: "—",
    icon: TrendingUp,
  },
];


export default function DashboardPage() {
  const navigate = useNavigate();
  return (
    <div dir="rtl">
      <AdminPageHeader
        eyebrow="FATESILVER CONTROL CENTER"
        title="داشبورد"
        description="مرکز مدیریت و کنترل کسب‌وکار FateSilver"
        actions={
          <button
            type="button"
            onClick={() => navigate("/admindashboard/market/board")}
            className="inline-flex items-center gap-2 rounded-xl bg-silver-100 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-white"
          >
            <TrendingUp className="h-4 w-4" />
            تابلوی نرخ
          </button>
        }
      />

      {/* Overview */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-ink-800/90 to-ink-900/90 p-5 transition hover:border-silver-300/20"
            >
              <div className="absolute -left-8 -top-8 h-24 w-24 rounded-full bg-white/[0.025] blur-2xl transition group-hover:bg-white/[0.05]" />

              <div className="relative flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-silver-500">
                    {stat.label}
                  </div>

                  <div className="mt-3 text-3xl font-bold tracking-tight text-silver-50">
                    {stat.value}
                  </div>

                  <div className="mt-2 text-xs text-silver-600">
                    {stat.description}
                  </div>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-silver-400">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Market + System */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold tracking-[0.15em] text-silver-500">
                MARKET
              </div>
              <h3 className="mt-2 text-lg font-semibold text-silver-50">
                وضعیت بازار
              </h3>
            </div>

            <button
              type="button"
              onClick={() => navigate("/admindashboard/market/board")}
              className="flex items-center gap-1 text-xs text-silver-500 transition hover:text-silver-100"
            >
              مشاهده تابلوی نرخ
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="text-xs text-silver-600">نقره ۹۹۹</div>
              <div className="mt-3 text-xl font-bold text-silver-100">
                —
              </div>
              <div className="mt-1 text-[11px] text-silver-600">
                نرخ فروش
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="text-xs text-silver-600">تغییر</div>
              <div className="mt-3 flex items-center gap-1 text-xl font-bold text-silver-100">
                <TrendingUp className="h-4 w-4" />
                —
              </div>
              <div className="mt-1 text-[11px] text-silver-600">
                نسبت به نرخ قبلی
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="text-xs text-silver-600">آخرین بروزرسانی</div>
              <div className="mt-3 text-xl font-bold text-silver-100">
                —
              </div>
              <div className="mt-1 text-[11px] text-silver-600">
                Price Engine
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
          <div className="mb-6">
            <div className="text-xs font-semibold tracking-[0.15em] text-silver-500">
              SYSTEM
            </div>
            <h3 className="mt-2 text-lg font-semibold text-silver-50">
              وضعیت سیستم
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-sm text-silver-300">API</span>
              </div>
              <span className="text-xs text-silver-600">متصل</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-sm text-silver-300">Database</span>
              </div>
              <span className="text-xs text-silver-600">متصل</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-sm text-silver-300">Security</span>
              </div>
              <span className="text-xs text-silver-600">فعال</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-silver-400" />
                <span className="text-sm text-silver-300">Price Engine</span>
              </div>
              <span className="text-xs text-silver-600">آماده</span>
            </div>
          </div>
        </div>
      </section>


      {/* Activity */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold tracking-[0.15em] text-silver-500">
                ACTIVITY
              </div>
              <h3 className="mt-2 text-lg font-semibold text-silver-50">
                فعالیت‌های اخیر
              </h3>
            </div>

            <Activity className="h-5 w-5 text-silver-600" />
          </div>

          <div className="space-y-4">
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  key={activity.title}
                  className="flex gap-4 border-b border-white/5 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-silver-500">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-medium text-silver-200">
                        {activity.title}
                      </div>
                      <div className="shrink-0 text-[10px] text-silver-700">
                        {activity.time}
                      </div>
                    </div>

                    <p className="mt-1 text-xs leading-6 text-silver-600">
                      {activity.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold tracking-[0.15em] text-silver-500">
                MANAGEMENT
              </div>
              <h3 className="mt-2 text-lg font-semibold text-silver-50">
                وضعیت مدیریت
              </h3>
            </div>

            <ShieldCheck className="h-5 w-5 text-silver-600" />
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-silver-400" />
                <span className="text-sm font-medium text-silver-200">
                  احراز هویت دو مرحله‌ای
                </span>
              </div>
              <p className="mt-2 text-xs leading-6 text-silver-600">
                تنظیمات امنیتی حساب‌های مدیریتی از مرکز امنیت کنترل می‌شود.
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-silver-400" />
                <span className="text-sm font-medium text-silver-200">
                  اعلان‌های مدیریتی
                </span>
              </div>
              <p className="mt-2 text-xs leading-6 text-silver-600">
                هشدارهای امنیتی، سیستم و رویدادهای مهم در این بخش قابل مدیریت
                خواهند بود.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
