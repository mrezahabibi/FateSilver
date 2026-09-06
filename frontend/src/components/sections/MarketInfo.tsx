import { useEffect, useState } from "react";
import { SectionHeading } from "../ui/SectionHeading";
import { fetchMarketPrices, MarketResponse } from "../../api/market";

function formatMoney(value?: number) {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("fa-IR").format(
    Math.round(value)
  );
}

export function MarketInfo() {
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

  const items = [
    {
      title: "دلار آمریکا",
      symbol: "USD / IRR",
      icon: "💵",
      value: market?.dollar.toman,
      unit: "تومان",
    },
    {
      title: "دلار دیجیتال",
      symbol: "USDT / IRR",
      icon: "₮",
      value: market?.usdt.toman,
      unit: "تومان",
    },
    {
      title: "طلای ۱۸ عیار",
      symbol: "XAU 18K / IRR",
      icon: "🥇",
      value: market?.gold.toman18,
      unit: "تومان / گرم",
    },
    {
      title: "نقره",
      symbol: "XAG / IRR",
      icon: "🥈",
      value: market?.silver.toman,
      unit: "تومان / گرم",
    },
  ];

  return (
    <section
      id="market"
      className="relative bg-ink-900/40 py-24 sm:py-32"
    >
      <div className="container-fs">
        <SectionHeading
          eyebrow="بازار فلزات ارزشمند"
          title="قیمت لحظه‌ای طلا، نقره و دلار"
          description="قیمت‌ها از منابع بازار دریافت شده و به‌صورت دوره‌ای به‌روزرسانی می‌شوند."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="
                card-surface
                flex
                min-h-64
                flex-col
                items-center
                justify-center
                p-8
                text-center
                transition
                hover:-translate-y-1
              "
            >
              <div
                className="
                  mb-5
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-silver-300/20
                  bg-white/5
                  text-3xl
                "
              >
                {item.icon}
              </div>

              <h3 className="text-xl font-bold text-silver-100">
                {item.title}
              </h3>

              <span className="mt-2 text-xs tracking-widest text-silver-500">
                {item.symbol}
              </span>

              <div className="mt-6 text-3xl font-black text-silver-50">
                {loading ? "..." : formatMoney(item.value)}

                <span className="mr-2 text-sm text-silver-400">
                  {item.unit}
                </span>
              </div>

              <div className="mt-4 text-xs text-silver-500">
                آخرین بروزرسانی:{" "}
                {market?.updatedAt
                  ? new Date(market.updatedAt).toLocaleTimeString("fa-IR")
                  : "—"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}