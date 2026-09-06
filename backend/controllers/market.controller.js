import { getMarketData } from "../services/market.service.js";

export async function getMarketPrices(req, res, next) {
  try {
    const market = await getMarketData();

    res.json(market);
  } catch (error) {
    next(error);
  }
}