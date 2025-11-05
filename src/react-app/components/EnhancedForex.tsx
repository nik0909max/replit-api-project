import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Search, BarChart3, RefreshCw } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';

export default function EnhancedForex() {
  const { fetchForexData } = useMarketData();
  type ForexPair = {
    stock: string;
    name: string;
    price: number;
    price_movement: { percentage: number; value: number; movement: 'Up' | 'Down' };
  };
  const [forexData, setForexData] = useState<ForexPair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [, ] = useState<string | null>(null);

  useEffect(() => {
    const loadForexData = async () => {
      setIsLoading(true);
      const data = await fetchForexData();
      if (data) {
        setForexData(data);
      } else {
        // Fallback data with enhanced forex pairs
        setForexData([
          {
            stock: 'EUR-USD',
            name: 'EUR / USD',
            price: 1.172355,
            price_movement: { percentage: 0.1927, value: 0.002255, movement: 'Up' }
          },
          {
            stock: 'USD-JPY',
            name: 'USD / JPY',
            price: 148.516998,
            price_movement: { percentage: -0.5977, value: -0.893002, movement: 'Down' }
          },
          {
            stock: 'GBP-USD',
            name: 'GBP / USD',
            price: 1.34405,
            price_movement: { percentage: 0.3322, value: 0.00445, movement: 'Up' }
          },
          {
            stock: 'USD-CAD',
            name: 'USD / CAD',
            price: 1.39168192,
            price_movement: { percentage: -0.1577, value: -0.00219808, movement: 'Down' }
          },
          {
            stock: 'AUD-USD',
            name: 'AUD / USD',
            price: 0.656895133,
            price_movement: { percentage: 0.2893, value: 0.001895133, movement: 'Up' }
          },
          {
            stock: 'USD-CHF',
            name: 'USD / CHF',
            price: 0.8842,
            price_movement: { percentage: -0.12, value: -0.0011, movement: 'Down' }
          },
          {
            stock: 'NZD-USD',
            name: 'NZD / USD',
            price: 0.6234,
            price_movement: { percentage: 0.45, value: 0.0028, movement: 'Up' }
          },
          {
            stock: 'EUR-GBP',
            name: 'EUR / GBP',
            price: 0.8721,
            price_movement: { percentage: -0.23, value: -0.002, movement: 'Down' }
          }
        ]);
      }
      setIsLoading(false);
    };

    loadForexData();
    const interval = setInterval(loadForexData, 15000); // More frequent updates for forex
    return () => clearInterval(interval);
  }, [fetchForexData]);

  const filteredForex = forexData.filter(pair =>
    pair.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pair.stock.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const majorPairs = ['EUR-USD', 'USD-JPY', 'GBP-USD', 'USD-CHF'];
  const minorPairs = filteredForex.filter(pair => !majorPairs.includes(pair.stock));

  const formatPrice = (price: number, precision: number = 5) => {
    return price.toFixed(precision);
  };

  const getSpread = () => {
    // Mock spread calculation for demo
    const spread = (Math.random() * 0.0005 + 0.0001);
    return spread.toFixed(5);
  };

  const getVolatility = () => {
    const volatilities = ['Low', 'Medium', 'High'];
    return volatilities[Math.floor(Math.random() * volatilities.length)];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <DollarSign className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-bold text-white">Foreign Exchange Markets</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Live Rates</span>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search currency pairs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Market Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">USD Index</div>
            <div className="text-xl font-bold text-white">103.45</div>
            <div className="text-sm text-green-400">+0.15%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">EUR Strength</div>
            <div className="text-xl font-bold text-white">Strong</div>
            <div className="text-sm text-green-400">+0.23%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Market Volatility</div>
            <div className="text-xl font-bold text-yellow-400">Medium</div>
            <div className="text-sm text-slate-400">Active</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Trading Session</div>
            <div className="text-xl font-bold text-blue-400">London</div>
            <div className="text-sm text-slate-400">Most Active</div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading forex data...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Major Pairs */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Major Currency Pairs</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-3 text-slate-400 font-medium">Pair</th>
                      <th className="text-right py-3 text-slate-400 font-medium">Rate</th>
                      <th className="text-right py-3 text-slate-400 font-medium">Change</th>
                      <th className="text-right py-3 text-slate-400 font-medium">Spread</th>
                      <th className="text-center py-3 text-slate-400 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredForex.filter(pair => majorPairs.includes(pair.stock)).map((pair, index) => {
                      const ChangeIcon = pair.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                      const changeColor = pair.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                      
                      return (
                        <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                                <DollarSign className="w-4 h-4 text-white" />
                              </div>
                              <div>
                                <div className="font-semibold text-white">{pair.name}</div>
                                <div className="text-sm text-slate-400">{pair.stock}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-right font-mono text-white text-lg">
                            {formatPrice(pair.price)}
                          </td>
                          <td className="py-4 text-right">
                            <div className={`flex items-center justify-end gap-1 ${changeColor}`}>
                              <ChangeIcon className="w-3 h-3" />
                              <span>
                                {pair.price_movement.percentage >= 0 ? '+' : ''}
                                {pair.price_movement.percentage.toFixed(4)}%
                              </span>
                            </div>
                          </td>
                          <td className="py-4 text-right text-slate-300 font-mono">
                            {getSpread(pair.price)}
                          </td>
                          <td className="py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors">
                                Buy
                              </button>
                              <button className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors">
                                Sell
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

            {/* Minor Pairs */}
            {minorPairs.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-white mb-4">Minor & Cross Currency Pairs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {minorPairs.map((pair, index) => {
                    const ChangeIcon = pair.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                    const changeColor = pair.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                    
                    return (
                      <div key={index} className="bg-black/20 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-white">{pair.name}</div>
                          <div className={`flex items-center gap-1 ${changeColor}`}>
                            <ChangeIcon className="w-3 h-3" />
                            <span className="text-sm">
                              {pair.price_movement.percentage >= 0 ? '+' : ''}
                              {pair.price_movement.percentage.toFixed(2)}%
                            </span>
                          </div>
                        </div>
                        <div className="text-xl font-mono font-bold text-white mb-2">
                          {formatPrice(pair.price)}
                        </div>
                        <div className="flex justify-between text-sm text-slate-400">
                          <span>Spread: {getSpread(pair.price)}</span>
                          <span>Vol: {getVolatility()}</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button className="flex-1 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors">
                            Buy
                          </button>
                          <button className="flex-1 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors">
                            Sell
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Market Analysis */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">Market Analysis</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-black/20 rounded-xl p-4">
            <h4 className="font-semibold text-white mb-3">Economic Calendar</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">US CPI (YoY)</span>
                <span className="text-yellow-400 text-sm">High Impact</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">EUR ECB Rate</span>
                <span className="text-red-400 text-sm">High Impact</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">GBP Employment</span>
                <span className="text-green-400 text-sm">Medium Impact</span>
              </div>
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <h4 className="font-semibold text-white mb-3">Trading Sessions</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">London</span>
                <span className="text-green-400 text-sm">Open</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">New York</span>
                <span className="text-green-400 text-sm">Open</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Tokyo</span>
                <span className="text-slate-400 text-sm">Closed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Sydney</span>
                <span className="text-slate-400 text-sm">Closed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
