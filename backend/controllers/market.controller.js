import { query } from "../config/db.js";
import { getMarketData } from "../services/market.service.js";

export async function getMarketPrices(req, res, next) {
  try {
    const market = await getMarketData();
    return res.json(market);
  } catch (error) {
    try {
      const result = await query(`
        select recorded_at, dollar_toman, usdt_toman,
               gold_toman18, silver_toman999
        from public.market_rate_snapshots
        order by recorded_at desc
        limit 1
      `);

      const snapshot = result.rows[0];
      if (!snapshot) return next(error);

      const dollar = Number(snapshot.dollar_toman);
      const usdt = Number(snapshot.usdt_toman);
      const gold18 = Number(snapshot.gold_toman18);
      const silver999 = Number(snapshot.silver_toman999);

      if (![dollar, usdt, gold18, silver999].every(Number.isFinite)) {
        return next(error);
      }

      return res.json({
        available: true,
        stale: true,
        staleReason: error?.message || "RatesBox is unavailable; showing the last saved snapshot.",
        currency: "IRT",
        dollar: { iran: dollar * 10, toman: dollar },
        usdt: { price: usdt * 10, buy: usdt * 10, sell: usdt * 10, toman: usdt },
        gold: { usd: 0, gram18: gold18 * 10, gram24: 0, toman18: gold18, toman24: 0, iran: gold18 },
        silver: {
          usd: 0, gram999: silver999, toman999: silver999, iran: silver999,
          gram990: silver999, toman990: silver999, rawGram999: silver999,
          gram925: 0, toman925: 0, source: "Last saved snapshot",
          sourceUrl: null, spreadToman: 0,
        },
        updatedAt: snapshot.recorded_at,
      });
    } catch (fallbackError) {
      console.error("[MARKET] Snapshot fallback failed:", fallbackError?.message || String(fallbackError));
      return next(error);
    }
  }
}
