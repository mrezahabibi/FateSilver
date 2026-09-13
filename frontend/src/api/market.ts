import { apiClient } from "./client";

export interface MarketResponse {
  available: boolean;
  currency: string;

  dollar: {
    iran: number;
    toman: number;
  };

  usdt: {
    price: number;
    buy: number;
    sell: number;
    toman: number;
    volume?: number;
  };

  gold: {
    usd: number;
    gram18: number;
    gram24: number;
    toman18: number;
    toman24: number;
    iran: number;
  };

  silver: {
    usd: number;
    gram990: number;
    gram925: number;
    toman990: number;
    toman925: number;
    iran: number;
    changePercent: number | null;
    source: string;
    sourceUrl: string;
  };

  updatedAt?: string;
}

export function fetchMarketPrices(): Promise<MarketResponse> {
  return apiClient.get<MarketResponse>("/market");
}