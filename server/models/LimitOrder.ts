import mongoose from 'mongoose';

const LimitOrderSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['crypto', 'stock'], required: true },
  orderType: { type: String, enum: ['buy', 'sell'], required: true },
  quantity: { type: Number, required: true },
  targetPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'executed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

export const LimitOrder = mongoose.model('LimitOrder', LimitOrderSchema);
