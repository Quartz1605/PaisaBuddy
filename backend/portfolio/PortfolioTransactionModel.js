import mongoose from "mongoose";

const Schema = mongoose.Schema;
const ObjectId = mongoose.SchemaTypes.ObjectId;

const PortfolioTransactionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "UserModel", required: true, index: true },
    symbol: { type: String, required: true },
    side: { type: String, enum: ["BUY", "SELL"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    fees: { type: Number, default: 0, min: 0 },
    note: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const PortfolioTransactionModel = mongoose.model("PortfolioTransaction", PortfolioTransactionSchema);

export { PortfolioTransactionModel };
