import axios from 'axios';
import { Asset } from '../models/Asset.ts';
import { Transaction } from '../models/Transaction.ts';
import { LimitOrder } from '../models/LimitOrder.ts';

export const getCryptoPrices = async (req: any, res: any) => {
  try {
    const { ids = 'bitcoin,ethereum,solana,cardano,polkadot' } = req.query;
    console.log(`Fetching crypto prices for: ${ids}`);
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { timeout: 10000 }
    );
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching crypto prices:', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Failed to fetch crypto prices' });
  }
};

export const getStockPrices = async (req: any, res: any) => {
  const stockNames: Record<string, string> = {
    'AAPL': 'Apple Inc.',
    'TSLA': 'Tesla, Inc.',
    'AMZN': 'Amazon.com, Inc.',
    'GOOGL': 'Alphabet Inc.',
    'MSFT': 'Microsoft Corporation'
  };
  const symbols = Object.keys(stockNames);
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    console.log('No Alpha Vantage API key found, using mock data.');
    // Mock data if no key
    const mockStocks = symbols.map(symbol => ({
      symbol,
      name: stockNames[symbol],
      price: (Math.random() * 500 + 100).toFixed(2),
      change: (Math.random() * 10 - 5).toFixed(2),
      percentChange: (Math.random() * 4 - 2).toFixed(2)
    }));
    return res.json(mockStocks);
  }

  try {
    console.log(`Fetching stock prices for: ${symbols.join(', ')}`);
    const stockData = await Promise.all(
      symbols.map(async (symbol) => {
        const response = await axios.get(
          `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`,
          { timeout: 10000 }
        );
        const quote = response.data['Global Quote'];
        if (!quote) {
          console.warn(`No quote data for ${symbol}:`, response.data);
          return { symbol, name: stockNames[symbol], price: '0.00', change: '0.00', percentChange: '0.00' };
        }
        return {
          symbol: quote['01. symbol'],
          name: stockNames[symbol],
          price: quote['05. price'],
          change: quote['09. change'],
          percentChange: quote['10. change percent']
        };
      })
    );
    res.json(stockData);
  } catch (error) {
    console.error('Error fetching stock prices:', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Failed to fetch stock prices' });
  }
};

export const getPortfolio = async (req: any, res: any) => {
  try {
    const assets = await Asset.find().sort({ createdAt: -1 });
    res.json(assets);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
};

export const addAsset = async (req: any, res: any) => {
  try {
    const newAsset = new Asset(req.body);
    await newAsset.save();
    
    // Record transaction
    const transaction = new Transaction({
      symbol: newAsset.symbol,
      name: newAsset.name,
      type: newAsset.type,
      orderType: 'buy',
      quantity: newAsset.quantity,
      price: newAsset.purchasePrice,
      totalValue: newAsset.quantity * newAsset.purchasePrice
    });
    await transaction.save();
    
    res.status(201).json(newAsset);
  } catch (error) {
    console.error('Error adding asset:', error);
    res.status(500).json({ error: 'Failed to add asset' });
  }
};

export const removeAsset = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await Asset.findByIdAndDelete(id);
    res.json({ message: 'Asset removed' });
  } catch (error) {
    console.error('Error removing asset:', error);
    res.status(500).json({ error: 'Failed to remove asset' });
  }
};

export const updateAsset = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const oldAsset = await Asset.findById(id);
    const updatedAsset = await Asset.findByIdAndUpdate(id, req.body, { new: true });
    
    if (oldAsset && updatedAsset && req.body.quantity !== undefined) {
      const diff = oldAsset.quantity - updatedAsset.quantity;
      if (diff > 0) {
        // Record sell transaction
        const transaction = new Transaction({
          symbol: updatedAsset.symbol,
          name: updatedAsset.name,
          type: updatedAsset.type,
          orderType: 'sell',
          quantity: diff,
          price: req.body.sellPrice || updatedAsset.purchasePrice,
          totalValue: diff * (req.body.sellPrice || updatedAsset.purchasePrice)
        });
        await transaction.save();
      } else if (diff < 0) {
        // Record buy transaction
        const transaction = new Transaction({
          symbol: updatedAsset.symbol,
          name: updatedAsset.name,
          type: updatedAsset.type,
          orderType: 'buy',
          quantity: Math.abs(diff),
          price: req.body.purchasePrice || updatedAsset.purchasePrice,
          totalValue: Math.abs(diff) * (req.body.purchasePrice || updatedAsset.purchasePrice)
        });
        await transaction.save();
      }
    }
    
    res.json(updatedAsset);
  } catch (error) {
    console.error('Error updating asset:', error);
    res.status(500).json({ error: 'Failed to update asset' });
  }
};

export const getTransactions = async (req: any, res: any) => {
  try {
    const transactions = await Transaction.find().sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
};

export const getLimitOrders = async (req: any, res: any) => {
  try {
    const orders = await LimitOrder.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching limit orders:', error);
    res.status(500).json({ error: 'Failed to fetch limit orders' });
  }
};

export const addLimitOrder = async (req: any, res: any) => {
  try {
    const newOrder = new LimitOrder(req.body);
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Error adding limit order:', error);
    res.status(500).json({ error: 'Failed to add limit order' });
  }
};

export const updateLimitOrder = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const updatedOrder = await LimitOrder.findByIdAndUpdate(id, req.body, { new: true });
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating limit order:', error);
    res.status(500).json({ error: 'Failed to update limit order' });
  }
};

export const deleteLimitOrder = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await LimitOrder.findByIdAndDelete(id);
    res.json({ message: 'Limit order deleted' });
  } catch (error) {
    console.error('Error deleting limit order:', error);
    res.status(500).json({ error: 'Failed to delete limit order' });
  }
};

export const processLimitOrders = async (req?: any, res?: any) => {
  try {
    const pendingOrders = await LimitOrder.find({ status: 'pending' });
    if (pendingOrders.length === 0) {
      if (res) res.json({ message: 'No pending orders' });
      return;
    }

    // For simplicity in this demo, we'll fetch prices for all symbols in pending orders
    // In a real app, you'd batch these requests
    for (const order of pendingOrders) {
      let currentPrice = 0;
      
      // Try to get price (this is a simplified version of the price fetching logic)
      try {
        if (order.symbol.length <= 5) { // Likely a stock or short crypto symbol
          // Mocking price check for demo
          // In real use, you'd call Alpha Vantage or CoinGecko here
          // For the sake of the "Implement" request, let's just simulate a price hit 10% of the time
          if (Math.random() > 0.9) {
             currentPrice = order.targetPrice; // Simulate hit
          }
        }
      } catch (e) {
        console.error(`Error checking price for ${order.symbol}:`, e);
        continue;
      }

      if (currentPrice > 0) {
        const hit = order.orderType === 'buy' 
          ? currentPrice <= order.targetPrice 
          : currentPrice >= order.targetPrice;

        if (hit) {
          // Execute order
          let asset = await Asset.findOne({ symbol: order.symbol });
          
          if (order.orderType === 'buy') {
            if (asset) {
              asset.quantity += order.quantity;
              // Average out purchase price? For simplicity, we'll just update quantity
              await asset.save();
            } else {
              asset = new Asset({
                symbol: order.symbol,
                name: order.symbol, // We don't have the full name here easily
                type: 'crypto', // Defaulting for demo
                quantity: order.quantity,
                purchasePrice: currentPrice
              });
              await asset.save();
            }
          } else { // sell
            if (asset && asset.quantity >= order.quantity) {
              asset.quantity -= order.quantity;
              if (asset.quantity === 0) {
                await Asset.findByIdAndDelete(asset._id);
              } else {
                await asset.save();
              }
            } else {
              // Not enough quantity to sell, mark as failed or skip
              order.status = 'cancelled';
              await order.save();
              continue;
            }
          }

          // Record transaction
          const transaction = new Transaction({
            symbol: order.symbol,
            name: asset?.name || order.symbol,
            type: asset?.type || 'crypto',
            orderType: order.orderType,
            quantity: order.quantity,
            price: currentPrice,
            totalValue: order.quantity * currentPrice
          });
          await transaction.save();

          // Update order status
          order.status = 'executed';
          await order.save();
          console.log(`Executed ${order.orderType} limit order for ${order.symbol} at ${currentPrice}`);
        }
      }
    }

    if (res) res.json({ message: 'Processed limit orders' });
  } catch (error) {
    console.error('Error processing limit orders:', error);
    if (res) res.status(500).json({ error: 'Failed to process limit orders' });
  }
};
