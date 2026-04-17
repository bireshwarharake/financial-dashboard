import mongoose from 'mongoose';

const AssetSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['crypto', 'stock'], required: true },
  quantity: { type: Number, required: true },
  purchasePrice: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const Asset = mongoose.model('Asset', AssetSchema);
