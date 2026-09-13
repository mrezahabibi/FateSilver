import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "../ui/SectionHeading";
import { fetchMarketPrices, MarketResponse } from "../../api/market";

function formatMoney(value?: number) {
  if (value === undefined || value === null) return "—";

  return new Intl.NumberFormat("fa-IR").format(
    Math.round(value)
  );
}

function formatUSD(value?: number) {
  if (value === undefined || value === null) return "—";

  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

type Trend = "up" | "down" | "same" | null;

function getTrend(current?: number, previous?: number): Trend {
  if (
    current === undefined ||
    current === null ||
    previous === undefined ||
    previous === null
  ) {
    return null;
  }

  if (current > previous) return "up";
  if (current < previous) return "down";

  return "same";
}

function getPercentChange(current?: number, previous?: number) {
  if (
    current === undefined ||
    current === null ||
    previous === undefined ||
    previous === null ||
    previous === 0
  ) {
    return null;
  }

  return ((current - previous) / previous) * 100;
}

export function MarketInfo() {
  const [market, setMarket] = useState<MarketResponse | null>(null);
  const [previous, setPrevious] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const currentMarketRef = useRef<MarketResponse | null>(null);

  useEffect(() => {
    let active = true;

    const loadMarket = async () => {
      try {
        const next = await fetchMarketPrices();

        if (!active) return;

        if (currentMarketRef.current) {
          setPrevious(currentMarketRef.current);
        }

        currentMarketRef.current = next;
        setMarket(next);
      } catch (error) {
        console.error("Market error:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadMarket();

    const interval = setInterval(loadMarket, 60_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const items = [
    {
      title: "دلار آمریکا",
      symbol: "USD / IRR",
      icon: "💵",
      value: market?.dollar.toman,
      previous: previous?.dollar.toman,
      unit: "تومان",
    },
    {
      title: "تتر",
      symbol: "USDT / IRR",
      icon: "₮",
      value: market?.usdt.toman,
      previous: previous?.usdt.toman,
      unit: "تومان",
    },
    {
      title: "طلای ۱۸ عیار",
      symbol: "XAU 18K / IRR",
      icon: "🥇",
      value: market?.gold.toman18,
      previous: previous?.gold.toman18,
      unit: "تومان / گرم",
      usd: market?.gold.usd,
    },
    {
      title: "نقره",
      symbol: "XAG / IRR",
      icon: "🥈",
      value: market?.silver.toman990,
      previous: previous?.silver.toman990,
      unit: "تومان / گرم",
      usd: market?.silver.usd,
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
          {items.map((item) => {
            const trend = getTrend(item.value, item.previous);
            const percent = getPercentChange(
              item.value,
              item.previous
            );

            return (
              <div
                key={item.title}
                className="
                  card-surface
                  flex
                  min-h-72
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

                {trend && (
                  <div
                    className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
                      trend === "up"
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : trend === "down"
                          ? "border-red-400/20 bg-red-400/10 text-red-300"
                          : "border-silver-400/20 bg-white/5 text-silver-400"
                    }`}
                  >
                    <span className="text-base">
                      {trend === "up"
                        ? "↑"
                        : trend === "down"
                          ? "↓"
                          : "→"}
                    </span>

                    <span>
                      {trend === "up"
                        ? "افزایش"
                        : trend === "down"
                          ? "کاهش"
                          : "بدون تغییر"}
                    </span>

                    {percent !== null && trend !== "same" && (
                      <span dir="ltr">
                        {Math.abs(percent).toFixed(2)}%
                      </span>
                    )}
                  </div>
                )}

                {item.usd !== undefined && (
                  <div className="mt-4 text-xs text-silver-500">
                    قیمت جهانی:{" "}
                    <span dir="ltr">
                      {formatUSD(item.usd)}
                    </span>
                  </div>
                )}

                {item.title === "نقره" && (
                  <a
                    href={
                      market?.silver.sourceUrl ??
                      "https://gtasilver.com/silver-price"
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 text-xs text-silver-500 transition hover:text-silver-300"
                  >
                    منبع قیمت نقره: GTA Silver
                  </a>
                )}

                <div className="mt-3 text-xs text-silver-500">
                  آخرین بروزرسانی:{" "}
                  {market?.updatedAt
                    ? new Date(
                        market.updatedAt
                      ).toLocaleTimeString("fa-IR")
                    : "—"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}