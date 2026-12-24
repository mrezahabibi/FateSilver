import { useEffect, useState } from "react";

import { fetchMarketPrices, MarketResponse } from "../../api/market";
import MarketBoard from "../market/MarketBoard";
import { SectionHeading } from "../ui/SectionHeading";

export function MarketInfo() {
  const [market, setMarket] =
    useState<MarketResponse | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    let active = true;

    const loadMarket = async () => {
      try {
        const next = await fetchMarketPrices();

        if (!active) {
          return;
        }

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

    const interval = setInterval(
      loadMarket,
      60_000
    );

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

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

        <MarketBoard
          market={market}
          loading={loading}
        />
      </div>
    </section>
  );
}
