import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Globe, ArrowUpRight, ArrowDownRight, BarChart3 } from 'lucide-react';

interface ForexPair {
  id: string;
  pair: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  spread: number;
  volume: string;
}

const forexPairs: ForexPair[] = [
  { 
    id: '1', pair: 'EUR/USD', name: 'Euro / US Dollar', 
    price: 1.0875, change: 0.0025, changePercent: 0.23, 
    spread: 1.2, volume: '$1.2T' 
  },
  { 
    id: '2', pair: 'GBP/USD', name: 'British Pound / US Dollar', 
    price: 1.2642, change: -0.0080, changePercent: -0.63, 
    spread: 1.5, volume: '$850B' 
  },
  { 
    id: '3', pair: 'USD/JPY', name: 'US Dollar / Japanese Yen', 
    price: 149.85, change: 0.52, changePercent: 0.35, 
    spread: 1.1, volume: '$900B' 
  },
  { 
    id: '4', pair: 'USD/CHF', name: 'US Dollar / Swiss Franc', 
    price: 0.9123, change: 0.0019, changePercent: 0.21, 
    spread: 1.3, volume: '$420B' 
  },
  { 
    id: '5', pair: 'AUD/USD', name: 'Australian Dollar / US Dollar', 
    price: 0.6542, change: -0.0010, changePercent: -0.15, 
    spread: 1.4, volume: '$380B' 
  },
  { 
    id: '6', pair: 'USD/CAD', name: 'US Dollar / Canadian Dollar', 
    price: 1.3785, change: 0.0012, changePercent: 0.09, 
    spread: 1.2, volume: '$320B' 
  }
];

export default function ForexTradingInterface() {
  const [selectedPair, setSelectedPair] = useState<ForexPair | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [lotSize, setLotSize] = useState('');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');
  const [leverage, setLeverage] = useState('1:100');

  const handleTrade = (pair: ForexPair, type: 'buy' | 'sell') => {
    setSelectedPair(pair);
    setTradeType(type);
    setIsTradeModalOpen(true);
  };

  const handleSubmitTrade = async () => {
    if (!selectedPair || !lotSize) return;

    const leverageRatio = parseInt(leverage.split(':')[1]);
    const tradeData = {
      asset_symbol: selectedPair.pair,
      asset_type: 'forex',
      trade_type: tradeType,
      order_type: orderType,
      quantity: parseFloat(lotSize),
      price: orderType === 'limit' ? parseFloat(limitPrice) : selectedPair.price,
      leverage: leverageRatio,
      total_amount: parseFloat(lotSize) * 100000 * selectedPair.price / leverageRatio // Standard lot calculation
    };

    console.log('Forex trade submitted:', tradeData);
    
    // Reset form
    setIsTradeModalOpen(false);
    setLotSize('');
    setLimitPrice('');
    setSelectedPair(null);
  };

  const formatPrice = (price: number, precision: number = 5) => {
    return price.toFixed(precision);
  };

  const calculateMargin = (lotSize: number, price: number, leverageRatio: number) => {
    return (lotSize * 100000 * price / leverageRatio).toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Forex Market Overview */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Globe className="w-6 h-6 text-green-400" />
          <h2 className="text-xl font-bold text-white">Forex Trading</h2>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-slate-400">Live Rates</span>
          </div>
        </div>

        {/* Market Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">$7.5T</div>
            <div className="text-xs text-slate-400">Daily Volume</div>
            <div className="text-sm text-green-400">+0.8%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">103.45</div>
            <div className="text-xs text-slate-400">USD Index</div>
            <div className="text-sm text-green-400">+0.15%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">Medium</div>
            <div className="text-xs text-slate-400">Volatility</div>
            <div className="text-sm text-yellow-400">Active</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">London</div>
            <div className="text-xs text-slate-400">Active Session</div>
            <div className="text-sm text-green-400">Open</div>
          </div>
        </div>

        {/* Forex Pairs List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {forexPairs.map((pair) => (
            <div key={pair.id} className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{pair.pair}</h3>
                    <p className="text-xs text-slate-400">{pair.name}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="text-xl font-bold text-white mb-1 font-mono">
                  {formatPrice(pair.price)}
                </div>
                <div className={`flex items-center gap-1 text-sm ${pair.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {pair.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {pair.change >= 0 ? '+' : ''}{pair.changePercent.toFixed(2)}%
                </div>
              </div>

              <div className="space-y-1 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Spread:</span>
                  <span className="text-slate-400">{pair.spread} pips</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Volume:</span>
                  <span className="text-slate-400">{pair.volume}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleTrade(pair, 'buy')}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all"
                >
                  <ArrowUpRight className="w-3 h-3" />
                  Buy
                </button>
                <button
                  onClick={() => handleTrade(pair, 'sell')}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all"
                >
                  <ArrowDownRight className="w-3 h-3" />
                  Sell
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trading Sessions */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">Trading Sessions</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Sydney</span>
              <span className="text-slate-400 text-sm">Closed</span>
            </div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Tokyo</span>
              <span className="text-slate-400 text-sm">Closed</span>
            </div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">London</span>
              <span className="text-green-400 text-sm">Open</span>
            </div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">New York</span>
              <span className="text-green-400 text-sm">Open</span>
            </div>
          </div>
        </div>
      </div>

      {/* Trading Modal */}
      {isTradeModalOpen && selectedPair && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedPair.pair}
                </h3>
                <p className="text-sm text-slate-400">{selectedPair.name}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Current Rate</span>
                  <span className="text-white font-bold font-mono">
                    {formatPrice(selectedPair.price)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Spread</span>
                  <span className="text-slate-400">{selectedPair.spread} pips</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Change</span>
                  <span className={`font-medium ${selectedPair.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {selectedPair.change >= 0 ? '+' : ''}{selectedPair.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Order Type
                </label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as 'market' | 'limit')}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                >
                  <option value="market">Market Order</option>
                  <option value="limit">Limit Order</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Lot Size
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                  placeholder="Enter lot size (1 lot = 100,000 units)"
                  min="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Leverage
                </label>
                <select
                  value={leverage}
                  onChange={(e) => setLeverage(e.target.value)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                >
                  <option value="1:50">1:50</option>
                  <option value="1:100">1:100</option>
                  <option value="1:200">1:200</option>
                  <option value="1:500">1:500</option>
                </select>
              </div>

              {orderType === 'limit' && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Limit Price
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                    placeholder="Enter limit price"
                  />
                </div>
              )}

              {lotSize && (orderType === 'market' || limitPrice) && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300">Required Margin</span>
                    <span className="text-white font-bold">
                      ${calculateMargin(
                        parseFloat(lotSize), 
                        orderType === 'limit' ? parseFloat(limitPrice) : selectedPair.price,
                        parseInt(leverage.split(':')[1])
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Contract Size</span>
                    <span className="text-white font-bold">
                      {(parseFloat(lotSize) * 100000).toLocaleString()} units
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsTradeModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitTrade}
                  disabled={!lotSize || (orderType === 'limit' && !limitPrice)}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                    tradeType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedPair.pair}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
