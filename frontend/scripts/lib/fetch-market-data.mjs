// ETF Explorer API wrapper
export async function fetchETFData(symbol, UA) {
  const url = `https://etfexplorer.com/api/v1/etf/${symbol}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Failed to fetch ${symbol}: ${res.status}`);
  return (await res.json()).data;
}
