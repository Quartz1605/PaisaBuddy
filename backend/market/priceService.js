import yahooFinance from "yahoo-finance2";

// Simple in-memory TTL cache
const cache = new Map(); // key -> { data, expiresAt }
const TTL_MS = 15_000; // 15 seconds

function getCache(key) {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, expiresAt: Date.now() + TTL_MS });
}

export async function getQuotesRaw(symbols) {
  if (!Array.isArray(symbols) || symbols.length === 0) return [];

  const key = `quotes:${symbols.sort().join(",")}`;
  const cached = getCache(key);
  if (cached) return cached;

  // yahoo-finance2 supports array input
  const res = await yahooFinance.quote(symbols);
  const list = Array.isArray(res) ? res : [res];

  const normalized = list.map((q) => ({
    symbol: q.symbol,
    longName: q.longName || q.shortName || q.symbol,
    price: q.regularMarketPrice,
    change: q.regularMarketChange,
    changePercent: q.regularMarketChangePercent,
    currency: q.currency,
    marketState: q.marketState,
  }));

  setCache(key, normalized);
  return normalized;
}

// validate and fallback combos
const allowedRanges = new Set([
  "1d","5d","1mo","3mo","6mo","1y","2y","5y","10y","ytd","max"
]);
const allowedIntervals = new Set([
  "1m","2m","5m","15m","30m","60m","90m","1h","1d","5d","1wk","1mo","3mo"
]);

function sanitizeRange(r) {
  const rr = String(r || "1mo").toLowerCase();
  return allowedRanges.has(rr) ? rr : "1mo";
}
function sanitizeInterval(i) {
  const ii = String(i || "1d").toLowerCase();
  return allowedIntervals.has(ii) ? ii : "1d";
}

function toMs(range) {
  switch (range) {
    case "1d": return 1*24*60*60*1000;
    case "5d": return 5*24*60*60*1000;
    case "1mo": return 30*24*60*60*1000;
    case "3mo": return 90*24*60*60*1000;
    case "6mo": return 182*24*60*60*1000;
    case "1y": return 365*24*60*60*1000;
    case "2y": return 2*365*24*60*60*1000;
    case "5y": return 5*365*24*60*60*1000;
    case "10y": return 10*365*24*60*60*1000;
    case "ytd": {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1);
      return now.getTime() - start.getTime();
    }
    case "max": return 30*365*24*60*60*1000; // placeholder large window
    default: return 30*24*60*60*1000;
  }
}

function fallbackIntervalForRange(range) {
  switch (range) {
    case "1d": return "1m";
    case "5d": return "15m";
    case "1mo": return "1d";
    case "3mo":
    case "6mo": return "1d";
    case "1y":
    case "2y": return "1wk";
    case "5y":
    case "10y":
    case "max": return "1mo";
    case "ytd": return "1d";
    default: return "1d";
  }
}

export async function getHistoryRaw(symbol, range = "1mo", interval = "1d") {
  const r = sanitizeRange(range);
  const i = sanitizeInterval(interval);

  const key = `hist:${symbol}:${r}:${i}`;
  const cached = getCache(key);
  if (cached) return cached;

  const parseResponse = (res) => (res?.quotes?.map((p) => ({
    date: p.date,
    open: p.open,
    high: p.high,
    low: p.low,
    close: p.close,
    volume: p.volume,
  })) || []);

  try {
    const res = await yahooFinance.chart(symbol, { range: r, interval: i });
    const points = parseResponse(res);
    setCache(key, points);
    return points;
  } catch (err) {
    // Fallback to explicit period1/period2 and a safe interval
    try {
      const now = Date.now();
      const endDate = new Date(now);
      const startDate = new Date(now - toMs(r));
      const toISO = (d) => d.toISOString().slice(0, 10); // YYYY-MM-DD
      const period1 = toISO(startDate);
      const period2 = toISO(endDate);
      const ii = fallbackIntervalForRange(r);
      const res2 = await yahooFinance.chart(symbol, { period1, period2, interval: ii });
      const points2 = parseResponse(res2);
      setCache(key, points2);
      return points2;
    } catch (err2) {
      throw err2;
    }
  }
}

// Search tickers by free-text query
export async function searchSymbols(query, options = {}) {
  const q = String(query || "").trim()
  if (!q) return []

  const region = options.region || "IN" // default to India context for NSE/BSE
  const key = `search:${region}:${q.toLowerCase()}`
  const cached = getCache(key)
  if (cached) return cached

  try {
    const res = await yahooFinance.search(q, {
      quotesCount: 10,
      newsCount: 0,
      enableFuzzyQuery: true,
      region,
      lang: "en-US",
    })
    const list = Array.isArray(res?.quotes) ? res.quotes : []
    const normalized = list
      .filter((it) => it?.symbol)
      .map((it) => ({
        symbol: it.symbol,
        longName: it.longname || it.longName || it.shortname || it.shortName || it.symbol,
        shortName: it.shortname || it.shortName || undefined,
        exchange: it.exchDisp || it.exchange || undefined,
        type: it.typeDisp || it.quoteType || undefined,
        currency: it.currency || undefined,
      }))
    setCache(key, normalized)
    return normalized
  } catch (e) {
    // fallback to autocomplete if search fails
    try {
      const auto = await yahooFinance.autocomplete(q, { lang: "en-US", region })
      const list = Array.isArray(auto?.quotes) ? auto.quotes : []
      const normalized = list
        .filter((it) => it?.symbol)
        .map((it) => ({
          symbol: it.symbol,
          longName: it.name || it.shortname || it.symbol,
          shortName: it.shortname || undefined,
          exchange: it.exchange || it.exchDisp || undefined,
          type: it.quoteType || undefined,
          currency: it.currency || undefined,
        }))
      setCache(key, normalized)
      return normalized
    } catch (e2) {
      return []
    }
  }
}
