import { useEffect, useState } from "react";

import {
  fetchMarketPrices,
  MarketResponse,
} from "../api/market";

import MarketBoard from "../components/market/MarketBoard";

export default function MarketPage() {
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

        <MarketBoard
          market={market}
          loading={loading}
          variant="full"
        />
      </div>
    </main>
  );
}
