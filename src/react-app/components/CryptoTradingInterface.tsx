import { useState } from 'react';
import { Bitcoin, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  image?: string;
}

const cryptoAssets: CryptoCurrency[] = [
  { 
    id: '1', symbol: 'BTC', name: 'Bitcoin', 
    price: 43250.00, change: 1250.00, changePercent: 2.98, 
    volume: '$28.5B', marketCap: '$845B' 
  },
  { 
    id: '2', symbol: 'ETH', name: 'Ethereum', 
    price: 2650.30, change: -85.20, changePercent: -3.11, 
    volume: '$15.2B', marketCap: '$318B' 
  },
  { 
    id: '3', symbol: 'BNB', name: 'Binance Coin', 
    price: 315.67, change: 12.30, changePercent: 4.05, 
    volume: '$2.1B', marketCap: '$51.2B' 
  },
  { 
    id: '4', symbol: 'SOL', name: 'Solana', 
    price: 98.34, change: 5.67, changePercent: 6.12, 
    volume: '$1.8B', marketCap: '$42.1B' 
  },
  { 
    id: '5', symbol: 'ADA', name: 'Cardano', 
    price: 0.52, change: -0.02, changePercent: -3.85, 
    volume: '$892M', marketCap: '$18.2B' 
  },
  { 
    id: '6', symbol: 'DOT', name: 'Polkadot', 
    price: 7.23, change: 0.31, changePercent: 4.48, 
    volume: '$654M', marketCap: '$9.8B' 
  }
];

export default function CryptoTradingInterface() {
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoCurrency | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');

  const handleTrade = (crypto: CryptoCurrency, type: 'buy' | 'sell') => {
    setSelectedCrypto(crypto);
    setTradeType(type);
    setIsTradeModalOpen(true);
  };

  const handleSubmitTrade = async () => {
    if (!selectedCrypto || !amount) return;

    const tradeData = {
      asset_symbol: selectedCrypto.symbol,
      asset_type: 'crypto',
      trade_type: tradeType,
      order_type: orderType,
      quantity: parseFloat(amount) / selectedCrypto.price,
      price: orderType === 'limit' ? parseFloat(limitPrice) : selectedCrypto.price,
      total_amount: parseFloat(amount)
    };

    console.log('Crypto trade submitted:', tradeData);
    
    // Reset form
    setIsTradeModalOpen(false);
    setAmount('');
    setLimitPrice('');
    setSelectedCrypto(null);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: price < 1 ? 6 : 2,
      maximumFractionDigits: price < 1 ? 6 : 2
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {/* Crypto Market Overview */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Bitcoin className="w-6 h-6 text-orange-400" />
          <h2 className="text-xl font-bold text-white">Crypto Trading</h2>
        </div>

        {/* Market Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">$2.1T</div>
            <div className="text-xs text-slate-400">Total Market Cap</div>
            <div className="text-sm text-green-400">+3.2%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">$89.5B</div>
            <div className="text-xs text-slate-400">24h Volume</div>
            <div className="text-sm text-red-400">-1.5%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">52.3%</div>
            <div className="text-xs text-slate-400">BTC Dominance</div>
            <div className="text-sm text-slate-400">-0.7%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">Fear</div>
            <div className="text-xs text-slate-400">Market Sentiment</div>
            <div className="text-sm text-red-400">Index: 32</div>
          </div>
        </div>

        {/* Crypto List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cryptoAssets.map((crypto) => (
            <div key={crypto.id} className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                    <Bitcoin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{crypto.symbol}</h3>
                    <p className="text-sm text-slate-400">{crypto.name}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="text-xl font-bold text-white mb-1">
                  {formatPrice(crypto.price)}
                </div>
                <div className={`flex items-center gap-1 text-sm ${crypto.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {crypto.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {crypto.change >= 0 ? '+' : ''}{crypto.changePercent.toFixed(2)}%
                </div>
              </div>

              <div className="space-y-1 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Volume:</span>
                  <span className="text-slate-400">{crypto.volume}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Market Cap:</span>
                  <span className="text-slate-400">{crypto.marketCap}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleTrade(crypto, 'buy')}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all"
                >
                  <ArrowUpRight className="w-3 h-3" />
                  Buy
                </button>
                <button
                  onClick={() => handleTrade(crypto, 'sell')}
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

      {/* Account Balance */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Wallet className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">Crypto Portfolio</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">$50,000.00</div>
            <div className="text-sm text-slate-400">Available Balance</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">$15,750.00</div>
            <div className="text-sm text-slate-400">Crypto Holdings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">+$1,250.00</div>
            <div className="text-sm text-slate-400">Today's P&L</div>
          </div>
        </div>
      </div>

      {/* Trading Modal */}
      {isTradeModalOpen && selectedCrypto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                <Bitcoin className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedCrypto.symbol}
                </h3>
                <p className="text-sm text-slate-400">{selectedCrypto.name}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Current Price</span>
                  <span className="text-white font-bold">
                    {formatPrice(selectedCrypto.price)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">24h Change</span>
                  <span className={`font-medium ${selectedCrypto.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {selectedCrypto.change >= 0 ? '+' : ''}{selectedCrypto.changePercent.toFixed(2)}%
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
                  Amount (USD)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                  placeholder="Enter amount in USD"
                  min="1"
                />
              </div>

              {orderType === 'limit' && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Limit Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                    placeholder="Enter limit price"
                  />
                </div>
              )}

              {amount && (orderType === 'market' || limitPrice) && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300">Estimated Quantity</span>
                    <span className="text-white font-bold">
                      {(parseFloat(amount) / (orderType === 'limit' ? parseFloat(limitPrice) : selectedCrypto.price)).toFixed(8)} {selectedCrypto.symbol}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Total</span>
                    <span className="text-white font-bold">
                      ${parseFloat(amount).toLocaleString()}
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
                  disabled={!amount || (orderType === 'limit' && !limitPrice)}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                    tradeType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedCrypto.symbol}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
