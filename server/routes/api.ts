import express from 'express';
import { 
  getCryptoPrices, 
  getStockPrices, 
  getPortfolio, 
  addAsset, 
  removeAsset,
  updateAsset,
  getTransactions,
  getLimitOrders,
  addLimitOrder,
  updateLimitOrder,
  deleteLimitOrder,
  processLimitOrders
} from '../controllers/portfolioController.ts';
import { getUserProfile, updateUserProfile } from '../controllers/userController.ts';

const router = express.Router();

router.get('/crypto/prices', getCryptoPrices);
router.get('/stocks/prices', getStockPrices);
router.get('/portfolio', getPortfolio);
router.post('/portfolio', addAsset);
router.put('/portfolio/:id', updateAsset);
router.delete('/portfolio/:id', removeAsset);

// Transaction Routes
router.get('/transactions', getTransactions);

// Limit Order Routes
router.get('/limit-orders', getLimitOrders);
router.get('/limit-orders/process', processLimitOrders);
router.post('/limit-orders', addLimitOrder);
router.put('/limit-orders/:id', updateLimitOrder);
router.delete('/limit-orders/:id', deleteLimitOrder);

// User Profile Routes
router.get('/user/profile', getUserProfile);
router.post('/user/profile', updateUserProfile);

export default router;
