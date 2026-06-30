// A utility to fetch accurate global spot prices and compute local INR equivalent

export async function getLiveRates() {
  try {
    // We use next: { revalidate: 86400 } to cache the fetch for 24 hours (86400 seconds)
    // This perfectly satisfies the "adjust the rate for every 24 hrs" requirement
    const goldRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/GC=F', {
      next: { revalidate: 86400 }
    });
    const goldData = await goldRes.json();
    const goldPriceUSD = goldData.chart.result[0].meta.regularMarketPrice;

    const silverRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/SI=F', {
      next: { revalidate: 86400 }
    });
    const silverData = await silverRes.json();
    const silverPriceUSD = silverData.chart.result[0].meta.regularMarketPrice;

    const platRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/PL=F', {
      next: { revalidate: 86400 }
    });
    const platData = await platRes.json();
    const platPriceUSD = platData.chart.result[0].meta.regularMarketPrice;

    const inrRes = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/INR=X', {
      next: { revalidate: 86400 }
    });
    const inrData = await inrRes.json();
    const usdToInr = inrData.chart.result[0].meta.regularMarketPrice;

    // 1 Troy Ounce = 31.1034768 grams
    const TROY_OUNCE = 31.1034768;
    // Local import taxes + GST + Visakhapatnam Premium (roughly 14-15% over global spot)
    const INDIA_PREMIUM = 1.15;

    // Calculate Gold 22k INR/g
    const gold24k = (goldPriceUSD / TROY_OUNCE) * usdToInr * INDIA_PREMIUM;
    const gold22k = gold24k * (22/24);

    // Calculate Silver INR/g
    const silver = (silverPriceUSD / TROY_OUNCE) * usdToInr * INDIA_PREMIUM;

    // Calculate Platinum INR/g
    const platinum = (platPriceUSD / TROY_OUNCE) * usdToInr * INDIA_PREMIUM;

    return {
      gold22k: Math.round(gold22k),
      silver: Math.round(silver),
      platinum: Math.round(platinum)
    };
  } catch (error) {
    console.error("Failed to fetch live rates:", error);
    // Fallbacks if API fails
    return {
      gold22k: 6850,
      silver: 85,
      platinum: 3200
    };
  }
}
