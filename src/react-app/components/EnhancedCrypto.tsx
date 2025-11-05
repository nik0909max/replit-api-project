import { useState, useEffect } from 'react';
import { Bitcoin, TrendingUp, TrendingDown, Search, Star, RefreshCw } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';

interface CryptoRow {
  stock: string;
  name: string;
  price: number;
  price_movement: { percentage: number; value: number; movement: 'Up' | 'Down' };
}

export default function EnhancedCrypto() {
  const { fetchCryptoData } = useMarketData();
  const [cryptoData, setCryptoData] = useState<CryptoRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [watchlist, setWatchlist] = useState<string[]>(['BTC-USD', 'ETH-USD', 'SOL-USD']);

  useEffect(() => {
    const loadCryptoData = async () => {
      setIsLoading(true);
      const data = await fetchCryptoData();
      if (data) {
        setCryptoData(data);
      } else {
        // Fallback data
        setCryptoData([
          {
            stock: 'BTC-USD',
            name: 'Bitcoin',
            price: 112227.8,
            price_movement: { percentage: 0.098, value: 109.9212, movement: 'Up' }
          },
          {
            stock: 'ETH-USD',
            name: 'Ethereum',
            price: 4130.5428,
            price_movement: { percentage: -0.2611, value: -10.8136, movement: 'Down' }
          },
          {
            stock: 'SOL-USD',
            name: 'Solana',
            price: 209.0353,
            price_movement: { percentage: -0.8088, value: -1.7044, movement: 'Down' }
          },
          {
            stock: 'XRP-USD',
            name: 'XRP',
            price: 2.8832,
            price_movement: { percentage: 0.5791, value: 0.0166, movement: 'Up' }
          },
          {
            stock: 'DOGE-USD',
            name: 'Dogecoin',
            price: 0.232717,
            price_movement: { percentage: -1.8606, value: -0.004412, movement: 'Down' }
          }
        ]);
      }
      setIsLoading(false);
    };

    loadCryptoData();
    const interval = setInterval(loadCryptoData, 30000);
    return () => clearInterval(interval);
  }, [fetchCryptoData]);

  const filteredCrypto = cryptoData.filter(crypto =>
    crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crypto.stock.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: price < 1 ? 6 : 2,
      maximumFractionDigits: price < 1 ? 6 : 2
    }).format(price);
  };

  const getMarketCap = (price: number) => {
    // Mock market cap calculation for demo
    const mockSupply = Math.random() * 1000000000;
    const marketCap = price * mockSupply;
    
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(2)}T`;
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Bitcoin className="w-6 h-6 text-orange-400" />
            <h2 className="text-xl font-bold text-white">Cryptocurrency Markets</h2>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search cryptocurrencies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Market Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Total Market Cap</div>
            <div className="text-xl font-bold text-white">$2.8T</div>
            <div className="text-sm text-green-400">+2.4%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">24h Volume</div>
            <div className="text-xl font-bold text-white">$94.2B</div>
            <div className="text-sm text-red-400">-5.1%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">BTC Dominance</div>
            <div className="text-xl font-bold text-white">54.8%</div>
            <div className="text-sm text-green-400">+0.2%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Fear & Greed</div>
            <div className="text-xl font-bold text-yellow-400">Neutral</div>
            <div className="text-sm text-slate-400">Index: 48</div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading cryptocurrency data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Asset</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Price</th>
                  <th className="text-right py-3 text-slate-400 font-medium">24h Change</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Market Cap</th>
                  <th className="text-center py-3 text-slate-400 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrypto.map((crypto, index) => {
                  const isInWatchlist = watchlist.includes(crypto.stock);
                  const ChangeIcon = crypto.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                  const changeColor = crypto.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                  
                  return (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {crypto.name.substring(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="font-semibold text-white">{crypto.name}</div>
                            <div className="text-sm text-slate-400">{crypto.stock}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-right font-semibold text-white">
                        {formatPrice(crypto.price)}
                      </td>
                      <td className="py-4 text-right">
                        <div className={`flex items-center justify-end gap-1 ${changeColor}`}>
                          <ChangeIcon className="w-3 h-3" />
                          <span>
                            {crypto.price_movement.percentage >= 0 ? '+' : ''}
                            {crypto.price_movement.percentage.toFixed(2)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {getMarketCap(crypto.price)}
                      </td>
                      <td className="py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => toggleWatchlist(crypto.stock)}
                            className={`p-1 rounded transition-colors ${
                              isInWatchlist 
                                ? 'text-yellow-400 hover:bg-yellow-500/20' 
                                : 'text-slate-400 hover:bg-white/10'
                            }`}
                          >
                            <Star className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`} />
                          </button>
                          <button className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white text-sm rounded-lg transition-colors">
                            Trade
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Watchlist */}
      {watchlist.length > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">My Watchlist</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {watchlist.map(symbol => {
              const crypto = cryptoData.find(c => c.stock === symbol);
              if (!crypto) return null;
              
              const ChangeIcon = crypto.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
              const changeColor = crypto.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
              
              return (
                <div key={symbol} className="bg-black/20 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-white">{crypto.name}</div>
                    <button
                      onClick={() => toggleWatchlist(symbol)}
                      className="text-yellow-400 hover:bg-yellow-500/20 p-1 rounded"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                  <div className="text-xl font-bold text-white mb-1">
                    {formatPrice(crypto.price)}
                  </div>
                  <div className={`flex items-center gap-1 ${changeColor}`}>
                    <ChangeIcon className="w-3 h-3" />
                    <span className="text-sm">
                      {crypto.price_movement.percentage >= 0 ? '+' : ''}
                      {crypto.price_movement.percentage.toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
