import { env } from "../config/env.js";

let cached = null;
let cachedAt = 0;
const CACHE_MS = 60 * 1000;

function rateboxError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function numberOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const normalized = String(value).replace(/[,\s٬،]/g, "").trim();
  if (!normalized) return null;

  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export async function getRateboxRates({ forceRefresh = false } = {}) {
  if (!forceRefresh && cached && Date.now() - cachedAt < CACHE_MS) {
    return structuredClone(cached);
  }

  if (!env.ratebox?.apiToken) {
    throw rateboxError(
      "RATEBOX_TOKEN_MISSING",
      "RATEBOX_API_TOKEN is not configured in the backend environment."
    );
  }

  const url = new URL(env.ratebox.baseUrl);
  url.searchParams.set("token", env.ratebox.apiToken);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.ratebox.timeoutMs);

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw rateboxError(
        "RATEBOX_HTTP_ERROR",
        `RatesBox returned HTTP ${response.status}.`
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw rateboxError(
        "RATEBOX_INVALID_JSON",
        "RatesBox returned invalid JSON."
      );
    }

    if (!Array.isArray(payload?.items)) {
      throw rateboxError(
        "RATEBOX_INVALID_RESPONSE",
        "RatesBox response does not contain an items array."
      );
    }

    const rates = {};
    for (const item of payload.items) {
      if (!item || typeof item.slug !== "string") continue;

      rates[item.slug] = {
        price: numberOrNull(item.p),
        change: numberOrNull(item.d),
        changePercent: numberOrNull(item.dp),
        updatedAt: item.updated_at || null,
        title: item.title || item.slug,
      };
    }

    const requiredSlugs = [
      "silver_999_gr", "silver_925_gr",
      "gold18", "gold24", "usd", "tether",
      "sekebaharazadi", "sekeemami", "nimseke", "robseke",
      "ons_platinum", "ons_palladium",
    ];

    const missing = requiredSlugs.filter(
      (slug) => !(rates[slug]?.price > 0)
    );

    if (missing.length) {
      throw rateboxError(
        "RATEBOX_REQUIRED_RATES_MISSING",
        `RatesBox is missing valid prices for: ${missing.join(", ")}`
      );
    }

    const timestamps = Object.values(rates)
      .map((item) => item.updatedAt)
      .filter(Boolean)
      .sort();

    const result = {
      rates,
      updatedAt: timestamps[timestamps.length - 1] || new Date().toISOString(),
      source: "RatesBox",
    };

    cached = result;
    cachedAt = Date.now();
    return structuredClone(result);
  } catch (error) {
    if (error?.name === "AbortError") {
      throw rateboxError("RATEBOX_TIMEOUT", "RatesBox request timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
