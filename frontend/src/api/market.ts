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
    gramUsd: number;
    iran: number;
    toman: number;
  };

  updatedAt?: string;
}

export function fetchMarketPrices(): Promise<MarketResponse> {
  return apiClient.get<MarketResponse>("/market");
}