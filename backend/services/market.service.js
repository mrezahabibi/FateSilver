
import { env } from "../config/env.js";

const NERKH_BASE_URL = "https://nerkh-api.ir/api";

const NOBITEX_URL =
  "https://apiv2.nobitex.ir/market/stats";

const TROY_OUNCE_GRAMS = 31.1034768;

async function fetchJson(name, url, options = {}) {
  if (!url) {
    throw new Error(`${name} URL is missing`);
  }

  const response = await fetch(url, options);
  const text = await response.text();

  console.log(`[MARKET] ${name}: HTTP ${response.status}`);

  if (!response.ok) {
    console.error(`[MARKET] ${name} ERROR:`, text);
    throw new Error(`${name} failed: HTTP ${response.status}`);
  }

  try {
    return JSON.parse(text);
  } catch {
    console.error(`[MARKET] ${name} INVALID JSON:`, text);
    throw new Error(`${name} returned invalid JSON`);
  }
}

export async function getMarketData() {
  const nerkhCode = env.nerkh?.apiCode;
  const commodityApiKey = env.silverPrice?.apiKey;
  const commodityApiUrl = env.silverPrice?.apiUrl;

  if (!nerkhCode) {
    throw new Error("NERKH_API_CODE is missing");
  }

  if (!commodityApiKey) {
    throw new Error("COMMODITY_PRICE_API_KEY is missing");
  }

  if (!commodityApiUrl) {
    throw new Error("COMMODITY_PRICE_API_URL is missing");
  }

  const [
    currencyData,
    goldData,
    silverData,
    nobitexData,
  ] = await Promise.all([
    fetchJson(
      "NERKH CURRENCY",
      `${NERKH_BASE_URL}/${nerkhCode}/currency/?filter=USD`
    ),

    fetchJson(
      "NERKH GOLD",
      `${NERKH_BASE_URL}/${nerkhCode}/gold/`
    ),

    fetchJson(
      "COMMODITY SILVER",
      commodityApiUrl,
      {
        headers: {
          "x-api-key": commodityApiKey,
          Accept: "application/json",
        },
      }
    ),

    fetchJson(
      "NOBITEX",
      `${NOBITEX_URL}?srcCurrency=usdt&dstCurrency=rls`
    ),
  ]);

  const dollarRial = Number(
    currencyData.data?.prices?.USD?.current
  );

  const gold18Rial = Number(
    goldData.data?.prices?.geram18?.current
  );

  const gold24Rial = Number(
    goldData.data?.prices?.geram24?.current
  );

  const goldOzUsd = Number(
    goldData.data?.prices?.ons?.current
  );

  if (!Number.isFinite(dollarRial)) {
    throw new Error("Invalid USD price received from Nerkh API");
  }

  if (!Number.isFinite(gold18Rial)) {
    throw new Error("Invalid 18K gold price received from Nerkh API");
  }

  if (!Number.isFinite(gold24Rial)) {
    throw new Error("Invalid 24K gold price received from Nerkh API");
  }

  if (!Number.isFinite(goldOzUsd)) {
    throw new Error("Invalid gold ounce price received from Nerkh API");
  }

  const silverRate = silverData.rates?.XAG;

  const silverOzUsd =
    typeof silverRate === "object"
      ? Number(silverRate?.rate)
      : Number(silverRate);

  if (!Number.isFinite(silverOzUsd)) {
    throw new Error(
      "Invalid silver price received from CommodityPriceAPI"
    );
  }

  const silverGramUsd =
    silverOzUsd / TROY_OUNCE_GRAMS;

  const usdtMarket =
    nobitexData.stats?.["usdt-rls"];

  if (!usdtMarket) {
    throw new Error(
      "USDT/IRR market data unavailable from Nobitex"
    );
  }

  const usdtRial = Number(usdtMarket.latest);
  const usdtBuy = Number(usdtMarket.bestBuy);
  const usdtSell = Number(usdtMarket.bestSell);

  if (!Number.isFinite(usdtRial)) {
    throw new Error("Invalid USDT/IRR price received from Nobitex");
  }

  const silverGramRial = Math.round(
    silverGramUsd * usdtRial
  );

  return {
    available: true,

    currency: "IRR",

    dollar: {
      iran: dollarRial,
      toman: Math.round(dollarRial / 10),
    },

    usdt: {
      price: usdtRial,
      buy: usdtBuy,
      sell: usdtSell,
      toman: Math.round(usdtRial / 10),
    },

    gold: {
      usd: goldOzUsd,

      gram18: gold18Rial,
      gram24: gold24Rial,

      toman18: Math.round(gold18Rial / 10),
      toman24: Math.round(gold24Rial / 10),

      iran: gold18Rial,
    },

    silver: {
      usd: silverOzUsd,
      gramUsd: silverGramUsd,

      iran: silverGramRial,
      toman: Math.round(silverGramRial / 10),
    },

    updatedAt: new Date().toISOString(),
  };
}

