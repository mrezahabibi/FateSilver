const NOBITEX_URL =
  "https://apiv2.nobitex.ir/market/stats";


export async function getNobitexUsdtPrice() {

  const response = await fetch(
    `${NOBITEX_URL}?srcCurrency=usdt&dstCurrency=rls`
  );


  if (!response.ok) {
    throw new Error("Nobitex API failed");
  }


  const data = await response.json();


  const market = data.stats["usdt-rls"];


  return {

    price: Number(market.latest) / 10,

    buy: Number(market.bestBuy) / 10,

    sell: Number(market.bestSell) / 10,

    volume: Number(market.volumeSrc),

    source: "Nobitex"

  };

}