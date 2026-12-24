import {
  Banknote,
  CircleDollarSign,
  Coins,
  Gem,
  TrendingDown,
  TrendingUp,
  Minus,
  Activity,
} from "lucide-react";

import type { MarketChange, MarketResponse } from "../../api/market";

type CardIcon = typeof Banknote;
type Accent = "blue" | "teal" | "gold" | "silver" | "red" | "green" | "purple";

interface CardData {
  key: string;
  title: string;
  symbol: string;
  icon: CardIcon;
  value?: number | null;
  unit: string;
  format?: "money" | "usd";
  accent: Accent;
  worldPrice?: number | null;
  comparison?: {
    previous: MarketChange;
    twentyFourHours?: MarketChange;
  };
  rateSlug?: string;
}

const accents: Record<Accent, {
  border: string;
  glow: string;
  icon: string;
  badge: string;
  line: string;
  background: string;
}> = {
  blue: {
    border: "border-blue-400/30 hover:border-blue-300/60",
    glow: "shadow-blue-950/40",
    icon: "bg-blue-400/15 text-blue-300 ring-blue-300/20",
    badge: "border-blue-400/25 bg-blue-400/10 text-blue-200",
    line: "from-blue-500/20",
    background: "from-blue-500/[0.13] via-blue-500/[0.035]",
  },
  teal: {
    border: "border-teal-400/30 hover:border-teal-300/60",
    glow: "shadow-teal-950/40",
    icon: "bg-teal-400/15 text-teal-300 ring-teal-300/20",
    badge: "border-teal-400/25 bg-teal-400/10 text-teal-200",
    line: "from-teal-500/20",
    background: "from-teal-500/[0.13] via-teal-500/[0.035]",
  },
  gold: {
    border: "border-amber-400/35 hover:border-amber-300/65",
    glow: "shadow-amber-950/40",
    icon: "bg-amber-400/15 text-amber-300 ring-amber-300/20",
    badge: "border-amber-400/25 bg-amber-400/10 text-amber-200",
    line: "from-amber-500/20",
    background: "from-amber-500/[0.14] via-amber-500/[0.035]",
  },
  silver: {
    border: "border-slate-300/30 hover:border-slate-200/60",
    glow: "shadow-slate-950/40",
    icon: "bg-slate-300/15 text-slate-200 ring-slate-200/20",
    badge: "border-slate-300/25 bg-slate-300/10 text-slate-100",
    line: "from-slate-300/20",
    background: "from-slate-300/[0.13] via-slate-300/[0.035]",
  },
  red: {
    border: "border-rose-400/30 hover:border-rose-300/60",
    glow: "shadow-rose-950/40",
    icon: "bg-rose-400/15 text-rose-300 ring-rose-300/20",
    badge: "border-rose-400/25 bg-rose-400/10 text-rose-200",
    line: "from-rose-500/20",
    background: "from-rose-500/[0.13] via-rose-500/[0.035]",
  },
  green: {
    border: "border-emerald-400/30 hover:border-emerald-300/60",
    glow: "shadow-emerald-950/40",
    icon: "bg-emerald-400/15 text-emerald-300 ring-emerald-300/20",
    badge: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
    line: "from-emerald-500/20",
    background: "from-emerald-500/[0.13] via-emerald-500/[0.035]",
  },
  purple: {
    border: "border-purple-400/30 hover:border-purple-300/60",
    glow: "shadow-purple-950/40",
    icon: "bg-purple-400/15 text-purple-300 ring-purple-300/20",
    badge: "border-purple-400/25 bg-purple-400/10 text-purple-200",
    line: "from-purple-500/20",
    background: "from-purple-500/[0.13] via-purple-500/[0.035]",
  },
};

function formatMoney(value?: number | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 }).format(
    Math.round(value)
  );
}

function formatUSD(value?: number | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatUpdatedAt(value?: string) {
  if (!value) return "—";

  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? value.replace(" ", "T") + "Z"
    : value;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function TrendBadge({
  percent,
  direction,
}: {
  percent?: number | null;
  direction?: "up" | "down" | "same" | "unavailable";
}) {
  if (percent == null || !Number.isFinite(percent)) {
    if (direction === "up" || direction === "down") {
      return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-bold ${
          direction === "up"
            ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
            : "border-rose-400/25 bg-rose-400/10 text-rose-300"
        }`}>
          {direction === "up" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {direction === "up" ? "افزایش" : "کاهش"}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-400">
        <Minus size={14} />
        بدون تغییر
      </span>
    );
  }

  const up = direction ? direction === "up" : percent > 0;
  const down = direction ? direction === "down" : percent < 0;

  if (!up && !down) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-300">
        <Minus size={14} />
        بدون تغییر
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-extrabold ${
      up
        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
        : "border-rose-400/30 bg-rose-400/10 text-rose-300"
    }`}>
      {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
      <span dir="ltr">{Math.abs(percent).toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}%</span>
    </span>
  );
}

function getProviderPreviousChange(
  market: MarketResponse | null,
  slug?: string,
): MarketChange | null {
  const value = slug ? market?.rates?.[slug]?.changePercent : null;

  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value)) ||
    Number(value) === 0
  ) {
    return null;
  }

  const percent = Number(value) * 100;

  return {
    direction: percent > 0 ? "up" : "down",
    percent,
    referenceAt: slug ? market?.rates?.[slug]?.updatedAt ?? null : null,
  };
}
function ChangeRow({
  label,
  change,
}: {
  label: string;
  change?: MarketChange;
}) {
  const direction = change?.direction ?? "unavailable";

  return (
    <div className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-white/[0.09] bg-black/20 px-3 py-2">
      <span className="text-xs text-slate-400">{label}</span>
      <TrendBadge
        direction={direction}
        percent={change?.percent}
      />
    </div>
  );
}

function MarketCard({
  card,
  market,
  featured = false,
}: {
  card: CardData;
  market: MarketResponse | null;
  featured?: boolean;
}) {
  const accent = accents[card.accent];
  const isUSD = card.format === "usd";
  const value = isUSD ? formatUSD(card.value) : formatMoney(card.value);

  return (
    <article className={`group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border bg-slate-950/80 p-4 shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-5 ${accent.border} ${accent.glow}`}>
      <div className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br ${accent.background} to-transparent opacity-90`} />
      <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-36 w-36 rounded-full bg-white/[0.035] blur-3xl transition group-hover:bg-white/[0.07]" />
      <div className={`absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-current to-transparent opacity-40 ${accent.icon.split(" ")[1]}`} />

      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${accent.icon}`}>
          <card.icon size={25} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-4">
        <h3 className={`font-extrabold text-white ${featured ? "text-lg sm:text-xl" : "text-base sm:text-lg"}`}>
          {card.title}
        </h3>
        <p dir="ltr" className="mt-1 text-left text-[10px] font-semibold tracking-[0.12em] text-slate-500 sm:text-xs">
          {card.symbol}
        </p>
      </div>

      <div className="mt-5 min-w-0">
        <div className={`break-words font-black tracking-tight text-white ${featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
          {value}
        </div>
        <div className={`mt-2 text-xs font-medium ${accent.icon.split(" ")[1]}`}>
          {card.unit}
        </div>
      </div>

      {card.worldPrice != null && (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
          <div className="flex items-center gap-2 text-slate-400">
            <Activity size={16} className={accent.icon.split(" ")[1]} />
            <span className="text-xs">قیمت جهانی</span>
          </div>
          <span dir="ltr" className="text-sm font-bold text-slate-100">
            {formatUSD(card.worldPrice)}
          </span>
        </div>
      )}

      {(card.comparison || !["usd", "usdt", "gold18", "silver999"].includes(card.key)) && (
        <div className="mt-auto space-y-2 pt-5">
          <ChangeRow
            label="نسبت به نرخ قبلی"
            change={getProviderPreviousChange(market, card.rateSlug) ?? card.comparison?.previous ?? {
              direction: "unavailable",
              percent: null,
              referenceAt: null,
            }}
          />
          {card.comparison?.twentyFourHours && (
            <ChangeRow
              label="نسبت به ۲۴ ساعت قبل"
              change={card.comparison.twentyFourHours}
            />
          )}
        </div>
      )}
    </article>
  );
}

export interface MarketBoardProps {
  market: MarketResponse | null;
  loading?: boolean;
  variant?: "home" | "full";
}

export default function MarketBoard({
  market,
  loading = false,
  variant = "home",
}: MarketBoardProps) {
  const comparisons = market?.comparisons;

  const homeCards: CardData[] = [
    {
      key: "usd",
      title: "دلار آمریکا",
      symbol: "USD / IRR",
      icon: Banknote,
      value: market?.dollar.toman,
      unit: "تومان",
      accent: "blue",
      worldPrice: 1,
      comparison: comparisons?.dollar,
      rateSlug: "usd",
    },
    {
      key: "usdt",
      title: "تتر",
      symbol: "USDT / IRR",
      icon: CircleDollarSign,
      value: market?.usdt.toman,
      unit: "تومان",
      accent: "teal",
      worldPrice: 1,
      comparison: comparisons?.usdt,
      rateSlug: "tether",
    },
    {
      key: "gold18",
      title: "طلای ۱۸ عیار",
      symbol: "GOLD 18K",
      icon: Gem,
      value: market?.gold.toman18,
      unit: "تومان / گرم",
      accent: "gold",
      worldPrice: market?.gold.usd,
      comparison: comparisons?.gold,
      rateSlug: "gold18",
    },
    {
      key: "silver999",
      title: "نقره ۹۹۹",
      symbol: "SILVER 999",
      icon: Coins,
      value: market?.silver.toman999 ?? market?.silver.toman990,
      unit: "تومان / گرم",
      accent: "silver",
      worldPrice: market?.silver.usd,
      comparison: comparisons?.silver,
      rateSlug: "silver_999_gr",
    },
  ];

  const extraCards: CardData[] = [
    {
      key: "gold24",
      title: "طلای ۲۴ عیار",
      symbol: "GOLD 24K",
      icon: Gem,
      value: market?.gold.toman24,
      unit: "تومان / گرم",
      accent: "gold",
            comparison: comparisons?.gold24,
      rateSlug: "gold24",
    },
    {
      key: "silver925",
      title: "نقره ۹۲۵",
      symbol: "SILVER 925",
      icon: Coins,
      value: market?.silver.toman925,
      unit: "تومان / گرم",
      accent: "silver",
            comparison: comparisons?.silver925,
      rateSlug: "silver_925_gr",
    },
    {
      key: "baharAzadi",
      title: "سکه بهار آزادی",
      symbol: "BAHAR AZADI",
      icon: CircleDollarSign,
      value: market?.coins?.baharAzadi,
      unit: "تومان",
      accent: "red",
            comparison: comparisons?.baharAzadi,
      rateSlug: "sekebaharazadi",
    },
    {
      key: "emami",
      title: "سکه امامی",
      symbol: "EMAMI COIN",
      icon: CircleDollarSign,
      value: market?.coins?.emami,
      unit: "تومان",
      accent: "green",
            comparison: comparisons?.emami,
      rateSlug: "sekeemami",
    },
    {
      key: "half",
      title: "نیم‌سکه",
      symbol: "HALF COIN",
      icon: CircleDollarSign,
      value: market?.coins?.half,
      unit: "تومان",
      accent: "red",
            comparison: comparisons?.half,
      rateSlug: "nimseke",
    },
    {
      key: "quarter",
      title: "ربع‌سکه",
      symbol: "QUARTER COIN",
      icon: CircleDollarSign,
      value: market?.coins?.quarter,
      unit: "تومان",
      accent: "red",
            comparison: comparisons?.quarter,
      rateSlug: "robseke",
    },
    {
      key: "platinum",
      title: "انس جهانی پلاتین",
      symbol: "PLATINUM / OZ",
      icon: Gem,
      value: market?.platinum?.ounceUsd,
      format: "usd",
      unit: "دلار / انس",
      accent: "blue",
            comparison: comparisons?.platinum,
      rateSlug: "ons_platinum",
    },
    {
      key: "palladium",
      title: "انس جهانی پالادیوم",
      symbol: "PALLADIUM / OZ",
      icon: Gem,
      value: market?.palladium?.ounceUsd,
      format: "usd",
      unit: "دلار / انس",
      accent: "purple",
            comparison: comparisons?.palladium,
      rateSlug: "ons_palladium",
    },
  ];

  const gridClass = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";

  const renderCards = (cards: CardData[], featured: boolean) => (
    loading ? (
      <div className={gridClass}>
        {cards.map((card) => (
          <div key={card.key} className="min-h-[245px] animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]" />
        ))}
      </div>
    ) : (
      <div className={gridClass}>
        {cards.map((card) => (
          <MarketCard key={card.key} card={card} market={market} featured={featured} />
        ))}
      </div>
    )
  );

  return (
    <section dir="rtl" className="relative isolate overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#050b18] p-4 shadow-2xl shadow-black/30 sm:p-6 lg:p-7">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.13),transparent_42%),radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.08),transparent_38%)]" />

      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-300/20 bg-blue-400/10 text-blue-300">
              <Activity size={25} />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              {variant === "full" ? "قیمت لحظه‌ای بازار" : "نبض بازار"}
            </h2>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            نرخ روز ارز، طلا، نقره و سکه با به‌روزرسانی دوره‌ای
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 sm:self-auto">
          <span className={`h-2.5 w-2.5 rounded-full ${market?.available ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.75)]" : "bg-amber-400"}`} />
          <div>
            <div className="text-[10px] font-semibold text-slate-500">آخرین به‌روزرسانی</div>
            <div className="mt-1 text-xs font-bold text-slate-200">
              {formatUpdatedAt(market?.updatedAt)}
            </div>
          </div>
        </div>
      </header>

      {market?.stale && (
        <div className="mb-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          داده‌های نمایش‌داده‌شده از آخرین اطلاعات ذخیره‌شده هستند و ممکن است به‌روز نباشند.
        </div>
      )}

      <div className="mb-9">
        {renderCards(homeCards, true)}
      </div>

      {variant === "full" && (
        <>
          <div className="mb-5 flex items-center gap-3 border-t border-white/10 pt-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/10 text-amber-300">
              <Coins size={22} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white sm:text-xl">سایر نرخ‌های مهم بازار</h3>
              <p className="mt-1 text-xs text-slate-500">قیمت‌های تکمیلی طلا، نقره، سکه و فلزات جهانی</p>
            </div>
          </div>
          {renderCards(extraCards, false)}
        </>
      )}

      {market?.available === false && !market?.stale && (
        <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-200">
          دریافت زندهٔ نرخ‌ها موقتاً در دسترس نیست.
        </div>
      )}

      {variant === "home" ? (
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-5 sm:flex-row">
          <p className="text-xs text-slate-500">
            قیمت‌ها به تومان نمایش داده می‌شوند؛ انس جهانی به دلار است.
          </p>
          <a
            href="/market"
            className="group inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-400/[0.08] px-4 py-2.5 text-sm font-bold text-blue-200 transition hover:border-blue-300/60 hover:bg-blue-400/[0.15] hover:text-white"
          >
            مشاهده همه نرخ‌ها
            <span className="transition-transform group-hover:-translate-x-1" aria-hidden="true">←</span>
          </a>
        </div>
      ) : (
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-4 text-[11px] text-slate-600">
          <span>قیمت‌ها به تومان نمایش داده می‌شوند؛ انس جهانی به دلار است.</span>
        </footer>
      )}
    </section>
  );
}
