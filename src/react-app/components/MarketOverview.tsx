import { useState } from 'react';
import { TrendingUp, TrendingDown, Globe, DollarSign, Fuel, Bitcoin, RefreshCw, Settings, Plus, Edit, Trash2, Search, X, Bell, BellOff } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';
import ErrorBoundary from './ErrorBoundary';

interface CryptoMarket {
  id: string;
  symbol: string;
  name: string;
  price: number;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
  market_cap?: string;
  volume?: number;
}

interface ForexPair {
  id: string;
  symbol: string;
  name: string;
  price: number;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
}

interface Commodity {
  id: string;
  symbol: string;
  name: string;
  price: number;
  currency: string;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
  category: string;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  timestamp: Date;
}

export default function MarketOverview() {
  const { marketOverview, isLoading, error, lastUpdate, fetchMarketOverview, useEnhancedData, setUseEnhancedData } = useMarketData();
  
  // Admin controls state
  const [showAdminControls, setShowAdminControls] = useState(false);
  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);
  const [isForexModalOpen, setIsForexModalOpen] = useState(false);
  const [isCommodityModalOpen, setIsCommodityModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Notifications state
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Custom market data state
  const [customCryptos, setCustomCryptos] = useState<CryptoMarket[]>([
    { id: '1', symbol: 'BTC-USD', name: 'Bitcoin', price: 112227.8, price_movement: { percentage: 0.098, value: 109.92, movement: 'Up' }},
    { id: '2', symbol: 'ETH-USD', name: 'Ethereum', price: 4130.54, price_movement: { percentage: -0.26, value: -10.81, movement: 'Down' }},
    { id: '3', symbol: 'SOL-USD', name: 'Solana', price: 209.04, price_movement: { percentage: -0.81, value: -1.70, movement: 'Down' }},
    { id: '4', symbol: 'ADA-USD', name: 'Cardano', price: 1.05, price_movement: { percentage: 2.34, value: 0.024, movement: 'Up' }},
    { id: '5', symbol: 'DOT-USD', name: 'Polkadot', price: 8.76, price_movement: { percentage: -1.45, value: -0.13, movement: 'Down' }}
  ]);
  
  const [customForex, setCustomForex] = useState<ForexPair[]>([
    { id: '1', symbol: 'EUR-USD', name: 'EUR / USD', price: 1.172355, price_movement: { percentage: 0.19, value: 0.0023, movement: 'Up' }},
    { id: '2', symbol: 'GBP-USD', name: 'GBP / USD', price: 1.344, price_movement: { percentage: 0.33, value: 0.0045, movement: 'Up' }},
    { id: '3', symbol: 'USD-JPY', name: 'USD / JPY', price: 148.517, price_movement: { percentage: -0.60, value: -0.89, movement: 'Down' }},
    { id: '4', symbol: 'USD-CHF', name: 'USD / CHF', price: 0.876, price_movement: { percentage: 0.12, value: 0.001, movement: 'Up' }},
    { id: '5', symbol: 'AUD-USD', name: 'AUD / USD', price: 0.657, price_movement: { percentage: 0.29, value: 0.0019, movement: 'Up' }}
  ]);
  
  const [customCommodities, setCustomCommodities] = useState<Commodity[]>([
    { id: '1', symbol: 'GC', name: 'Gold', price: 3848.5, currency: 'USD', price_movement: { percentage: 1.04, value: 39.5, movement: 'Up' }, category: 'metals' },
    { id: '2', symbol: 'CL', name: 'Crude Oil', price: 64.87, currency: 'USD', price_movement: { percentage: -1.29, value: -0.85, movement: 'Down' }, category: 'energy' },
    { id: '3', symbol: 'SI', name: 'Silver', price: 47.82, currency: 'USD', price_movement: { percentage: 2.1, value: 0.98, movement: 'Up' }, category: 'metals' },
    { id: '4', symbol: 'NG', name: 'Natural Gas', price: 2.85, currency: 'USD', price_movement: { percentage: -3.2, value: -0.09, movement: 'Down' }, category: 'energy' }
  ]);

  // Modal forms state
  const [cryptoForm, setCryptoForm] = useState({
    symbol: '',
    name: '',
    price: 0,
    change_percent: 0
  });
  
  const [forexForm, setForexForm] = useState({
    symbol: '',
    name: '',
    price: 0,
    change_percent: 0
  });
  
  const [commodityForm, setCommodityForm] = useState({
    symbol: '',
    name: '',
    price: 0,
    currency: 'USD',
    change_percent: 0,
    category: 'metals'
  });

  const addNotification = (type: Notification['type'], message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    setNotifications(prev => [notification, ...prev.slice(0, 4)]); // Keep only 5 most recent
  };

  const clearNotifications = () => {
    setNotifications([]);
    setShowNotifications(false);
  };

  const formatPrice = (price: number, currency: string = 'USD') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(price);
    }
    return price.toLocaleString();
  };

  const formatChange = (change: number, isPercentage: boolean = false) => {
    const sign = change >= 0 ? '+' : '';
    const suffix = isPercentage ? '%' : '';
    return `${sign}${change.toFixed(2)}${suffix}`;
  };

  const getChangeColor = (movement: string) => {
    return movement === 'Up' ? 'text-green-400' : 'text-red-400';
  };

  const getChangeIcon = (movement: string) => {
    return movement === 'Up' ? TrendingUp : TrendingDown;
  };

  const clearSearch = () => {
    setSearchTerm('');
    addNotification('info', 'Search filters cleared');
  };

  // Admin functions
  const addCrypto = () => {
    if (cryptoForm.symbol && cryptoForm.name && cryptoForm.price > 0) {
      const newCrypto: CryptoMarket = {
        id: Date.now().toString(),
        symbol: cryptoForm.symbol,
        name: cryptoForm.name,
        price: cryptoForm.price,
        price_movement: {
          percentage: cryptoForm.change_percent,
          value: (cryptoForm.price * cryptoForm.change_percent) / 100,
          movement: cryptoForm.change_percent >= 0 ? 'Up' : 'Down'
        }
      };
      setCustomCryptos([...customCryptos, newCrypto]);
      setCryptoForm({ symbol: '', name: '', price: 0, change_percent: 0 });
      setIsCryptoModalOpen(false);
      addNotification('success', `Added ${cryptoForm.name} to cryptocurrency markets`);
    } else {
      addNotification('error', 'Please fill in all required fields');
    }
  };

  const addForex = () => {
    if (forexForm.symbol && forexForm.name && forexForm.price > 0) {
      const newForex: ForexPair = {
        id: Date.now().toString(),
        symbol: forexForm.symbol,
        name: forexForm.name,
        price: forexForm.price,
        price_movement: {
          percentage: forexForm.change_percent,
          value: (forexForm.price * forexForm.change_percent) / 100,
          movement: forexForm.change_percent >= 0 ? 'Up' : 'Down'
        }
      };
      setCustomForex([...customForex, newForex]);
      setForexForm({ symbol: '', name: '', price: 0, change_percent: 0 });
      setIsForexModalOpen(false);
      addNotification('success', `Added ${forexForm.name} to forex markets`);
    } else {
      addNotification('error', 'Please fill in all required fields');
    }
  };

  const addCommodity = () => {
    if (commodityForm.symbol && commodityForm.name && commodityForm.price > 0) {
      const newCommodity: Commodity = {
        id: Date.now().toString(),
        symbol: commodityForm.symbol,
        name: commodityForm.name,
        price: commodityForm.price,
        currency: commodityForm.currency,
        price_movement: {
          percentage: commodityForm.change_percent,
          value: (commodityForm.price * commodityForm.change_percent) / 100,
          movement: commodityForm.change_percent >= 0 ? 'Up' : 'Down'
        },
        category: commodityForm.category
      };
      setCustomCommodities([...customCommodities, newCommodity]);
      setCommodityForm({ symbol: '', name: '', price: 0, currency: 'USD', change_percent: 0, category: 'metals' });
      setIsCommodityModalOpen(false);
      addNotification('success', `Added ${commodityForm.name} to commodities`);
    } else {
      addNotification('error', 'Please fill in all required fields');
    }
  };

  const updatePrice = (type: 'crypto' | 'forex' | 'commodity', id: string) => {
    const newPrice = prompt('Enter new price:');
    if (newPrice && !isNaN(Number(newPrice))) {
      const price = Number(newPrice);
      
      if (type === 'crypto') {
        setCustomCryptos(prev => prev.map(item => 
          item.id === id ? { ...item, price } : item
        ));
        const item = customCryptos.find(c => c.id === id);
        addNotification('success', `Updated ${item?.name} price to ${formatPrice(price)}`);
      } else if (type === 'forex') {
        setCustomForex(prev => prev.map(item => 
          item.id === id ? { ...item, price } : item
        ));
        const item = customForex.find(f => f.id === id);
        addNotification('success', `Updated ${item?.name} rate to ${price.toFixed(4)}`);
      } else if (type === 'commodity') {
        setCustomCommodities(prev => prev.map(item => 
          item.id === id ? { ...item, price } : item
        ));
        const item = customCommodities.find(c => c.id === id);
        addNotification('success', `Updated ${item?.name} price to ${formatPrice(price, item?.currency)}`);
      }
    }
  };

  const deleteItem = (type: 'crypto' | 'forex' | 'commodity', id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      if (type === 'crypto') {
        const item = customCryptos.find(c => c.id === id);
        setCustomCryptos(prev => prev.filter(item => item.id !== id));
        addNotification('warning', `Removed ${item?.name} from cryptocurrency markets`);
      } else if (type === 'forex') {
        const item = customForex.find(f => f.id === id);
        setCustomForex(prev => prev.filter(item => item.id !== id));
        addNotification('warning', `Removed ${item?.name} from forex markets`);
      } else if (type === 'commodity') {
        const item = customCommodities.find(c => c.id === id);
        setCustomCommodities(prev => prev.filter(item => item.id !== id));
        addNotification('warning', `Removed ${item?.name} from commodities`);
      }
    }
  };

  // Filter function for search
  const filterItems = (items: unknown[]) => {
    if (!searchTerm || !Array.isArray(items)) return items || [];
    return items.filter((item) => {
      if (!item || typeof item !== 'object') return false;
      const it = item as Record<string, unknown>;
      const searchLower = searchTerm.toLowerCase();
      const name = String(it.name ?? it.asset_name ?? it.company_name ?? '');
      const symbol = String(it.symbol ?? it['stock'] ?? it.asset_symbol ?? '');
      return (
        name.toLowerCase().includes(searchLower) ||
        symbol.toLowerCase().includes(searchLower)
      );
    });
  };

  if (error) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="text-center">
          <div className="text-red-400 mb-2">Error loading market data</div>
          <button 
            onClick={fetchMarketOverview}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary fallback={<div className="p-4 bg-red-100 border border-red-400 rounded">
      <h2 className="text-red-800">Market data temporarily unavailable</h2>
      <button onClick={() => window.location.reload()} className="mt-2 px-4 py-2 bg-red-600 text-white rounded">
        Reload
      </button>
    </div>}>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Market Overview</h2>
            {useEnhancedData && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                Enhanced Data
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {lastUpdate && (
              <span className="text-sm text-slate-400">
                Last updated: {lastUpdate.toLocaleTimeString()}
              </span>
            )}
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search markets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-10 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-lg transition-colors ${
                  notifications.length > 0 
                    ? 'bg-blue-500/20 text-blue-400' 
                    : 'bg-white/5 hover:bg-white/10 text-slate-400'
                }`}
              >
                {notifications.length > 0 ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 bg-slate-800 rounded-lg border border-white/10 shadow-xl z-50">
                  <div className="flex items-center justify-between p-4 border-b border-white/10">
                    <h3 className="font-semibold text-white">Notifications</h3>
                    <button
                      onClick={clearNotifications}
                      className="text-sm text-slate-400 hover:text-white"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-slate-400">No notifications</div>
                    ) : (
                      notifications.map(notification => (
                        <div key={notification.id} className="p-3 border-b border-white/5 last:border-b-0">
                          <div className={`text-sm ${
                            notification.type === 'success' ? 'text-green-400' :
                            notification.type === 'error' ? 'text-red-400' :
                            notification.type === 'warning' ? 'text-yellow-400' :
                            'text-blue-400'
                          }`}>
                            {notification.message}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {notification.timestamp.toLocaleTimeString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <button
              onClick={() => setShowAdminControls(!showAdminControls)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              title="Admin Controls"
            >
              <Settings className="w-4 h-4 text-slate-400" />
            </button>
            <button
              onClick={() => setUseEnhancedData(!useEnhancedData)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              title="Toggle Enhanced Data (TwelveData)"
            >
              <Settings className="w-4 h-4 text-slate-400" />
            </button>
            <button
              onClick={fetchMarketOverview}
              disabled={isLoading}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-slate-400 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Admin Controls */}
        {showAdminControls && (
          <div className="mb-6 p-4 bg-black/20 rounded-xl border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Admin Controls</h3>
            <div className="flex gap-3">
              <button
                onClick={() => setIsCryptoModalOpen(true)}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Crypto
              </button>
              <button
                onClick={() => setIsForexModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Forex
              </button>
              <button
                onClick={() => setIsCommodityModalOpen(true)}
                className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Commodity
              </button>
            </div>
          </div>
        )}

        {isLoading && !marketOverview ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading market data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* US Markets */}
            <div className="bg-black/20 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-green-400" />
                <h3 className="font-semibold text-white">US Markets</h3>
              </div>
              <div className="space-y-3">
                {filterItems(marketOverview?.us_markets || [
                  { stock: '.DJI:INDEXDJX', name: 'Dow Jones', price: 46247.29, price_movement: { percentage: 0.65, value: 299.97, movement: 'Up' }},
                  { stock: '.INX:INDEXSP', name: 'S&P 500', price: 6643.7, price_movement: { percentage: 0.59, value: 38.98, movement: 'Up' }},
                  { stock: '.IXIC:INDEXNASDAQ', name: 'Nasdaq', price: 22484.07, price_movement: { percentage: 0.44, value: 99.37, movement: 'Up' }}
                ]).slice(0, 4).map((market, index) => {
                  if (!market || !market.price_movement) return null;
                  const ChangeIcon = getChangeIcon(market.price_movement.movement || 'Up');
                  return (
                    <div key={market.stock || index} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-white">{market.name || 'Unknown'}</div>
                        <div className="text-xl font-bold text-white">{formatPrice(market.price || 0, 'USD')}</div>
                      </div>
                      <div className={`flex items-center gap-1 ${getChangeColor(market.price_movement.movement || 'Up')}`}>
                        <ChangeIcon className="w-4 h-4" />
                        <span className="font-medium">
                          {formatChange(market.price_movement.percentage || 0, true)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cryptocurrencies */}
            <div className="bg-black/20 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Bitcoin className="w-5 h-5 text-orange-400" />
                  <h3 className="font-semibold text-white">Cryptocurrencies</h3>
                </div>
                {showAdminControls && (
                  <button
                    onClick={() => setIsCryptoModalOpen(true)}
                    className="p-1 text-orange-400 hover:bg-orange-500/20 rounded transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {filterItems(marketOverview?.crypto || customCryptos).slice(0, 4).map((crypto, index) => {
                  if (!crypto || !crypto.price_movement) return null;
                  const ChangeIcon = getChangeIcon(crypto.price_movement.movement || 'Up');
                  return (
                    <div key={crypto.id || crypto.symbol || index} className="flex items-center justify-between group">
                      <div>
                        <div className="font-medium text-white">{crypto.name || crypto.asset_name || 'Unknown'}</div>
                        <button
                          onClick={() => showAdminControls && crypto.id && updatePrice('crypto', crypto.id)}
                          className="text-xl font-bold text-white hover:text-orange-400 transition-colors"
                        >
                          {formatPrice(crypto.price || 0)}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-1 ${getChangeColor(crypto.price_movement.movement || 'Up')}`}>
                          <ChangeIcon className="w-4 h-4" />
                          <span className="font-medium">
                            {formatChange(crypto.price_movement.percentage || 0, true)}
                          </span>
                        </div>
                        {showAdminControls && crypto.id && (
                          <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                            <button
                              onClick={() => updatePrice('crypto', crypto.id)}
                              className="p-1 text-blue-400 hover:bg-blue-500/20 rounded"
                              title="Update Price"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteItem('crypto', crypto.id)}
                              className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Forex Markets */}
            <div className="bg-black/20 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-blue-400" />
                  <h3 className="font-semibold text-white">Forex Markets</h3>
                </div>
                {showAdminControls && (
                  <button
                    onClick={() => setIsForexModalOpen(true)}
                    className="p-1 text-blue-400 hover:bg-blue-500/20 rounded transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {filterItems(marketOverview?.currencies || customForex).slice(0, 4).map((forex, index) => {
                  if (!forex || !forex.price_movement) return null;
                  const ChangeIcon = getChangeIcon(forex.price_movement.movement || 'Up');
                  return (
                    <div key={forex.id || forex.symbol || index} className="flex items-center justify-between group">
                      <div>
                        <div className="font-medium text-white">{forex.name || forex.pair_name || 'Unknown'}</div>
                        <button
                          onClick={() => showAdminControls && forex.id && updatePrice('forex', forex.id)}
                          className="text-xl font-bold text-white hover:text-blue-400 transition-colors"
                        >
                          {(forex.price || 0).toFixed(4)}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-1 ${getChangeColor(forex.price_movement.movement || 'Up')}`}>
                          <ChangeIcon className="w-4 h-4" />
                          <span className="font-medium">
                            {formatChange(forex.price_movement.percentage || 0, true)}
                          </span>
                        </div>
                        {showAdminControls && forex.id && (
                          <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                            <button
                              onClick={() => updatePrice('forex', forex.id)}
                              className="p-1 text-blue-400 hover:bg-blue-500/20 rounded"
                              title="Update Rate"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteItem('forex', forex.id)}
                              className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Commodities */}
            <div className="bg-black/20 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Fuel className="w-5 h-5 text-yellow-400" />
                  <h3 className="font-semibold text-white">Commodities</h3>
                </div>
                {showAdminControls && (
                  <button
                    onClick={() => setIsCommodityModalOpen(true)}
                    className="p-1 text-yellow-400 hover:bg-yellow-500/20 rounded transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {filterItems(marketOverview?.commodities || customCommodities).slice(0, 4).map((commodity, index) => {
                  if (!commodity || !commodity.price_movement) return null;
                  const ChangeIcon = getChangeIcon(commodity.price_movement.movement || 'Up');
                  return (
                    <div key={commodity.id || commodity.symbol || index} className="flex items-center justify-between group">
                      <div>
                        <div className="font-medium text-white">{commodity.name || commodity.commodity_name || 'Unknown'}</div>
                        <button
                          onClick={() => showAdminControls && commodity.id && updatePrice('commodity', commodity.id)}
                          className="text-xl font-bold text-white hover:text-yellow-400 transition-colors"
                        >
                          {formatPrice(commodity.price || 0, commodity.currency || 'USD')}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-1 ${getChangeColor(commodity.price_movement.movement || 'Up')}`}>
                          <ChangeIcon className="w-4 h-4" />
                          <span className="font-medium">
                            {formatChange(commodity.price_movement.percentage || 0, true)}
                          </span>
                        </div>
                        {showAdminControls && commodity.id && (
                          <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                            <button
                              onClick={() => updatePrice('commodity', commodity.id)}
                              className="p-1 text-blue-400 hover:bg-blue-500/20 rounded"
                              title="Update Price"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteItem('commodity', commodity.id)}
                              className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Crypto Modal */}
      {isCryptoModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">Add Cryptocurrency</h3>
              <button onClick={() => setIsCryptoModalOpen(false)}>
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Symbol *</label>
                <input
                  type="text"
                  value={cryptoForm.symbol}
                  onChange={(e) => setCryptoForm({...cryptoForm, symbol: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="BTC-USD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={cryptoForm.name}
                  onChange={(e) => setCryptoForm({...cryptoForm, name: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Bitcoin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={cryptoForm.price}
                  onChange={(e) => setCryptoForm({...cryptoForm, price: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="50000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Change %</label>
                <input
                  type="number"
                  step="0.01"
                  value={cryptoForm.change_percent}
                  onChange={(e) => setCryptoForm({...cryptoForm, change_percent: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="2.5"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setIsCryptoModalOpen(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addCrypto}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Forex Modal */}
      {isForexModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">Add Forex Pair</h3>
              <button onClick={() => setIsForexModalOpen(false)}>
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Symbol *</label>
                <input
                  type="text"
                  value={forexForm.symbol}
                  onChange={(e) => setForexForm({...forexForm, symbol: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="EUR-USD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={forexForm.name}
                  onChange={(e) => setForexForm({...forexForm, name: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="EUR / USD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rate *</label>
                <input
                  type="number"
                  step="0.0001"
                  value={forexForm.price}
                  onChange={(e) => setForexForm({...forexForm, price: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="1.1234"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Change %</label>
                <input
                  type="number"
                  step="0.01"
                  value={forexForm.change_percent}
                  onChange={(e) => setForexForm({...forexForm, change_percent: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.5"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setIsForexModalOpen(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addForex}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Commodity Modal */}
      {isCommodityModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">Add Commodity</h3>
              <button onClick={() => setIsCommodityModalOpen(false)}>
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Symbol *</label>
                <input
                  type="text"
                  value={commodityForm.symbol}
                  onChange={(e) => setCommodityForm({...commodityForm, symbol: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="GC"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Name *</label>
                <input
                  type="text"
                  value={commodityForm.name}
                  onChange={(e) => setCommodityForm({...commodityForm, name: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Gold"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={commodityForm.price}
                  onChange={(e) => setCommodityForm({...commodityForm, price: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="2000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Currency</label>
                <select
                  value={commodityForm.currency}
                  onChange={(e) => setCommodityForm({...commodityForm, currency: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                <select
                  value={commodityForm.category}
                  onChange={(e) => setCommodityForm({...commodityForm, category: e.target.value})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="metals">Metals</option>
                  <option value="energy">Energy</option>
                  <option value="agriculture">Agriculture</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Change %</label>
                <input
                  type="number"
                  step="0.01"
                  value={commodityForm.change_percent}
                  onChange={(e) => setCommodityForm({...commodityForm, change_percent: Number(e.target.value)})}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="1.5"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setIsCommodityModalOpen(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addCommodity}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Market News */}
        {marketOverview?.news && (
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h3 className="text-lg font-bold text-white mb-4">Market News</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {marketOverview.news.slice(0, 4).map((news, index) => (
                <a
                  key={index}
                  href={news.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-black/20 rounded-xl p-4 hover:bg-black/30 transition-colors"
                >
                  <div className="flex gap-3">
                    {news.thumbnail && (
                      <img
                        src={news.thumbnail}
                        alt=""
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-medium text-white mb-2 line-clamp-2">{news.title}</h4>
                      <p className="text-sm text-slate-400 mb-2 line-clamp-2">{news.snippet}</p>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{news.source}</span>
                        <span>{news.date}</span>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
