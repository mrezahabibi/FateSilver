import { apiClient } from "./client";

export type MarketChangeDirection =
  | "up"
  | "down"
  | "same"
  | "unavailable";

export interface MarketChange {
  direction: MarketChangeDirection;
  percent: number | null;
  referenceAt: string | null;
}

export interface MarketComparisonSet {
  previous: MarketChange;
  twentyFourHours: MarketChange;
}

export interface MarketComparisons {
  dollar: MarketComparisonSet;
  usdt: MarketComparisonSet;
  gold: MarketComparisonSet;
  silver: MarketComparisonSet;
}

export interface MarketResponse {
  available: boolean;
  stale?: boolean;
  staleReason?: string | null;
  currency: string;

  dollar: {
    iran: number;
    toman: number;
    changePercent?: number;
    updatedAt?: string | null;
  };

  usdt: {
    price: number;
    buy: number | null;
    sell: number | null;
    toman: number;
    volume?: number;
    changePercent?: number;
  };

  gold: {
    usd: number;
    gram18: number;
    gram24: number;
    toman18: number;
    toman24: number;
    iran: number;
    changePercent?: number;
  };

  silver: {
    usd: number;
    gram999: number;
    toman999: number;
    iran: number;
    gram990?: number;
    toman990?: number;
    gram925?: number;
    toman925?: number;
    rawGram999?: number;
    spreadToman?: number;
    source?: string;
    sourceUrl?: string;
    changePercent?: number;
  };

  coins?: {
    baharAzadi: number;
    emami: number;
    half: number;
    quarter: number;
  };

  platinum?: {
    ounceUsd: number;
    changePercent?: number;
  };

  palladium?: {
    ounceUsd: number;
    changePercent?: number;
  };

  rates?: Record<string, {
    price: number | null;
    change: number | null;
    changePercent: number | null;
    updatedAt?: string | null;
    title?: string;
    toman?: number | null;
  }>;

  comparisons?: MarketComparisons;
  updatedAt?: string;
}

export function fetchMarketPrices(): Promise<MarketResponse> {
  return apiClient.get<MarketResponse>("/market");
}
