import { useEffect, useState } from "react";
import { fetchMarketPrices, MarketResponse } from "../api/market";

function formatNumber(value?: number) {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("fa-IR").format(
    Math.round(value)
  );
}

function formatUSD(value?: number) {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

export default function MarketPage() {
  const [market, setMarket] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const loadMarket = () => {
    fetchMarketPrices()
      .then(setMarket)
      .catch((error) => {
        console.error("Market error:", error);
      })
      .finally(() => setLoading(false));
  };

  loadMarket();

  const interval = setInterval(loadMarket, 60_000);

  return () => clearInterval(interval);
}, []);
  return (
    <main className="min-h-screen bg-ink-950 px-6 py-24">
      <div className="container-fs">

        <div className="mb-12 text-center">
          <h1 className="text-3xl font-black text-silver-50">
            قیمت لحظه‌ای بازار
          </h1>

          <p className="mt-3 text-silver-500">
            آخرین قیمت دلار، تتر، طلا و نقره
          </p>
        </div>

        {loading ? (
          <div className="text-center text-silver-400">
            در حال دریافت قیمت‌ها...
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            <MarketCard
              title="دلار آمریکا"
              symbol="USD / IRR"
              value={market?.dollar.toman}
              subtitle="تومان"
            />

            <MarketCard
              title="تتر"
              symbol="USDT / IRR"
              value={market?.usdt.toman}
              subtitle="تومان"
            />

            <MarketCard
              title="طلای ۱۸ عیار"
              symbol="XAU 18K / IRR"
              value={market?.gold.toman18}
              subtitle="تومان / گرم"
              usd={market?.gold.usd}
            />

            <MarketCard
              title="نقره"
              symbol="XAG / IRR"
              value={market?.silver.toman}
              subtitle="تومان / گرم"
              usd={market?.silver.usd}
            />

          </div>
        )}

        <div className="mt-8 text-center text-xs text-silver-600">
          آخرین بروزرسانی:{" "}
          {market?.updatedAt
            ? new Date(market.updatedAt).toLocaleString("fa-IR")
            : "—"}
        </div>

      </div>
    </main>
  );
}

function MarketCard({
  title,
  symbol,
  value,
  subtitle,
  usd,
}: {
  title: string;
  symbol: string;
  value?: number;
  subtitle: string;
  usd?: number;
}) {
  return (
    <div
      className="
        rounded-3xl
        border
        border-white/10
        bg-white/5
        p-8
        text-center
        shadow-lg
        backdrop-blur
        transition
        hover:-translate-y-1
      "
    >
      <h2 className="text-xl font-bold text-silver-100">
        {title}
      </h2>

      <div className="mt-2 text-xs tracking-widest text-silver-500">
        {symbol}
      </div>

      <div className="mt-8 text-3xl font-black text-silver-50">
        {formatNumber(value)}
      </div>

      <div className="mt-2 text-sm text-silver-400">
        {subtitle}
      </div>

      {usd !== undefined && (
        <div className="mt-5 text-sm text-silver-500">
          جهانی: ${formatUSD(usd)}
        </div>
      )}
    </div>
  );
}