import { env } from "../config/env.js";

const NERKH_BASE_URL = "https://nerkh-api.ir/api";

const NOBITEX_URL =
  "https://apiv2.nobitex.ir/market/stats";

const GTA_SILVER_URL =
  "https://gtasilver.com/api/silver-price";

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

  if (!nerkhCode) {
    throw new Error("NERKH_API_CODE is missing");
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
      "GTA SILVER",
      GTA_SILVER_URL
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

  const silverGram990 = Number(
    silverData.prices?.gram_990
  );

  const silverGram925 = Number(
    silverData.prices?.gram_925
  );

  const silverOzUsd = Number(
    silverData.prices?.troy_ounce_usd
  );

  const silverChangePercent = Number(
    silverData.change_percent
  );

  if (!Number.isFinite(silverGram990)) {
    throw new Error(
      "Invalid silver 990 price received from GTA Silver"
    );
  }

  if (!Number.isFinite(silverGram925)) {
    throw new Error(
      "Invalid silver 925 price received from GTA Silver"
    );
  }

  if (!Number.isFinite(silverOzUsd)) {
    throw new Error(
      "Invalid silver ounce price received from GTA Silver"
    );
  }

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

  return {
    available: true,

    currency: "IRT",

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

      gram990: silverGram990,
      gram925: silverGram925,

      toman990: silverGram990,
      toman925: silverGram925,

      iran: silverGram990,

      changePercent: Number.isFinite(silverChangePercent)
        ? silverChangePercent
        : null,

      source: "GTA Silver",
      sourceUrl: "https://gtasilver.com/silver-price",
    },

    updatedAt:
      silverData.updated_at ||
      new Date().toISOString(),
  };
}