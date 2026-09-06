const GOLD_API_URL = "https://www.goldapi.io/api";

let cachedMetal = null;
let lastFetch = 0;

const CACHE_TIME = 20 * 60 * 1000;


export async function getMetalPrices() {

  const now = Date.now();


  if (
    cachedMetal &&
    now - lastFetch < CACHE_TIME
  ) {
    return cachedMetal;
  }


  const apiKey = process.env.GOLD_API_KEY;


  const headers = {
    "x-access-token": apiKey,
    "Content-Type": "application/json",
  };


  const [goldResponse, silverResponse] = await Promise.all([

    fetch(`${GOLD_API_URL}/XAU/USD`, {
      headers
    }),

    fetch(`${GOLD_API_URL}/XAG/USD`, {
      headers
    })

  ]);


  if(!goldResponse.ok || !silverResponse.ok){
    throw new Error("Metal API failed");
  }


  const gold = await goldResponse.json();
  const silver = await silverResponse.json();


  cachedMetal = {

    goldUsd: gold.price,

    goldGramUsd:
      gold.price_gram_24k,


    silverUsd:
      silver.price,

    silverGramUsd:
      silver.price_gram_24k

  };


  lastFetch = now;


  return cachedMetal;

}