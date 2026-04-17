import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: String,
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);

const AssetSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  symbol: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['crypto', 'stock'], required: true },
  quantity: { type: Number, default: 0 },
  purchasePrice: { type: Number, default: 0 },
}, { timestamps: true });

export const Asset = mongoose.models.Asset || mongoose.model('Asset', AssetSchema);

const TransactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' },
  type: { type: String, enum: ['buy', 'sell'], required: true },
  amount: { type: Number, required: true },
  price: { type: Number, required: true },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

export const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);
