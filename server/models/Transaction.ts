import mongoose from 'mongoose';

const TransactionSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['crypto', 'stock'], required: true },
  orderType: { type: String, enum: ['buy', 'sell'], required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  totalValue: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

export const Transaction = mongoose.model('Transaction', TransactionSchema);
