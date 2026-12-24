import { env } from "../config/env.js";
import { extractDiagnosticLocation } from "./securityDiagnostics.service.js";
import {
  createUnavailableMarketComparisons,
  recordMarketSnapshotAndGetComparisons,
} from "./marketHistory.service.js";
import { getRateboxRates } from "./ratebox.service.js";

const CACHE_MS = 5 * 60 * 1000;
const TROY_OUNCE_GRAMS = 31.1034768;

const marketHealth = {
  service: "market-engine",
  status: "unknown",
  lastCheckedAt: null,
  lastSuccessAt: null,
  lastFailureAt: null,
  consecutiveFailures: 0,
  lastError: null,
};

const marketProviderHealth = {
  ratebox: {
    id: "ratebox",
    label: "RatesBox",
    role: "All market rates",
    status: "unknown",
    lastCheckedAt: null,
    lastSuccessAt: null,
    lastFailureAt: null,
    lastError: null,
  },
};

let cachedMarketData = null;
let cachedAt = 0;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function tomanFromRial(value) {
  return value == null ? null : Math.round(value / 10);
}

function rate(rates, slug) {
  return rates[slug] || { price: null, change: null, changePercent: null, updatedAt: null };
}

function requiredPrice(rates, slug) {
  const value = rate(rates, slug).price;
  if (!(value > 0)) {
    const error = new Error(`RatesBox returned no valid price for ${slug}.`);
    error.code = "RATEBOX_REQUIRED_RATE_INVALID";
    throw error;
  }
  return value;
}

function markRatebox(status, error = null) {
  const now = new Date().toISOString();
  const provider = marketProviderHealth.ratebox;
  provider.status = status;
  provider.lastCheckedAt = now;

  if (status === "healthy") {
    provider.lastSuccessAt = now;
    provider.lastError = null;
  } else {
    provider.lastFailureAt = now;
    provider.lastError = {
      errorCode: error?.code || "RATEBOX_REQUEST_FAILED",
      message: error?.message || String(error),
    };
  }
}

export function getMarketProviderHealth() {
  return clone(marketProviderHealth);
}

export function getMarketHealth() {
  return clone(marketHealth);
}

function providerPreviousChange(rateItem) {
  const rawPercent = rateItem?.changePercent;
  const rawChange = rateItem?.change;

  if (
    rawPercent === null ||
    rawPercent === undefined ||
    !Number.isFinite(Number(rawPercent))
  ) {
    return null;
  }

  const percent = Number(rawPercent) * 100;

  // A zero from the provider is not proof that the price stayed unchanged.
  // Let the database comparison take precedence when the provider has no movement.
  if (percent === 0 && (!Number.isFinite(Number(rawChange)) || Number(rawChange) === 0)) {
    return null;
  }

  return {
    direction: percent > 0 ? "up" : percent < 0 ? "down" : "same",
    percent,
    referenceAt: null,
  };
}

function applyProviderPreviousComparisons(comparisons, rates) {
  const mapping = {
    dollar: "usd",
    usdt: "tether",
    gold: "gold18",
    silver: "silver_999_gr",
    gold24: "gold24",
    silver925: "silver_925_gr",
    baharAzadi: "sekebaharazadi",
    emami: "sekeemami",
    half: "nimseke",
    quarter: "robseke",
    platinum: "ons_platinum",
    palladium: "ons_palladium",
  };

  const merged = { ...comparisons };

  for (const [key, slug] of Object.entries(mapping)) {
    const providerChange = providerPreviousChange(rates[slug]);

    if (providerChange && merged[key]) {
      merged[key] = {
        ...merged[key],
        previous: providerChange,
      };
    }
  }

  return merged;
}
export async function getMarketData({ forceRefresh = false } = {}) {
  if (
    !forceRefresh &&
    cachedMarketData &&
    Date.now() - cachedAt < CACHE_MS
  ) {
    return clone(cachedMarketData);
  }

  marketHealth.lastCheckedAt = new Date().toISOString();

  try {
    const response = await getRateboxRates({ forceRefresh });
    const rates = response.rates;

    const usdRial = requiredPrice(rates, "usd");
    const usdtRial = requiredPrice(rates, "tether");
    const gold18Rial = requiredPrice(rates, "gold18");
    const gold24Rial = requiredPrice(rates, "gold24");
    const silver999Rial = requiredPrice(rates, "silver_999_gr");
    const silver925Rial = requiredPrice(rates, "silver_925_gr");

    const dollarToman = tomanFromRial(usdRial);
    const usdtToman = tomanFromRial(usdtRial);
    const goldToman18 = tomanFromRial(gold18Rial);
    const goldToman24 = tomanFromRial(gold24Rial);
    const rawSilverToman999 = tomanFromRial(silver999Rial);
    const silverToman925 = tomanFromRial(silver925Rial);

    const spreadPercent = Number(process.env.SILVER_SELL_SPREAD_PERCENT || 0);
    const safeSpreadPercent = Number.isFinite(spreadPercent) ? spreadPercent : 0;
    const silverSpreadToman = Math.round(rawSilverToman999 * safeSpreadPercent / 100);
    const silverToman999 = rawSilverToman999 + silverSpreadToman;

    const updatedAt = response.updatedAt || new Date().toISOString();
    const onsSilver = rate(rates, "ons_silver").price;
    const onsGold = rate(rates, "ons_gold").price;

    const result = {
      available: true,
      stale: false,
      staleReason: null,
      currency: "IRT",

      dollar: {
        iran: Math.round(usdRial),
        toman: dollarToman,
        changePercent: rate(rates, "usd").changePercent,
        updatedAt: rate(rates, "usd").updatedAt || updatedAt,
      },

      usdt: {
        price: Math.round(usdtRial),
        buy: Math.round(usdtRial),
        sell: Math.round(usdtRial),
        toman: usdtToman,
        changePercent: rate(rates, "tether").changePercent,
        volume: null,
      },

      gold: {
        usd: onsGold || 0,
        gram18: Math.round(gold18Rial),
        gram24: Math.round(gold24Rial),
        toman18: goldToman18,
        toman24: goldToman24,
        iran: goldToman18,
        changePercent: rate(rates, "gold18").changePercent,
      },

      silver: {
        usd: onsSilver || 0,
        gram999: silverToman999,
        toman999: silverToman999,
        iran: silverToman999,
        gram990: silverToman999,
        toman990: silverToman999,
        gram925: silverToman925,
        toman925: silverToman925,
        rawGram999: rawSilverToman999,
        spreadToman: silverSpreadToman,
        changePercent: rate(rates, "silver_999_gr").changePercent,
        source: "RatesBox",
        sourceUrl: env.ratebox.baseUrl,
        engine: {
          purity: 999,
          purityFactor: 0.999,
          troyOunceGrams: TROY_OUNCE_GRAMS,
          spreadPercent: safeSpreadPercent,
          roundToToman: Number(process.env.SILVER_ROUND_TO_TOMAN || 1),
        },
      },

      coins: {
        baharAzadi: tomanFromRial(requiredPrice(rates, "sekebaharazadi")),
        emami: tomanFromRial(requiredPrice(rates, "sekeemami")),
        half: tomanFromRial(requiredPrice(rates, "nimseke")),
        quarter: tomanFromRial(requiredPrice(rates, "robseke")),
      },

      platinum: {
        ounceUsd: requiredPrice(rates, "ons_platinum"),
        changePercent: rate(rates, "ons_platinum").changePercent,
      },

      palladium: {
        ounceUsd: requiredPrice(rates, "ons_palladium"),
        changePercent: rate(rates, "ons_palladium").changePercent,
      },

      rates: Object.fromEntries(
        Object.entries(rates).map(([slug, item]) => [
          slug,
          {
            ...item,
            toman: [
              "silver_999_gr", "silver_925_gr", "gold18", "gold24",
              "usd", "tether", "sekebaharazadi", "sekeemami",
              "nimseke", "robseke",
            ].includes(slug) ? tomanFromRial(item.price) : null,
          },
        ])
      ),

      updatedAt,
    };

    try {
      result.comparisons = await recordMarketSnapshotAndGetComparisons({
        recordedAt: new Date(),
        dollar: dollarToman,
        usdt: usdtToman,
        gold: goldToman18,
        silver: silverToman999,
        gold24: goldToman24,
        silver925: silverToman925,
        baharAzadi: result.coins.baharAzadi,
        emami: result.coins.emami,
        half: result.coins.half,
        quarter: result.coins.quarter,
        platinum: result.platinum.ounceUsd,
        palladium: result.palladium.ounceUsd,
      });
    } catch (error) {
      console.warn("[MARKET] Could not record rate history:", error?.message || String(error));
      result.comparisons = createUnavailableMarketComparisons();
    }

    result.comparisons = applyProviderPreviousComparisons(result.comparisons, rates);
    markRatebox("healthy");
    marketHealth.status = "healthy";
    marketHealth.lastSuccessAt = updatedAt;
    marketHealth.consecutiveFailures = 0;
    marketHealth.lastError = null;

    cachedMarketData = result;
    cachedAt = Date.now();
    return clone(result);
  } catch (error) {
    markRatebox("failed", error);

    marketHealth.status = "failed";
    marketHealth.lastFailureAt = new Date().toISOString();
    marketHealth.consecutiveFailures += 1;
    marketHealth.lastError = {
      errorCode: error?.code || "MARKET_ENGINE_FAILED",
      message: error?.message || String(error),
      location: extractDiagnosticLocation(error?.stack),
      stack: error?.stack || null,
    };

    if (cachedMarketData) {
      const stale = clone(cachedMarketData);
      stale.stale = true;
      stale.staleReason = error?.message || "RatesBox request failed.";
      return stale;
    }

    throw error;
  }
}
