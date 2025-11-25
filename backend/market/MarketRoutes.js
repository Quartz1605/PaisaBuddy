import { Router } from "express";
import { getQuotesRaw, getHistoryRaw, searchSymbols } from "./priceService.js";

const MarketRoutes = Router();

// Public endpoints for market data (optionally protect later)
MarketRoutes.get("/quotes", async (req, res) => {
  try {
    const raw = req.query.symbols || "";
    const symbols = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!symbols.length) {
      return res.status(400).json({ message: "symbols query param required, e.g., /market/quotes?symbols=TCS.NS,INFY.NS" });
    }

    const quotes = await getQuotesRaw(symbols);
    return res.json({ quotes });
  } catch (e) {
    return res.status(500).json({ message: "Error fetching quotes: " + e });
  }
});

MarketRoutes.get("/history/:symbol", async (req, res) => {
  try {
    const symbol = req.params.symbol;
    const { range = "1mo", interval = "1d" } = req.query;

    if (!symbol) return res.status(400).json({ message: "symbol is required" });

    const history = await getHistoryRaw(symbol, range, interval);
    return res.json({ symbol, range, interval, history });
  } catch (e) {
    return res.status(500).json({ message: "Error fetching history: " + e });
  }
});

export { MarketRoutes };

// Search endpoint for ticker lookup
MarketRoutes.get("/search", async (req, res) => {
  try {
    const q = (req.query.q || "").toString()
    const region = (req.query.region || "IN").toString()
    if (!q) return res.status(400).json({ message: "q query param required, e.g., /market/search?q=RELIANCE" })
    const results = await searchSymbols(q, { region })
    return res.json({ results })
  } catch (e) {
    return res.status(500).json({ message: "Error searching symbols: " + e })
  }
})
