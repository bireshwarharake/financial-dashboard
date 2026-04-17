import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PieChart as PieChartIcon, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  Search,
  LayoutDashboard,
  Coins,
  Briefcase,
  Settings,
  Bell,
  Trash2,
  X,
  Sun,
  Moon,
  User,
  Camera,
  History,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import Fuse from 'fuse.js';
import { cn } from './lib/utils';

// --- Types ---

interface CryptoData {
  id: string;
  usd: number;
  usd_24h_change: number;
}

interface StockData {
  symbol: string;
  name: string;
  price: string | number;
  change: string | number;
  percentChange?: number;
}

interface Asset {
  id?: string;
  _id?: string;
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
  quantity: number;
  purchasePrice: number;
}

interface Transaction {
  _id?: string;
  id?: string;
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
  orderType: 'buy' | 'sell';
  quantity: number;
  price: number;
  totalValue: number;
  date: string;
}

interface LimitOrder {
  _id?: string;
  id?: string;
  symbol: string;
  name: string;
  type: 'crypto' | 'stock';
  orderType: 'buy' | 'sell';
  quantity: number;
  targetPrice: number;
  status: 'pending' | 'executed' | 'cancelled';
  createdAt: string;
}

// --- Mock Data ---

const PERFORMANCE_DATA = [
  { name: 'Jan', value: 4000 },
  { name: 'Feb', value: 3000 },
  { name: 'Mar', value: 5000 },
  { name: 'Apr', value: 4500 },
  { name: 'May', value: 6000 },
  { name: 'Jun', value: 5500 },
  { name: 'Jul', value: 7000 },
];

const ASSET_ALLOCATION = [
  { name: 'Bitcoin', value: 45, color: '#F7931A' },
  { name: 'Ethereum', value: 25, color: '#627EEA' },
  { name: 'Stocks', value: 20, color: '#10B981' },
  { name: 'Cash', value: 10, color: '#6B7280' },
];

// --- Components ---

const GlassCard = ({ children, className, title, icon: Icon, onAdd }: { children: React.ReactNode, className?: string, title?: string, icon?: any, onAdd?: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn("glass-card glass-card-hover p-6 rounded-3xl", className)}
  >
    {title && (
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          {Icon && <Icon className="w-5 h-5 text-blue-400" />}
          {title}
        </h3>
        {onAdd && (
          <button 
            onClick={onAdd}
            className="text-slate-400 hover:text-blue-500 transition-colors p-1.5 rounded-xl hover:bg-white/10"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>
    )}
    {children}
  </motion.div>
);

const StatCard = ({ title, value, change, isPositive, icon: Icon, actions, isViolet }: { title: string, value: string, change: string, isPositive: boolean, icon: any, actions?: React.ReactNode, isViolet?: boolean }) => {
  const isBuyCard = title === "Portfolio Value";
  const isSellCard = title === "Total Profit";

  return (
    <GlassCard className={cn(
      "flex flex-col gap-2 transition-all duration-300",
      isBuyCard && (isViolet ? "hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(139,92,246,0.1)]" : "hover:border-blue-500/30 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]"),
      isSellCard && "hover:border-rose-500/30 hover:shadow-[0_0_20px_rgba(244,63,94,0.1)]"
    )}>
      <div className="flex items-center justify-between">
        <div className={cn(
          "p-3 rounded-2xl",
          isBuyCard ? (isViolet ? "bg-violet-500/20 text-violet-400" : "bg-blue-500/20 text-blue-400") : 
          isSellCard ? "bg-rose-500/20 text-rose-400" : 
          (isViolet ? "bg-violet-500/10 text-violet-400" : "bg-blue-500/10 text-blue-400")
        )}>
          <Icon className="w-6 h-6" />
        </div>
        <div className={cn(
          "flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full",
          isPositive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
        )}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <div className="mt-4 flex justify-between items-end">
        <div>
          <p className="text-slate-400 text-sm font-medium">{title}</p>
          <h2 className="text-3xl font-bold mt-1 tracking-tight">{value}</h2>
        </div>
        {actions && (
          <div className="flex gap-2 mb-1">
            {actions}
          </div>
        )}
      </div>
    </GlassCard>
  );
};

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md glass-card p-8 rounded-[2rem] shadow-2xl border border-white/20"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">{title}</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-rose-500 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export default function App() {
  const [cryptos, setCryptos] = React.useState<Record<string, CryptoData>>({});
  const [stocks, setStocks] = React.useState<StockData[]>([]);
  const [portfolio, setPortfolio] = React.useState<Asset[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = React.useState(true);
  const [isVioletTheme, setIsVioletTheme] = React.useState(false);
  const [timeframe, setTimeframe] = React.useState('1M');
  const [sellAsset, setSellAsset] = React.useState<Asset | null>(null);
  const [sellPrice, setSellPrice] = React.useState<number>(0);
  const [sellQuantity, setSellQuantity] = React.useState<number>(0);
  const [isFetchingPrice, setIsFetchingPrice] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('dashboard');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [realTimeEnabled, setRealTimeEnabled] = React.useState(true);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = React.useState(false);
  
  // New state for sorting, limit orders, and transactions
  const [sortConfig, setSortConfig] = React.useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
  const [isLimitOrderModalOpen, setIsLimitOrderModalOpen] = React.useState(false);
  const [limitOrder, setLimitOrder] = React.useState<Partial<LimitOrder>>({
    orderType: 'buy',
    status: 'pending'
  });
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [limitOrders, setLimitOrders] = React.useState<LimitOrder[]>([]);
  const [txSortConfig, setTxSortConfig] = React.useState<{ key: string, direction: 'asc' | 'desc' } | null>({ key: 'date', direction: 'desc' });
  const [showTransactions, setShowTransactions] = React.useState(false);
  const [showLimitOrders, setShowLimitOrders] = React.useState(false);
  const [notifications, setNotifications] = React.useState([
    { id: 1, title: 'Market Alert', message: 'Bitcoin reached a new all-time high!', time: '2m ago', read: false },
    { id: 2, title: 'Portfolio Update', message: 'Your Apple stock is up 5% today.', time: '1h ago', read: false },
    { id: 3, title: 'Security', message: 'New login detected from Chrome on Windows.', time: '3h ago', read: true },
  ]);
  const [user, setUser] = React.useState({
    name: 'Prajwal Khot',
    email: 'khotprajwal68@gmail.com',
    profilePic: 'https://picsum.photos/seed/user/100/100'
  });
  
  // Form State
  const [newAsset, setNewAsset] = React.useState({
    symbol: '',
    name: '',
    type: 'crypto' as 'crypto' | 'stock',
    quantity: 0,
    purchasePrice: 0
  });

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('light');
  };

  const fetchData = async () => {
    try {
      const [cryptoRes, stockRes, portfolioRes, userRes, transactionRes, limitOrderRes] = await Promise.all([
        fetch('/api/crypto/prices'),
        fetch('/api/stocks/prices'),
        fetch('/api/portfolio'),
        fetch('/api/user/profile'),
        fetch('/api/transactions'),
        fetch('/api/limit-orders')
      ]);
      
      if (!cryptoRes.ok) throw new Error(`Crypto API failed: ${cryptoRes.status}`);
      if (!stockRes.ok) throw new Error(`Stock API failed: ${stockRes.status}`);
      if (!portfolioRes.ok) throw new Error(`Portfolio API failed: ${portfolioRes.status}`);
      if (!userRes.ok) throw new Error(`User API failed: ${userRes.status}`);
      if (!transactionRes.ok) throw new Error(`Transaction API failed: ${transactionRes.status}`);
      if (!limitOrderRes.ok) throw new Error(`Limit Order API failed: ${limitOrderRes.status}`);

      const cryptoData = await cryptoRes.json();
      const stockData = await stockRes.json();
      const portfolioData = await portfolioRes.json();
      const userData = await userRes.json();
      const transactionData = await transactionRes.json();
      const limitOrderData = await limitOrderRes.json();
      
      setCryptos(cryptoData);
      setStocks(stockData);
      setPortfolio(portfolioData);
      setUser(userData);
      setTransactions(transactionData);
      setLimitOrders(limitOrderData);
    } catch (error) {
      console.error("Error fetching data:", error);
      // If it's a persistent "Failed to fetch", it might be a network issue or server down
      if (error instanceof Error && error.message === "Failed to fetch") {
        console.warn("Network error: The server might be restarting or unreachable.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAssetPrice = async (symbol: string, type: 'crypto' | 'stock') => {
    setIsFetchingPrice(true);
    try {
      if (type === 'crypto') {
        const res = await fetch(`/api/crypto/prices?ids=${symbol.toLowerCase()}`);
        if (res.ok) {
          const data = await res.json();
          const price = data[symbol.toLowerCase()]?.usd;
          if (price) setSellPrice(price);
        }
      } else {
        const res = await fetch('/api/stocks/prices');
        if (res.ok) {
          const data = await res.json();
          const stock = data.find((s: any) => s.symbol.toUpperCase() === symbol.toUpperCase());
          if (stock) setSellPrice(Number(stock.price));
        }
      }
    } catch (error) {
      console.error("Error fetching asset price:", error);
    } finally {
      setIsFetchingPrice(false);
    }
  };

  const handleSellClick = (asset: Asset) => {
    setSellAsset(asset);
    setSellQuantity(asset.quantity);
    setSellPrice(asset.purchasePrice);
    setIsSellModalOpen(true);
    fetchAssetPrice(asset.symbol, asset.type);
  };

  const handleSellAsset = async () => {
    if (!sellAsset) return;
    
    try {
      if (sellQuantity >= sellAsset.quantity) {
        await handleRemoveAsset(sellAsset._id || sellAsset.id || '');
      } else {
        const updatedAsset = {
          ...sellAsset,
          quantity: sellAsset.quantity - sellQuantity,
          sellPrice: sellPrice // Pass sell price for transaction recording
        };
        const res = await fetch(`/api/portfolio/${sellAsset._id || sellAsset.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedAsset)
        });
        if (res.ok) {
          const updated = await res.json();
          setPortfolio(portfolio.map(a => (a._id || a.id) === (updated._id || updated.id) ? updated : a));
          fetchData(); // Refresh to get new transaction
        }
      }
      setIsSellModalOpen(false);
      setSellAsset(null);
    } catch (error) {
      console.error("Error selling asset:", error);
    }
  };

  const handleLimitOrderSubmit = async () => {
    try {
      const res = await fetch('/api/limit-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(limitOrder)
      });
      if (res.ok) {
        const data = await res.json();
        setLimitOrders([data, ...limitOrders]);
        setLimitOrder({ orderType: 'buy', status: 'pending' });
      }
    } catch (error) {
      console.error("Error submitting limit order:", error);
    }
  };

  const handleCancelLimitOrder = async (id: string) => {
    try {
      const res = await fetch(`/api/limit-orders/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setLimitOrders(limitOrders.filter(o => o._id !== id));
      }
    } catch (error) {
      console.error("Error cancelling limit order:", error);
    }
  };

  const handleTxSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (txSortConfig && txSortConfig.key === key && txSortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setTxSortConfig({ key, direction });
  };

  const sortedTransactions = React.useMemo(() => {
    let sortableItems = [...transactions];
    if (txSortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aVal: any = a[txSortConfig.key as keyof Transaction];
        let bVal: any = b[txSortConfig.key as keyof Transaction];
        
        if (txSortConfig.key === 'date') {
          aVal = new Date(aVal).getTime();
          bVal = new Date(bVal).getTime();
        }

        if (aVal < bVal) return txSortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return txSortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [transactions, txSortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedPortfolio = React.useMemo(() => {
    let sortableItems = [...portfolio];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aPrice = a.type === 'crypto' 
          ? (cryptos[a.symbol.toLowerCase()]?.usd || a.purchasePrice)
          : (stocks.find(s => s.symbol.toUpperCase() === a.symbol.toUpperCase())?.price || a.purchasePrice);
        const bPrice = b.type === 'crypto' 
          ? (cryptos[b.symbol.toLowerCase()]?.usd || b.purchasePrice)
          : (stocks.find(s => s.symbol.toUpperCase() === b.symbol.toUpperCase())?.price || b.purchasePrice);

        const aValue = Number(aPrice) * a.quantity;
        const bValue = Number(bPrice) * b.quantity;
        const aProfit = aValue - (a.quantity * a.purchasePrice);
        const bProfit = bValue - (b.quantity * b.purchasePrice);

        let aVal: any, bVal: any;
        switch (sortConfig.key) {
          case 'name':
            aVal = a.name.toLowerCase();
            bVal = b.name.toLowerCase();
            break;
          case 'symbol':
            aVal = a.symbol.toLowerCase();
            bVal = b.symbol.toLowerCase();
            break;
          case 'value':
            aVal = aValue;
            bVal = bValue;
            break;
          case 'profit':
            aVal = aProfit;
            bVal = bProfit;
            break;
          default:
            return 0;
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [portfolio, sortConfig, cryptos, stocks]);

  const filteredPortfolio = React.useMemo(() => {
    if (!searchQuery) return sortedPortfolio;
    const fuse = new Fuse(sortedPortfolio, {
      keys: ['symbol', 'name'],
      threshold: 0.3
    });
    return fuse.search(searchQuery).map(result => result.item);
  }, [sortedPortfolio, searchQuery]);

  React.useEffect(() => {
    fetchData();
    let interval: NodeJS.Timeout;
    if (realTimeEnabled) {
      interval = setInterval(fetchData, 30000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [realTimeEnabled]);

  const filteredCryptos = React.useMemo(() => {
    const entries = Object.entries(cryptos)
      .filter(([id]) => id !== 'error')
      .map(([id, data]) => ({ id, name: id, usd: (data as any).usd, usd_24h_change: (data as any).usd_24h_change }));
    
    if (!searchQuery) return entries.map(e => [e.id, e]);
    
    const fuse = new Fuse(entries, {
      keys: ['id', 'name'],
      threshold: 0.3
    });
    return fuse.search(searchQuery).map(result => [result.item.id, result.item]);
  }, [cryptos, searchQuery]);

  const filteredStocks = React.useMemo(() => {
    if (!searchQuery) return stocks;
    const fuse = new Fuse(stocks, {
      keys: ['symbol', 'name'],
      threshold: 0.3
    });
    return fuse.search(searchQuery).map(result => result.item);
  }, [stocks, searchQuery]);

  const allSearchableAssets = React.useMemo(() => {
    const cryptoItems = Object.entries(cryptos)
      .filter(([id]) => id !== 'error')
      .map(([id, data]) => ({
        id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        symbol: id.substring(0, 3).toUpperCase(),
        type: 'crypto' as const,
        price: (data as any).usd,
        change: (data as any).usd_24h_change
      }));

    const stockItems = stocks.map(stock => ({
      id: stock.symbol,
      name: stock.name,
      symbol: stock.symbol,
      type: 'stock' as const,
      price: stock.price,
      change: stock.change
    }));

    return [...cryptoItems, ...stockItems];
  }, [cryptos, stocks]);

  const searchSuggestions = React.useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const fuse = new Fuse(allSearchableAssets, {
      keys: ['symbol', 'name'],
      threshold: 0.4
    });
    return fuse.search(searchQuery).slice(0, 5).map(result => result.item);
  }, [allSearchableAssets, searchQuery]);

  const performanceData = React.useMemo(() => {
    // In a real app, this would be fetched from an API based on the timeframe
    const baseData = [
      { name: 'Jan', value: 4000 },
      { name: 'Feb', value: 3000 },
      { name: 'Mar', value: 5000 },
      { name: 'Apr', value: 4500 },
      { name: 'May', value: 6000 },
      { name: 'Jun', value: 5500 },
      { name: 'Jul', value: 7000 },
    ];

    if (timeframe === '1D') return baseData.slice(-2).map((d, i) => ({ ...d, name: i === 0 ? '9 AM' : '5 PM' }));
    if (timeframe === '7D') return baseData.slice(-4).map((d, i) => ({ ...d, name: `Day ${i+1}` }));
    return baseData;
  }, [timeframe]);

  const dynamicAllocation = React.useMemo(() => {
    if (portfolio.length === 0) return ASSET_ALLOCATION;
    
    const totals: Record<string, number> = {};
    let totalPortfolioValue = 0;
    
    portfolio.forEach(asset => {
      const currentPrice = asset.type === 'crypto' 
        ? (cryptos[asset.symbol.toLowerCase()]?.usd || asset.purchasePrice)
        : (stocks.find(s => s.symbol.toUpperCase() === asset.symbol.toUpperCase())?.price || asset.purchasePrice);
      const value = Number(currentPrice) * asset.quantity;
      totals[asset.type] = (totals[asset.type] || 0) + value;
      totalPortfolioValue += value;
    });

    const colors = { crypto: '#3b82f6', stock: '#10B981', cash: '#6B7280' };
    
    return Object.entries(totals).map(([type, value]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: Math.round((value / totalPortfolioValue) * 100),
      color: colors[type as keyof typeof colors] || '#6B7280'
    }));
  }, [portfolio, cryptos, stocks]);

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.symbol || !newAsset.name || newAsset.quantity <= 0 || newAsset.purchasePrice <= 0) {
      alert("Please fill in all fields with valid values.");
      return;
    }
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAsset)
      });
      if (res.ok) {
        const added = await res.json();
        setPortfolio([...portfolio, added]);
        setIsModalOpen(false);
        setNewAsset({ symbol: '', name: '', type: 'crypto', quantity: 0, purchasePrice: 0 });
      }
    } catch (error) {
      console.error("Error adding asset:", error);
    }
  };

  const handleRemoveAsset = async (id: string) => {
    try {
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPortfolio(portfolio.filter(a => (a._id || a.id) !== id));
      }
    } catch (error) {
      console.error("Error removing asset:", error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        alert("Profile changes saved successfully!");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile changes.");
    }
  };

  const totalValue = React.useMemo(() => {
    return filteredPortfolio.reduce((acc, asset) => {
      const currentPrice = asset.type === 'crypto' 
        ? (cryptos[asset.symbol.toLowerCase()]?.usd || asset.purchasePrice)
        : (stocks.find(s => s.symbol.toUpperCase() === asset.symbol.toUpperCase())?.price || asset.purchasePrice);
      return acc + (Number(currentPrice) * asset.quantity);
    }, 0);
  }, [filteredPortfolio, cryptos, stocks]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="blob top-[-10%] left-[-10%]" />
      <div className={cn(
        "blob bottom-[-10%] right-[-10%] transition-colors duration-1000",
        isVioletTheme ? "bg-violet-500/30" : "bg-purple-500/20"
      )} />
      
      {/* Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-8 gap-8 z-50 border-r border-white/10 bg-black/20 backdrop-blur-xl hidden md:flex">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300",
          isVioletTheme ? "bg-violet-600 shadow-violet-500/20" : "bg-blue-600 shadow-blue-500/20"
        )}>
          <Wallet className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col gap-6 mt-8 p-2 rounded-2xl bg-white/5 border border-white/5 shadow-inner">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={cn(
              "p-3 rounded-xl transition-all",
              currentView === 'dashboard' 
                ? (isVioletTheme ? "bg-violet-500/20 text-violet-400 shadow-lg" : "bg-white/10 text-white shadow-lg") 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setCurrentView('crypto')}
            className={cn(
              "p-3 rounded-xl transition-all",
              currentView === 'crypto' 
                ? (isVioletTheme ? "bg-violet-500/20 text-violet-400 shadow-lg" : "bg-white/10 text-white shadow-lg") 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Coins className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setCurrentView('portfolio')}
            className={cn(
              "p-3 rounded-xl transition-all",
              currentView === 'portfolio' 
                ? (isVioletTheme ? "bg-violet-500/20 text-violet-400 shadow-lg" : "bg-white/10 text-white shadow-lg") 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Briefcase className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setCurrentView('analytics')}
            className={cn(
              "p-3 rounded-xl transition-all",
              currentView === 'analytics' 
                ? (isVioletTheme ? "bg-violet-500/20 text-violet-400 shadow-lg" : "bg-white/10 text-white shadow-lg") 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <PieChartIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="mt-auto flex flex-col gap-6">
          <button 
            onClick={() => setCurrentView('settings')}
            className={cn(
              "p-3 rounded-xl transition-all",
              currentView === 'settings' 
                ? (isVioletTheme ? "bg-violet-500/20 text-violet-400 shadow-lg" : "bg-white/10 text-white shadow-lg") 
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <Settings className="w-6 h-6" />
          </button>
          <div 
            onClick={() => setCurrentView('profile')}
            className={cn(
              "w-10 h-10 rounded-full bg-slate-800 border-2 overflow-hidden transition-all hover:scale-110 active:scale-95 cursor-pointer",
              currentView === 'profile' 
                ? (isVioletTheme ? "border-violet-500 shadow-lg shadow-violet-500/20" : "border-blue-500 shadow-lg shadow-blue-500/20") 
                : "border-white/10"
            )}
          >
            <img src={user.profilePic} alt="User" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:ml-20 p-4 md:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight capitalize">
              {currentView === 'dashboard' ? 'Financial Dashboard' : `${currentView} Overview`}
            </h1>
            <p className="text-slate-400 mt-1">
              {currentView === 'dashboard' && 'Real-time market insights and portfolio tracking.'}
              {currentView === 'crypto' && 'Monitor the latest cryptocurrency prices and trends.'}
              {currentView === 'portfolio' && 'Manage your assets and track your investment performance.'}
              {currentView === 'analytics' && 'Deep dive into your portfolio allocation and growth.'}
              {currentView === 'settings' && 'Configure your dashboard preferences and account settings.'}
              {currentView === 'profile' && 'Update your personal information and profile settings.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsLimitOrderModalOpen(true)}
              className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-emerald-400 transition-all"
              title="Limit Order"
            >
              <Clock className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowTransactions(true)}
              className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-violet-400 transition-all"
              title="Transaction History"
            >
              <History className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className={cn(
                "p-2.5 rounded-2xl text-white transition-all shadow-lg",
                isVioletTheme 
                  ? "bg-violet-600 hover:bg-violet-500 shadow-violet-500/20" 
                  : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
              )}
              title="Add New Asset"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-blue-400 transition-all"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="relative group flex-1 md:flex-none">
              <Search className={cn(
                "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 transition-colors",
                isVioletTheme ? "group-focus-within:text-violet-400" : "group-focus-within:text-blue-400"
              )} />
              <input 
                type="text" 
                placeholder="Search assets..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchSuggestions(true);
                }}
                onFocus={() => setShowSearchSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery) {
                    setCurrentView('search');
                    setShowSearchSuggestions(false);
                  }
                }}
                className={cn(
                  "bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 w-full md:w-64 transition-all",
                  isVioletTheme ? "focus:ring-violet-500/50 focus:border-violet-500/50" : "focus:ring-blue-500/50 focus:border-blue-500/50"
                )}
              />

              <AnimatePresence>
                {showSearchSuggestions && searchSuggestions.length > 0 && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowSearchSuggestions(false)} 
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      {searchSuggestions.map((asset) => (
                        <button
                          key={`${asset.type}-${asset.id}`}
                          onClick={() => {
                            setSearchQuery(asset.symbol);
                            setCurrentView(asset.type === 'crypto' ? 'crypto' : 'dashboard');
                            setShowSearchSuggestions(false);
                          }}
                          className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold",
                              asset.type === 'crypto' ? "bg-orange-500/10 text-orange-400" : "bg-blue-500/10 text-blue-400"
                            )}>
                              {asset.symbol[0]}
                            </div>
                            <div>
                              <p className="text-sm font-bold">{asset.symbol}</p>
                              <p className="text-[10px] text-slate-500">{asset.name}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold">${Number(asset.price || 0).toLocaleString()}</p>
                            <p className={cn(
                              "text-[10px]",
                              Number(asset.change || 0) >= 0 ? "text-emerald-400" : "text-rose-400"
                            )}>
                              {Number(asset.change || 0) >= 0 ? '+' : ''}{Number(asset.change || 0).toFixed(2)}%
                            </p>
                          </div>
                        </button>
                      ))}
                      <button
                        onClick={() => {
                          setCurrentView('search');
                          setShowSearchSuggestions(false);
                        }}
                        className="w-full p-2 text-center text-[10px] text-blue-400 hover:bg-white/5 border-t border-white/5"
                      >
                        See all results for "{searchQuery}"
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={cn(
                  "p-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-400 transition-all relative",
                  isVioletTheme ? "hover:text-violet-400" : "hover:text-blue-400"
                )}
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.read) && (
                  <span className={cn(
                    "absolute top-2 right-2 w-2 h-2 rounded-full border-2 border-slate-950",
                    isVioletTheme ? "bg-violet-500" : "bg-blue-500"
                  )}></span>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-80 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl z-[60]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold">Notifications</h3>
                      <button 
                        onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))}
                        className="text-xs text-blue-400 hover:text-blue-300"
                      >
                        Mark all as read
                      </button>
                    </div>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                      {notifications.map(n => (
                        <div key={n.id} className={cn(
                          "p-3 rounded-2xl transition-all",
                          n.read ? "bg-white/5" : "bg-blue-500/10 border border-blue-500/20"
                        )}>
                          <div className="flex justify-between items-start mb-1">
                            <p className="text-sm font-bold">{n.title}</p>
                            <span className="text-[10px] text-slate-500">{n.time}</span>
                          </div>
                          <p className="text-xs text-slate-400 leading-relaxed">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="space-y-8">
          {currentView === 'search' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Search Results</h2>
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  Clear Search
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allSearchableAssets
                  .filter(asset => {
                    const query = searchQuery.toLowerCase();
                    return asset.symbol.toLowerCase().includes(query) || asset.name.toLowerCase().includes(query);
                  })
                  .map(asset => (
                    <div key={`${asset.type}-${asset.id}`}>
                      <GlassCard className="group">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg",
                              asset.type === 'crypto' ? "bg-orange-500/10 text-orange-400" : "bg-blue-500/10 text-blue-400"
                            )}>
                              {asset.symbol[0]}
                            </div>
                            <div>
                              <h4 className="font-bold">{asset.symbol}</h4>
                              <p className="text-xs text-slate-500">{asset.name}</p>
                            </div>
                          </div>
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-1 rounded-full",
                            asset.type === 'crypto' ? "bg-orange-500/10 text-orange-400" : "bg-blue-500/10 text-blue-400"
                          )}>
                            {asset.type.toUpperCase()}
                          </span>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">Price</span>
                            <span className="font-bold">${Number(asset.price || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">24h Change</span>
                            <span className={cn(
                              "font-bold flex items-center gap-1",
                              Number(asset.change || 0) >= 0 ? "text-emerald-400" : "text-rose-400"
                            )}>
                              {Number(asset.change || 0) >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                              {Math.abs(Number(asset.change || 0)).toFixed(2)}%
                            </span>
                          </div>
                          <button 
                            onClick={() => {
                              setNewAsset({
                                symbol: asset.symbol,
                                name: asset.name,
                                type: asset.type,
                                quantity: 0,
                                purchasePrice: Number(asset.price || 0)
                              });
                              setIsModalOpen(true);
                            }}
                            className={cn(
                              "w-full py-3 rounded-xl font-bold text-sm transition-all mt-2",
                              isVioletTheme ? "bg-violet-600 hover:bg-violet-500" : "bg-blue-600 hover:bg-blue-500"
                            )}
                          >
                            Add to Portfolio
                          </button>
                        </div>
                      </GlassCard>
                    </div>
                  ))}
              </div>
              
              {allSearchableAssets.filter(asset => {
                const query = searchQuery.toLowerCase();
                return asset.symbol.toLowerCase().includes(query) || asset.name.toLowerCase().includes(query);
              }).length === 0 && (
                <div className="text-center py-20">
                  <Search className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-500">No assets found for "{searchQuery}"</h3>
                  <p className="text-slate-600 mt-2">Try searching for something else or check your spelling.</p>
                </div>
              )}
            </div>
          )}

          {currentView === 'dashboard' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard 
                  title="Portfolio Value" 
                  value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                  change="+14.2%" 
                  isPositive={true} 
                  icon={Wallet} 
                  isViolet={isVioletTheme}
                  actions={
                    <button 
                      onClick={() => setIsModalOpen(true)}
                      className={cn(
                        "px-3 py-1.5 rounded-xl text-white text-xs font-bold transition-all shadow-lg",
                        isVioletTheme 
                          ? "bg-violet-600 hover:bg-violet-500 shadow-violet-500/20" 
                          : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
                      )}
                    >
                      Buy
                    </button>
                  }
                />
                <StatCard 
                  title="Total Profit" 
                  value="$42,105.12" 
                  change="+8.2%" 
                  isPositive={true} 
                  icon={TrendingUp} 
                  isViolet={isVioletTheme}
                  actions={
                    <button 
                      onClick={() => setCurrentView('portfolio')}
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-xs font-bold hover:bg-white/10 transition-all"
                    >
                      Sell
                    </button>
                  }
                />
                <StatCard 
                  title="Active Assets" 
                  value={portfolio.length.toString()} 
                  change="+2" 
                  isPositive={true} 
                  icon={Briefcase} 
                  isViolet={isVioletTheme}
                />
                <StatCard 
                  title="Market Health" 
                  value="Bullish" 
                  change="+1.2%" 
                  isPositive={true} 
                  icon={PieChartIcon} 
                  isViolet={isVioletTheme}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <GlassCard title="Performance" icon={TrendingUp} className="lg:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    {['1D', '7D', '1M', '1Y', 'ALL'].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-medium transition-all",
                          timeframe === tf 
                            ? (isVioletTheme ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20" : "bg-blue-600 text-white shadow-lg shadow-blue-500/20") 
                            : "bg-white/5 text-slate-400 hover:bg-white/10"
                        )}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={performanceData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={isVioletTheme ? "#8b5cf6" : "#3b82f6"} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={isVioletTheme ? "#8b5cf6" : "#3b82f6"} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#94a3b8', fontSize: 12 }} 
                          dy={10}
                        />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            borderColor: '#ffffff20', 
                            borderRadius: '12px',
                            color: '#fff' 
                          }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke={isVioletTheme ? "#8b5cf6" : "#3b82f6"} 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorValue)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </GlassCard>

                <GlassCard title="Allocation" icon={PieChartIcon}>
                  <div className="h-[250px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dynamicAllocation}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {dynamicAllocation.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1e293b', 
                            borderColor: '#ffffff20', 
                            borderRadius: '12px',
                            color: '#fff' 
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {dynamicAllocation.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs text-slate-400">{item.name} ({item.value}%)</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard title="My Assets" icon={Briefcase} onAdd={() => setIsModalOpen(true)} className="lg:col-span-2">
                  <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
                    <span className="text-xs text-slate-500 font-medium">Sort by:</span>
                    {[
                      { key: 'name', label: 'Name' },
                      { key: 'symbol', label: 'Symbol' },
                      { key: 'value', label: 'Value' },
                      { key: 'profit', label: 'P/L' }
                    ].map((sort) => (
                      <button
                        key={sort.key}
                        onClick={() => handleSort(sort.key)}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 whitespace-nowrap",
                          sortConfig?.key === sort.key 
                            ? (isVioletTheme ? "bg-violet-600 text-white" : "bg-blue-600 text-white") 
                            : "bg-white/5 text-slate-400 hover:bg-white/10"
                        )}
                      >
                        {sort.label}
                        {sortConfig?.key === sort.key && (
                          <ArrowUpDown className={cn("w-3 h-3", sortConfig.direction === 'desc' && "rotate-180")} />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {filteredPortfolio.map((asset) => {
                      const currentPrice = asset.type === 'crypto' 
                        ? (cryptos[asset.symbol.toLowerCase()]?.usd || asset.purchasePrice)
                        : (stocks.find(s => s.symbol.toUpperCase() === asset.symbol.toUpperCase())?.price || asset.purchasePrice);
                      
                      const currentValue = Number(currentPrice) * asset.quantity;
                      const purchaseValue = asset.quantity * asset.purchasePrice;
                      const profitLoss = currentValue - purchaseValue;
                      const profitLossPercentage = (profitLoss / purchaseValue) * 100;

                      return (
                        <div key={asset.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center font-bold",
                              isVioletTheme ? "bg-violet-500/10 text-violet-400" : "bg-blue-500/10 text-blue-400"
                            )}>
                              {asset.symbol[0]}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[var(--ink)]">{asset.symbol}</p>
                              <p className="text-xs text-slate-500">{asset.quantity} units</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm font-bold text-[var(--ink)]">
                                ${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                              <p className={cn(
                                "text-[10px] font-medium flex items-center justify-end gap-0.5",
                                profitLoss >= 0 ? "text-emerald-400" : "text-rose-400"
                              )}>
                                {profitLoss >= 0 ? "+" : ""}{profitLossPercentage.toFixed(2)}%
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button 
                                onClick={() => {
                                  setNewAsset({
                                    symbol: asset.symbol,
                                    name: asset.name,
                                    type: asset.type,
                                    quantity: 0,
                                    purchasePrice: Number(currentPrice)
                                  });
                                  setIsModalOpen(true);
                                }}
                                className={cn(
                                  "p-2 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-all",
                                  isVioletTheme ? "hover:text-violet-400 hover:bg-violet-500/10" : "hover:text-blue-400 hover:bg-blue-500/10"
                                )}
                                title="Buy more"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleSellClick(asset)}
                                className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                title="Sell asset"
                              >
                                <TrendingDown className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {portfolio.length === 0 && (
                      <p className="text-center text-slate-500 text-sm py-8">No assets added yet.</p>
                    )}
                  </div>
                </GlassCard>

                <GlassCard title="Crypto Market" icon={Coins}>
                  <div className="space-y-5 mt-4">
                    {filteredCryptos.map(([id, data]) => {
                        const crypto = data as CryptoData;
                        if (!crypto || typeof crypto.usd === 'undefined') return null;
                        return (
                          <div key={id} className="flex items-center justify-between group cursor-pointer">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-blue-500/50 transition-colors">
                                <img 
                                  src={`https://assets.coingecko.com/coins/images/${id === 'bitcoin' ? '1' : id === 'ethereum' ? '279' : id === 'solana' ? '4128' : '1'}/small/${id}.png`} 
                                  alt={id} 
                                  className="w-6 h-6 grayscale group-hover:grayscale-0 transition-all"
                                  onError={(e) => { (e.target as any).src = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'; }}
                                />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[var(--ink)] capitalize">{id}</p>
                                <p className="text-xs text-slate-500 uppercase">{id.substring(0, 3)}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-[var(--ink)]">${crypto.usd.toLocaleString()}</p>
                              <p className={cn(
                                "text-xs font-medium flex items-center justify-end gap-0.5",
                                (crypto.usd_24h_change || 0) >= 0 ? "text-emerald-400" : "text-rose-400"
                              )}>
                                {(crypto.usd_24h_change || 0) >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {Math.abs(crypto.usd_24h_change || 0).toFixed(2)}%
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    {loading && <p className="text-slate-500 text-center text-sm">Updating prices...</p>}
                  </div>
                </GlassCard>

                <GlassCard title="Stock Market" icon={TrendingUp} className="lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    {filteredStocks.map((stock) => {
                      const getSignal = (percentChange: string) => {
                        const value = parseFloat(percentChange.replace('%', ''));
                        if (value > 1.5) return { text: 'STRONG BUY', color: 'text-emerald-400 bg-emerald-400/10' };
                        if (value > 0.5) return { text: 'BUY', color: 'text-emerald-400/80 bg-emerald-400/5' };
                        if (value < -1.5) return { text: 'STRONG SELL', color: 'text-rose-400 bg-rose-400/10' };
                        if (value < -0.5) return { text: 'SELL', color: 'text-rose-400/80 bg-rose-400/5' };
                        return { text: 'HOLD', color: 'text-slate-400 bg-slate-400/10' };
                      };
                      const signal = getSignal(stock.percentChange);

                      return (
                        <div key={stock.symbol} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                              {stock.symbol[0]}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-[var(--ink)]">{stock.symbol}</p>
                                <span className={cn(
                                  "text-[8px] font-bold px-1.5 py-0.5 rounded-full",
                                  signal.color
                                )}>
                                  {signal.text}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500">{stock.name}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-[var(--ink)]">${Number(stock.price).toFixed(2)}</p>
                            <p className={cn(
                              "text-xs font-medium flex items-center justify-end gap-0.5",
                              Number(stock.change) >= 0 ? "text-emerald-400" : "text-rose-400"
                            )}>
                              {Number(stock.change) >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                              {Number(stock.change).toFixed(2)} ({stock.percentChange})
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>
              </div>
            </>
          )}

          {currentView === 'crypto' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <GlassCard title="Crypto Market" icon={Coins}>
                <div className="space-y-5 mt-4">
                  {filteredCryptos.map(([id, data]) => {
                      const crypto = data as CryptoData;
                      if (!crypto || typeof crypto.usd === 'undefined') return null;
                      return (
                        <div key={id} className="flex items-center justify-between group cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-all">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-blue-500/50 transition-colors">
                              <img 
                                src={`https://assets.coingecko.com/coins/images/${id === 'bitcoin' ? '1' : id === 'ethereum' ? '279' : id === 'solana' ? '4128' : '1'}/small/${id}.png`} 
                                alt={id} 
                                className="w-6 h-6 grayscale group-hover:grayscale-0 transition-all"
                                onError={(e) => { (e.target as any).src = 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'; }}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[var(--ink)] capitalize">{id}</p>
                              <p className="text-xs text-slate-500 uppercase">{id.substring(0, 3)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-[var(--ink)]">${crypto.usd.toLocaleString()}</p>
                            <p className={cn(
                              "text-xs font-medium flex items-center justify-end gap-0.5",
                              (crypto.usd_24h_change || 0) >= 0 ? "text-emerald-400" : "text-rose-400"
                            )}>
                              {(crypto.usd_24h_change || 0) >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                              {Math.abs(crypto.usd_24h_change || 0).toFixed(2)}%
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </GlassCard>
              <GlassCard title="Stock Market" icon={TrendingUp}>
                <div className="space-y-5 mt-4">
                  {filteredStocks.map((stock) => (
                    <div key={stock.symbol} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                          {stock.symbol[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[var(--ink)]">{stock.symbol}</p>
                          <p className="text-xs text-slate-500">{stock.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[var(--ink)]">${Number(stock.price).toFixed(2)}</p>
                        <p className={cn(
                          "text-xs font-medium flex items-center justify-end gap-0.5",
                          Number(stock.change) >= 0 ? "text-emerald-400" : "text-rose-400"
                        )}>
                          {Number(stock.change) >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {stock.percentChange}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {currentView === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <GlassCard title="My Assets" icon={Briefcase} onAdd={() => setIsModalOpen(true)} className="lg:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {filteredPortfolio.map((asset) => {
                    const currentPrice = asset.type === 'crypto' 
                      ? (cryptos[asset.symbol.toLowerCase()]?.usd || asset.purchasePrice)
                      : (stocks.find(s => s.symbol.toUpperCase() === asset.symbol.toUpperCase())?.price || asset.purchasePrice);
                    
                    const currentValue = Number(currentPrice) * asset.quantity;
                    const purchaseValue = asset.quantity * asset.purchasePrice;
                    const profitLoss = currentValue - purchaseValue;
                    const profitLossPercentage = (profitLoss / purchaseValue) * 100;

                    return (
                      <div key={asset.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 group hover:border-white/10 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                            {asset.symbol[0]}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[var(--ink)]">{asset.symbol}</p>
                            <p className="text-xs text-slate-500">{asset.quantity} units</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-bold text-[var(--ink)]">
                              ${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            <p className={cn(
                              "text-[10px] font-medium flex items-center justify-end gap-0.5",
                              profitLoss >= 0 ? "text-emerald-400" : "text-rose-400"
                            )}>
                              {profitLoss >= 0 ? "+" : ""}{profitLossPercentage.toFixed(2)}%
                            </p>
                          </div>
                          <button 
                            onClick={() => handleSellClick(asset)}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                            title="Sell asset"
                          >
                            <TrendingDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
              <GlassCard title="Allocation" icon={PieChartIcon}>
                <div className="h-[250px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dynamicAllocation}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {dynamicAllocation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          borderColor: '#ffffff20', 
                          borderRadius: '12px',
                          color: '#fff' 
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {dynamicAllocation.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-slate-400">{item.name} ({item.value}%)</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {currentView === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <GlassCard title="Performance History" icon={TrendingUp} className="lg:col-span-2">
                <div className="h-[400px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorValueAnalytics" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#ffffff20', borderRadius: '12px', color: '#fff' }} />
                      <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValueAnalytics)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
              <GlassCard title="Detailed Allocation" icon={PieChartIcon}>
                <div className="space-y-6 mt-4">
                  {dynamicAllocation.map((item) => (
                    <div key={item.name} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-medium">{item.name}</span>
                        <span className="text-white font-bold">{item.value}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {currentView === 'settings' && (
            <div className="max-w-2xl mx-auto">
              <GlassCard title="Dashboard Settings" icon={Settings}>
                <div className="space-y-8 mt-6">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div>
                      <p className="font-bold">Dark Mode</p>
                      <p className="text-xs text-slate-500">Toggle between light and dark themes</p>
                    </div>
                    <button 
                      onClick={toggleTheme}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        isDarkMode ? "bg-blue-600" : "bg-slate-700"
                      )}
                    >
                      <motion.div 
                        animate={{ x: isDarkMode ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div>
                      <p className="font-bold">Violet Mode</p>
                      <p className="text-xs text-slate-500">Switch primary accents to violet</p>
                    </div>
                    <button 
                      onClick={() => setIsVioletTheme(!isVioletTheme)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        isVioletTheme ? "bg-violet-600" : "bg-slate-700"
                      )}
                    >
                      <motion.div 
                        animate={{ x: isVioletTheme ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div>
                      <p className="font-bold">Real-time Updates</p>
                      <p className="text-xs text-slate-500">Automatically refresh market data every 30s</p>
                    </div>
                    <button 
                      onClick={() => setRealTimeEnabled(!realTimeEnabled)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        realTimeEnabled ? (isVioletTheme ? "bg-violet-600" : "bg-blue-600") : "bg-slate-700"
                      )}
                    >
                      <motion.div 
                        animate={{ x: realTimeEnabled ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                    <p className="font-bold text-rose-400">Danger Zone</p>
                    <p className="text-xs text-slate-500 mb-4">Resetting your portfolio will remove all assets permanently.</p>
                    <button 
                      onClick={async () => {
                        if (confirm("Are you sure you want to reset your portfolio? This action cannot be undone.")) {
                          try {
                            // Assuming backend supports a bulk delete or we loop
                            for (const asset of portfolio) {
                              await fetch(`/api/portfolio/${asset.id}`, { method: 'DELETE' });
                            }
                            setPortfolio([]);
                            alert("Portfolio reset successfully.");
                          } catch (error) {
                            console.error("Error resetting portfolio:", error);
                          }
                        }
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold rounded-xl transition-all"
                    >
                      Reset Portfolio
                    </button>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}

          {currentView === 'profile' && (
            <div className="max-w-2xl mx-auto">
              <GlassCard title="User Profile" icon={User}>
                <div className="mt-8 flex flex-col items-center">
                  <div className="relative group">
                    <div className={cn(
                      "w-32 h-32 rounded-[2.5rem] bg-slate-800 border-4 border-white/10 overflow-hidden shadow-2xl transition-all",
                      isVioletTheme ? "group-hover:border-violet-500/50" : "group-hover:border-blue-500/50"
                    )}>
                      <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <label className={cn(
                      "absolute bottom-0 right-0 p-2.5 rounded-2xl text-white shadow-lg cursor-pointer transition-all hover:scale-110 active:scale-95",
                      isVioletTheme ? "bg-violet-600 hover:bg-violet-500" : "bg-blue-600 hover:bg-blue-500"
                    )}>
                      <Camera className="w-5 h-5" />
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setUser({ ...user, profilePic: reader.result as string });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div className="mt-4 text-center">
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <p className="text-slate-400">{user.email}</p>
                  </div>

                  <div className="w-full mt-10 space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-500 ml-1">Full Name</label>
                      <input 
                        type="text" 
                        value={user.name}
                        onChange={(e) => setUser({ ...user, name: e.target.value })}
                        className={cn(
                          "w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 transition-all",
                          isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                        )}
                        placeholder="Enter your name"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-500 ml-1">Email Address</label>
                      <input 
                        type="email" 
                        value={user.email}
                        onChange={(e) => setUser({ ...user, email: e.target.value })}
                        className={cn(
                          "w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 transition-all",
                          isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                        )}
                        placeholder="Enter your email"
                      />
                    </div>
                    <button 
                      onClick={handleSaveProfile}
                      className={cn(
                        "w-full text-white font-bold py-4 rounded-2xl mt-4 transition-all shadow-lg",
                        isVioletTheme ? "bg-violet-600 hover:bg-violet-500 shadow-violet-500/20" : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
                      )}
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </GlassCard>
            </div>
          )}
        </div>
      </main>

      {/* Add Asset Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Asset">
        <form onSubmit={handleAddAsset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1.5">Asset Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => setNewAsset({...newAsset, type: 'crypto'})}
                className={cn(
                  "py-2 rounded-xl border transition-all",
                  newAsset.type === 'crypto' 
                    ? (isVioletTheme ? "bg-violet-500/20 border-violet-500 text-violet-400" : "bg-blue-500/20 border-blue-500 text-blue-400") 
                    : "bg-white/5 border-white/10 text-slate-400"
                )}
              >Crypto</button>
              <button 
                type="button"
                onClick={() => setNewAsset({...newAsset, type: 'stock'})}
                className={cn(
                  "py-2 rounded-xl border transition-all",
                  newAsset.type === 'stock' 
                    ? (isVioletTheme ? "bg-violet-500/20 border-violet-500 text-violet-400" : "bg-blue-500/20 border-blue-500 text-blue-400") 
                    : "bg-white/5 border-white/10 text-slate-400"
                )}
              >Stock</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1.5">Symbol (e.g. BTC, AAPL)</label>
            <input 
              required
              type="text" 
              value={newAsset.symbol}
              onChange={e => setNewAsset({...newAsset, symbol: e.target.value})}
              className={cn(
                "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
              )}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1.5">Asset Name</label>
            <input 
              required
              type="text" 
              value={newAsset.name}
              onChange={e => setNewAsset({...newAsset, name: e.target.value})}
              className={cn(
                "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-1.5">Quantity</label>
              <input 
                required
                type="number" 
                step="any"
                value={newAsset.quantity}
                onChange={e => setNewAsset({...newAsset, quantity: Number(e.target.value)})}
                className={cn(
                  "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                  isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-1.5">Price</label>
              <input 
                required
                type="number" 
                step="any"
                value={newAsset.purchasePrice}
                onChange={e => setNewAsset({...newAsset, purchasePrice: Number(e.target.value)})}
                className={cn(
                  "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                  isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                )}
              />
            </div>
          </div>
          <button 
            type="submit"
            className={cn(
              "w-full text-white font-bold py-3 rounded-xl mt-4 transition-all shadow-lg",
              isVioletTheme ? "bg-violet-600 hover:bg-violet-500 shadow-violet-500/20" : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
            )}
          >
            Add to Portfolio
          </button>
        </form>
      </Modal>

      <Modal isOpen={isSellModalOpen} onClose={() => setIsSellModalOpen(false)} title={`Sell ${sellAsset?.symbol}`}>
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-slate-500">Current Price</span>
              <span className={cn(
                "text-sm font-bold",
                isFetchingPrice ? "animate-pulse text-slate-400" : "text-[var(--ink)]"
              )}>
                {isFetchingPrice ? "Fetching..." : `$${sellPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500">Available</span>
              <span className="text-sm font-bold text-[var(--ink)]">{sellAsset?.quantity} {sellAsset?.symbol}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1.5">Quantity to Sell</label>
            <div className="relative">
              <input 
                type="number" 
                step="any"
                max={sellAsset?.quantity}
                value={sellQuantity}
                onChange={e => setSellQuantity(Number(e.target.value))}
                className={cn(
                  "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                  isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                )}
              />
              <button 
                type="button"
                onClick={() => setSellQuantity(sellAsset?.quantity || 0)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] font-bold bg-white/10 rounded-md text-slate-400 hover:bg-white/20 transition-all"
              >
                MAX
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1.5">Sell Price (USD)</label>
            <input 
              type="number" 
              step="any"
              value={sellPrice}
              onChange={e => setSellPrice(Number(e.target.value))}
              className={cn(
                "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
              )}
            />
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <div className="flex justify-between items-center">
              <span className="text-sm text-emerald-400 font-medium">Estimated Value</span>
              <span className="text-lg font-bold text-emerald-400">
                ${(sellQuantity * sellPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleSellAsset}
            className={cn(
              "w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg",
              isVioletTheme 
                ? "bg-violet-600 hover:bg-violet-700 shadow-violet-500/20" 
                : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20"
            )}
          >
            Confirm Sale
          </button>
        </div>
      </Modal>

      {/* Limit Order Modal */}
      <Modal isOpen={isLimitOrderModalOpen} onClose={() => setIsLimitOrderModalOpen(false)} title="Limit Orders">
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Place New Order</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                onClick={() => setLimitOrder({...limitOrder, orderType: 'buy'})}
                className={cn(
                  "py-2 rounded-xl border transition-all",
                  limitOrder.orderType === 'buy' 
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" 
                    : "bg-white/5 border-white/10 text-slate-400"
                )}
              >Buy</button>
              <button 
                type="button"
                onClick={() => setLimitOrder({...limitOrder, orderType: 'sell'})}
                className={cn(
                  "py-2 rounded-xl border transition-all",
                  limitOrder.orderType === 'sell' 
                    ? "bg-rose-500/20 border-rose-500 text-rose-400" 
                    : "bg-white/5 border-white/10 text-slate-400"
                )}
              >Sell</button>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-1.5">Symbol (e.g. BTC, AAPL)</label>
              <input 
                type="text" 
                value={limitOrder.symbol || ''}
                onChange={e => setLimitOrder({...limitOrder, symbol: e.target.value.toUpperCase()})}
                className={cn(
                  "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                  isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1.5">Target Price</label>
                <input 
                  type="number" 
                  step="any"
                  value={limitOrder.targetPrice || ''}
                  onChange={e => setLimitOrder({...limitOrder, targetPrice: Number(e.target.value)})}
                  className={cn(
                    "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                    isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-1.5">Quantity</label>
                <input 
                  type="number" 
                  step="any"
                  value={limitOrder.quantity || ''}
                  onChange={e => setLimitOrder({...limitOrder, quantity: Number(e.target.value)})}
                  className={cn(
                    "w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 text-[var(--ink)]",
                    isVioletTheme ? "focus:ring-violet-500/50" : "focus:ring-blue-500/50"
                  )}
                />
              </div>
            </div>
            <button 
              onClick={handleLimitOrderSubmit}
              className={cn(
                "w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg",
                limitOrder.orderType === 'buy' ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20" : "bg-rose-600 hover:bg-rose-500 shadow-rose-500/20"
              )}
            >
              Place {limitOrder.orderType === 'buy' ? 'Buy' : 'Sell'} Limit Order
            </button>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Pending Orders</h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {limitOrders.filter(o => o.status === 'pending').length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">No pending orders.</div>
              ) : (
                limitOrders.filter(o => o.status === 'pending').map((order) => (
                  <div key={order._id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase",
                          order.orderType === 'buy' ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                        )}>{order.orderType}</span>
                        <span className="font-bold text-sm text-[var(--ink)]">{order.symbol}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {order.quantity} @ ${order.targetPrice.toLocaleString()}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleCancelLimitOrder(order._id!)}
                      className="p-2 rounded-lg bg-white/5 text-slate-500 hover:text-rose-400 hover:bg-rose-400/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Transaction History Modal */}
      <Modal isOpen={showTransactions} onClose={() => setShowTransactions(false)} title="Transaction History">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          {transactions.length === 0 ? (
            <div className="text-center py-10 text-slate-500">No transactions found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th onClick={() => handleTxSort('date')} className="pb-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                      <div className="flex items-center gap-1">Date {txSortConfig?.key === 'date' && <ArrowUpDown className="w-3 h-3" />}</div>
                    </th>
                    <th onClick={() => handleTxSort('symbol')} className="pb-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                      <div className="flex items-center gap-1">Asset {txSortConfig?.key === 'symbol' && <ArrowUpDown className="w-3 h-3" />}</div>
                    </th>
                    <th onClick={() => handleTxSort('orderType')} className="pb-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                      <div className="flex items-center gap-1">Type {txSortConfig?.key === 'orderType' && <ArrowUpDown className="w-3 h-3" />}</div>
                    </th>
                    <th onClick={() => handleTxSort('quantity')} className="pb-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                      <div className="flex items-center gap-1">Qty {txSortConfig?.key === 'quantity' && <ArrowUpDown className="w-3 h-3" />}</div>
                    </th>
                    <th onClick={() => handleTxSort('price')} className="pb-3 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-white transition-colors text-right">
                      <div className="flex items-center justify-end gap-1">Price {txSortConfig?.key === 'price' && <ArrowUpDown className="w-3 h-3" />}</div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortedTransactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 text-xs text-slate-400">{new Date(tx.date).toLocaleDateString()}</td>
                      <td className="py-3 text-sm font-bold text-[var(--ink)]">{tx.symbol}</td>
                      <td className="py-3">
                        <span className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase",
                          tx.orderType === 'buy' ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
                        )}>{tx.orderType}</span>
                      </td>
                      <td className="py-3 text-xs text-slate-400">{tx.quantity}</td>
                      <td className="py-3 text-sm font-bold text-[var(--ink)] text-right">${tx.price.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>
      
      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 w-full h-16 bg-black/40 backdrop-blur-xl border-t border-white/10 flex items-center justify-around md:hidden z-50">
        <button 
          onClick={() => setCurrentView('dashboard')}
          className={cn("p-2 transition-all", currentView === 'dashboard' ? (isVioletTheme ? "text-violet-400" : "text-blue-400") : "text-slate-400")}
        >
          <LayoutDashboard className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setCurrentView('crypto')}
          className={cn("p-2 transition-all", currentView === 'crypto' ? (isVioletTheme ? "text-violet-400" : "text-blue-400") : "text-slate-400")}
        >
          <Coins className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setCurrentView('portfolio')}
          className={cn("p-2 transition-all", currentView === 'portfolio' ? (isVioletTheme ? "text-violet-400" : "text-blue-400") : "text-slate-400")}
        >
          <Briefcase className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setCurrentView('analytics')}
          className={cn("p-2 transition-all", currentView === 'analytics' ? (isVioletTheme ? "text-violet-400" : "text-blue-400") : "text-slate-400")}
        >
          <PieChartIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
