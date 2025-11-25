import mongoose from "mongoose";

const Schema = mongoose.Schema;
const ObjectId = mongoose.SchemaTypes.ObjectId;

const PortfolioPositionSchema = new Schema(
  {
    userId: { type: ObjectId, ref: "UserModel", required: true, index: true },
    symbol: { type: String, required: true },
    avgBuyPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

PortfolioPositionSchema.index({ userId: 1, symbol: 1 }, { unique: true });

const PortfolioPositionModel = mongoose.model("PortfolioPosition", PortfolioPositionSchema);

export { PortfolioPositionModel };
