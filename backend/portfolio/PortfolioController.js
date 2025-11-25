import { PortfolioPositionModel } from "./PortfolioPositionModel.js";
import { PortfolioTransactionModel } from "./PortfolioTransactionModel.js";

// Helper to safely round to 2 decimals
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// POST /portfolio/trade
// body: { symbol, side: 'BUY'|'SELL', quantity, price }
const placeTradeController = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { symbol, side, quantity, price, fees = 0 } = req.body;

    if (!userId) return res.status(401).json({ message: "User not authenticated" });
    if (!symbol || !side || !quantity || !price) {
      return res.status(400).json({ message: "symbol, side, quantity, price are required" });
    }

    const qty = parseInt(quantity, 10);
    const px = Number(price);
    const fee = Number(fees) || 0;

    if (qty <= 0 || px <= 0) {
      return res.status(400).json({ message: "quantity and price must be positive" });
    }

    // Find existing position
    let position = await PortfolioPositionModel.findOne({ userId, symbol });

    if (side === "BUY") {
      if (!position) {
        position = await PortfolioPositionModel.create({
          userId,
          symbol,
          avgBuyPrice: px,
          quantity: qty,
        });
      } else {
        const totalCost = position.avgBuyPrice * position.quantity + px * qty + fee;
        const newQty = position.quantity + qty;
        const newAvg = newQty > 0 ? round2(totalCost / newQty) : position.avgBuyPrice;
        position.avgBuyPrice = newAvg;
        position.quantity = newQty;
        await position.save();
      }
    } else if (side === "SELL") {
      if (!position || position.quantity < qty) {
        return res.status(400).json({ message: "Insufficient quantity to sell" });
      }
      position.quantity = position.quantity - qty;
      if (position.quantity === 0) {
        // Keep record with qty 0 (or delete). We'll keep and let UI filter.
        await position.save();
      } else {
        await position.save();
      }
    } else {
      return res.status(400).json({ message: "Invalid side. Must be BUY or SELL" });
    }

    const transaction = await PortfolioTransactionModel.create({
      userId,
      symbol,
      side,
      quantity: qty,
      price: px,
      fees: fee,
    });

    return res.status(201).json({ message: "Order executed", position, transaction });
  } catch (e) {
    return res.status(500).json({ message: "Error placing trade: " + e });
  }
};

// GET /portfolio/positions
const getPositionsController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "User not authenticated" });

    const positions = await PortfolioPositionModel.find({ userId });

    return res.status(200).json({
      message: "Positions retrieved",
      positions,
    });
  } catch (e) {
    return res.status(500).json({ message: "Error retrieving positions: " + e });
  }
};

// GET /portfolio/summary
const getSummaryController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "User not authenticated" });

    const positions = await PortfolioPositionModel.find({ userId });

    const totalInvested = positions.reduce((sum, p) => sum + p.avgBuyPrice * p.quantity, 0);
    // For MVP we don't have live prices here; frontend has mock currentPrice. Keep current = invested for now.
    const totalCurrentValue = totalInvested;
    const totalPnL = totalCurrentValue - totalInvested;

    return res.status(200).json({
      message: "Summary retrieved",
      summary: {
        totalInvested: round2(totalInvested),
        totalCurrentValue: round2(totalCurrentValue),
        totalPnL: round2(totalPnL),
      },
    });
  } catch (e) {
    return res.status(500).json({ message: "Error retrieving summary: " + e });
  }
};

// GET /portfolio/transactions
const getTransactionsController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "User not authenticated" });

    const { symbol, limit = 50, page = 1 } = req.query;

    const query = { userId };
    if (symbol) query.symbol = symbol;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, total] = await Promise.all([
      PortfolioTransactionModel.find(query).sort({ timestamp: -1 }).limit(parseInt(limit)).skip(skip),
      PortfolioTransactionModel.countDocuments(query),
    ]);

    return res.status(200).json({
      message: "Transactions retrieved",
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalTransactions: total,
      },
    });
  } catch (e) {
    return res.status(500).json({ message: "Error retrieving transactions: " + e });
  }
};

export {
  placeTradeController,
  getPositionsController,
  getSummaryController,
  getTransactionsController,
};
