import { useState, useEffect } from 'react';
import { Filter, Search, TrendingUp, TrendingDown, Star } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';

interface ScreenerCriteria {
  marketCap: string;
  sector: string;
  peRatio: { min: number; max: number };
  priceChange: { min: number; max: number };
  volume: string;
  dividendYield: { min: number; max: number };
}

interface ScreenedStock {
  symbol: string;
  name: string;
  price: number;
  price_movement: { percentage: number; movement: 'Up' | 'Down' };
  market_cap: string;
  pe_ratio: string;
  dividend_yield: string;
  volume: number;
  sector: string;
}

interface PresetScreen {
  id: string;
  name: string;
  description: string;
  criteria: Partial<ScreenerCriteria>;
}

export default function StockScreener() {
  const { searchStocks } = useMarketData();
  const [searchTerm, setSearchTerm] = useState('');
  const [screenedStocks, setScreenedStocks] = useState<ScreenedStock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [criteria, setCriteria] = useState<ScreenerCriteria>({
    marketCap: 'all',
    sector: 'all',
    peRatio: { min: 0, max: 100 },
    priceChange: { min: -100, max: 100 },
    volume: 'all',
    dividendYield: { min: 0, max: 20 }
  });

  const [presetScreens] = useState<PresetScreen[]>([
    {
      id: 'growth',
      name: 'Growth Stocks',
      description: 'High growth potential stocks',
      criteria: { marketCap: 'large', sector: 'technology', peRatio: { min: 15, max: 50 } }
    },
    {
      id: 'value',
      name: 'Value Stocks',
      description: 'Undervalued stocks with potential',
      criteria: { marketCap: 'all', peRatio: { min: 0, max: 15 }, dividendYield: { min: 2, max: 20 } }
    },
    {
      id: 'dividend',
      name: 'Dividend Stocks',
      description: 'High dividend yield stocks',
      criteria: { dividendYield: { min: 3, max: 20 }, marketCap: 'large' }
    },
    {
      id: 'momentum',
      name: 'Momentum Stocks',
      description: 'Stocks with strong recent performance',
      criteria: { priceChange: { min: 10, max: 100 }, volume: 'high' }
    }
  ]);

  useEffect(() => {
    // Load initial stock data
    const loadInitialData = async () => {
      setIsLoading(true);
      // Mock data for demonstration
      setScreenedStocks([
        {
          symbol: 'AAPL',
          name: 'Apple Inc',
          price: 255.46,
          price_movement: { percentage: -0.55, movement: 'Down' },
          market_cap: '$3.8T',
          pe_ratio: '26.5',
          dividend_yield: '0.34%',
          volume: 45678900,
          sector: 'Technology'
        },
        {
          symbol: 'GOOGL',
          name: 'Alphabet Inc Class A',
          price: 246.54,
          price_movement: { percentage: 0.30, movement: 'Up' },
          market_cap: '$2.99T',
          pe_ratio: '26.66',
          dividend_yield: '0.34%',
          volume: 1234567,
          sector: 'Technology'
        },
        {
          symbol: 'MSFT',
          name: 'Microsoft Corp',
          price: 511.46,
          price_movement: { percentage: 0.87, movement: 'Up' },
          market_cap: '$3.7T',
          pe_ratio: '34.2',
          dividend_yield: '0.68%',
          volume: 23456789,
          sector: 'Technology'
        },
        {
          symbol: 'TSLA',
          name: 'Tesla Inc',
          price: 440.40,
          price_movement: { percentage: 4.02, movement: 'Up' },
          market_cap: '$1.4T',
          pe_ratio: '88.1',
          dividend_yield: '0.00%',
          volume: 15678900,
          sector: 'Consumer Discretionary'
        },
        {
          symbol: 'NVDA',
          name: 'NVIDIA Corp',
          price: 178.19,
          price_movement: { percentage: 0.28, movement: 'Up' },
          market_cap: '$4.3T',
          pe_ratio: '65.8',
          dividend_yield: '0.03%',
          volume: 45123456,
          sector: 'Technology'
        }
      ]);
      setIsLoading(false);
    };

    loadInitialData();
  }, []);

  const applyPresetScreen = (preset: PresetScreen) => {
    setCriteria(prevCriteria => ({
      ...prevCriteria,
      ...preset.criteria
    }));
  };

  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      setIsLoading(true);
      const results = await searchStocks(searchTerm);
      setScreenedStocks(results);
      setIsLoading(false);
    }
  };

  const filteredStocks = screenedStocks.filter(stock => {
    // Apply screening criteria
    const peRatio = parseFloat(stock.pe_ratio) || 0;
    const priceChange = stock.price_movement.percentage || 0;
    const dividendYield = parseFloat(stock.dividend_yield) || 0;

    return (
      (criteria.sector === 'all' || stock.sector === criteria.sector) &&
      peRatio >= criteria.peRatio.min && peRatio <= criteria.peRatio.max &&
      priceChange >= criteria.priceChange.min && priceChange <= criteria.priceChange.max &&
      dividendYield >= criteria.dividendYield.min && dividendYield <= criteria.dividendYield.max
    );
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Filter className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Stock Screener</h2>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search stocks by symbol or company name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
          >
            Search
          </button>
        </div>

        {/* Preset Screens */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-3">Preset Screens</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {presetScreens.map(preset => (
              <button
                key={preset.id}
                onClick={() => applyPresetScreen(preset)}
                className="p-3 bg-black/20 hover:bg-black/30 rounded-xl text-left transition-colors"
              >
                <div className="font-medium text-white">{preset.name}</div>
                <div className="text-sm text-slate-400 mt-1">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Screening Criteria */}
        <div className="bg-black/20 rounded-xl p-5 mb-6">
          <h3 className="font-semibold text-white mb-4">Screening Criteria</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Market Cap */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Market Cap</label>
              <select
                value={criteria.marketCap}
                onChange={(e) => setCriteria(prev => ({ ...prev, marketCap: e.target.value }))}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All</option>
                <option value="large">Large Cap (&gt;$10B)</option>
                <option value="mid">Mid Cap ($2B-$10B)</option>
                <option value="small">Small Cap (&lt;$2B)</option>
              </select>
            </div>

            {/* Sector */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Sector</label>
              <select
                value={criteria.sector}
                onChange={(e) => setCriteria(prev => ({ ...prev, sector: e.target.value }))}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All Sectors</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Financial Services">Financial Services</option>
                <option value="Consumer Discretionary">Consumer Discretionary</option>
                <option value="Energy">Energy</option>
                <option value="Industrials">Industrials</option>
              </select>
            </div>

            {/* Volume */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Volume</label>
              <select
                value={criteria.volume}
                onChange={(e) => setCriteria(prev => ({ ...prev, volume: e.target.value }))}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="all">All</option>
                <option value="high">High Volume (&gt;1M)</option>
                <option value="medium">Medium Volume (100K-1M)</option>
                <option value="low">Low Volume (&lt;100K)</option>
              </select>
            </div>

            {/* P/E Ratio Range */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">P/E Ratio</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={criteria.peRatio.min}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    peRatio: { ...prev.peRatio, min: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={criteria.peRatio.max}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    peRatio: { ...prev.peRatio, max: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            {/* Price Change Range */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Price Change (%)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={criteria.priceChange.min}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    priceChange: { ...prev.priceChange, min: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={criteria.priceChange.max}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    priceChange: { ...prev.priceChange, max: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            {/* Dividend Yield Range */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Dividend Yield (%)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={criteria.dividendYield.min}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    dividendYield: { ...prev.dividendYield, min: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={criteria.dividendYield.max}
                  onChange={(e) => setCriteria(prev => ({
                    ...prev,
                    dividendYield: { ...prev.dividendYield, max: Number(e.target.value) }
                  }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Screening stocks...</p>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">
                Results ({filteredStocks.length} stocks found)
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 text-slate-400 font-medium">Stock</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Price</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Change</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Market Cap</th>
                    <th className="text-right py-3 text-slate-400 font-medium">P/E Ratio</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Dividend</th>
                    <th className="text-center py-3 text-slate-400 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock, index) => {
                    const isInWatchlist = watchlist.includes(stock.symbol);
                    const ChangeIcon = stock.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                    const changeColor = stock.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                    
                    return (
                      <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <div>
                            <div className="font-semibold text-white">{stock.symbol}</div>
                            <div className="text-sm text-slate-400">{stock.name}</div>
                          </div>
                        </td>
                        <td className="py-4 text-right font-semibold text-white">
                          {formatPrice(stock.price)}
                        </td>
                        <td className="py-4 text-right">
                          <div className={`flex items-center justify-end gap-1 ${changeColor}`}>
                            <ChangeIcon className="w-3 h-3" />
                            <span>
                              {formatPercentage(stock.price_movement.percentage)}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 text-right text-slate-300">{stock.market_cap}</td>
                        <td className="py-4 text-right text-slate-300">{stock.pe_ratio}</td>
                        <td className="py-4 text-right text-slate-300">{stock.dividend_yield}</td>
                        <td className="py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => toggleWatchlist(stock.symbol)}
                              className={`p-1 rounded transition-colors ${
                                isInWatchlist 
                                  ? 'text-yellow-400 hover:bg-yellow-500/20' 
                                  : 'text-slate-400 hover:bg-white/10'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`} />
                            </button>
                            <button className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors">
                              Analyze
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Watchlist Summary */}
      {watchlist.length > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">Watchlist ({watchlist.length} stocks)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {watchlist.map(symbol => {
              const stock = screenedStocks.find(s => s.symbol === symbol);
              if (!stock) return null;
              
              return (
                <div key={symbol} className="bg-black/20 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-semibold text-white">{stock.symbol}</div>
                    <button
                      onClick={() => toggleWatchlist(symbol)}
                      className="text-yellow-400 hover:bg-yellow-500/20 p-1 rounded"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                  <div className="text-xl font-bold text-white mb-1">
                    {formatPrice(stock.price)}
                  </div>
                  <div className={`text-sm ${stock.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400'}`}>
                    {formatPercentage(stock.price_movement.percentage)}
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
