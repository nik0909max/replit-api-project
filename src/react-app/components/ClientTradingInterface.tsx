import { useState } from 'react';
import { TrendingUp, TrendingDown, Wallet, DollarSign, Bitcoin, Globe } from 'lucide-react';

interface Asset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  type: 'stock' | 'crypto' | 'forex' | 'commodity';
}

const mockAssets: Asset[] = [
  { id: '1', symbol: 'AAPL', name: 'Apple Inc.', price: 175.50, change: 2.30, changePercent: 1.33, type: 'stock' },
  { id: '2', symbol: 'TSLA', name: 'Tesla Inc.', price: 248.90, change: -5.20, changePercent: -2.05, type: 'stock' },
  { id: '3', symbol: 'BTC', name: 'Bitcoin', price: 43250.00, change: 1250.00, changePercent: 2.98, type: 'crypto' },
  { id: '4', symbol: 'ETH', name: 'Ethereum', price: 2450.30, change: -45.20, changePercent: -1.81, type: 'crypto' },
  { id: '5', symbol: 'EUR/USD', name: 'Euro to USD', price: 1.0875, change: 0.0025, changePercent: 0.23, type: 'forex' },
  { id: '6', symbol: 'GBP/USD', name: 'Pound to USD', price: 1.2650, change: -0.0080, changePercent: -0.63, type: 'forex' },
  { id: '7', symbol: 'GOLD', name: 'Gold', price: 2045.50, change: 12.30, changePercent: 0.60, type: 'commodity' },
  { id: '8', symbol: 'OIL', name: 'Crude Oil', price: 78.45, change: -1.20, changePercent: -1.51, type: 'commodity' }
];

export default function ClientTradingInterface() {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'stock' | 'crypto' | 'forex' | 'commodity'>('all');

  const filteredAssets = activeTab === 'all' ? mockAssets : mockAssets.filter(asset => asset.type === activeTab);

  const getAssetIcon = (type: Asset['type']) => {
    switch (type) {
      case 'stock': return <TrendingUp className="w-4 h-4" />;
      case 'crypto': return <Bitcoin className="w-4 h-4" />;
      case 'forex': return <Globe className="w-4 h-4" />;
      case 'commodity': return <Wallet className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const handleTrade = () => {
    if (!selectedAsset || !amount) return;
    
    // Mock trade execution
    alert(`${tradeType.toUpperCase()} order placed for $${amount} of ${selectedAsset.symbol}`);
    setSelectedAsset(null);
    setAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Asset Filters */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Available Assets</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {([
            { key: 'all', label: 'All Assets' },
            { key: 'stock', label: 'Stocks' },
            { key: 'crypto', label: 'Crypto' },
            { key: 'forex', label: 'Forex' },
            { key: 'commodity', label: 'Commodities' }
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Asset List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAssets.map(asset => (
            <div
              key={asset.id}
              onClick={() => setSelectedAsset(asset)}
              className={`p-4 rounded-xl border cursor-pointer transition-all hover:scale-105 ${
                selectedAsset?.id === asset.id
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-white/10 bg-slate-800/50 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="text-blue-400">
                  {getAssetIcon(asset.type)}
                </div>
                <div>
                  <div className="font-semibold text-white">{asset.symbol}</div>
                  <div className="text-xs text-slate-400 capitalize">{asset.type}</div>
                </div>
              </div>
              <div className="text-sm text-slate-300 mb-2">{asset.name}</div>
              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-white">
                  ${asset.price.toLocaleString()}
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  asset.change >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {asset.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {asset.changePercent >= 0 ? '+' : ''}{asset.changePercent}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trading Panel */}
      {selectedAsset && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-4">
            Trade {selectedAsset.symbol}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trade Type Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Trade Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTradeType('buy')}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                    tradeType === 'buy'
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Buy
                </button>
                <button
                  onClick={() => setTradeType('sell')}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                    tradeType === 'sell'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Sell
                </button>
              </div>
            </div>

            {/* Amount Input */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Amount (USD)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount..."
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Trade Summary */}
          <div className="mt-6 p-4 bg-slate-800/50 rounded-xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-400">Asset Price:</span>
              <span className="text-white font-medium">${selectedAsset.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-400">Trade Amount:</span>
              <span className="text-white font-medium">${amount || '0'}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-400">Estimated Quantity:</span>
              <span className="text-white font-medium">
                {amount && selectedAsset.price ? 
                  (parseFloat(amount) / selectedAsset.price).toFixed(6) : '0'
                }
              </span>
            </div>
            
            <button
              onClick={handleTrade}
              disabled={!amount || parseFloat(amount) <= 0}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all ${
                amount && parseFloat(amount) > 0
                  ? tradeType === 'buy'
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed'
              }`}
            >
              {tradeType === 'buy' ? 'Place Buy Order' : 'Place Sell Order'}
            </button>
          </div>
        </div>
      )}

      {/* Portfolio Balance */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-4">Account Balance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">$10,000.00</div>
            <div className="text-sm text-slate-400">Available Cash</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">$5,250.00</div>
            <div className="text-sm text-slate-400">Total Holdings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">+$250.00</div>
            <div className="text-sm text-slate-400">Today's P&L</div>
          </div>
        </div>
        
        <button 
          onClick={() => window.location.href = '/investor-portal'}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-all"
        >
          Add Funds to Account
        </button>
      </div>
    </div>
  );
}
