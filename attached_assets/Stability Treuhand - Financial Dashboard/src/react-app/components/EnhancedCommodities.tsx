import { useState, useEffect } from 'react';
import { Fuel, TrendingUp, TrendingDown, Search, BarChart3, RefreshCw } from 'lucide-react';
import { useMarketData } from '../hooks/useMarketData';

interface CommodityRow {
  stock: string;
  name: string;
  price: number;
  currency: string;
  price_movement: { percentage: number; value: number; movement: 'Up' | 'Down' };
  category: 'metals' | 'energy' | 'agriculture';
  unit: string;
}

export default function EnhancedCommodities() {
  const { fetchCommoditiesData } = useMarketData();
  const [commoditiesData, setCommoditiesData] = useState<CommodityRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'metals' | 'energy' | 'agriculture'>('all');

  useEffect(() => {
    const loadCommoditiesData = async () => {
      setIsLoading(true);
      const data = await fetchCommoditiesData();
      if (data) {
        setCommoditiesData(data);
      } else {
        // Fallback data with enhanced commodities
        setCommoditiesData([
          {
            stock: 'GCW00:COMEX',
            name: 'Gold',
            price: 3848.5,
            currency: 'USD',
            price_movement: { percentage: 1.0370176, value: 39.5, movement: 'Up' },
            category: 'metals',
            unit: '/oz'
          },
          {
            stock: 'CLW00:NYMEX',
            name: 'Crude Oil',
            price: 64.87,
            currency: 'USD',
            price_movement: { percentage: -1.2933635, value: -0.85, movement: 'Down' },
            category: 'energy',
            unit: '/barrel'
          },
          {
            stock: 'SIW00:COMEX',
            name: 'Silver',
            price: 47.82,
            currency: 'USD',
            price_movement: { percentage: 2.1, value: 0.98, movement: 'Up' },
            category: 'metals',
            unit: '/oz'
          },
          {
            stock: 'NGW00:NYMEX',
            name: 'Natural Gas',
            price: 2.85,
            currency: 'USD',
            price_movement: { percentage: -3.2, value: -0.09, movement: 'Down' },
            category: 'energy',
            unit: '/MMBtu'
          },
          {
            stock: 'PLW00:NYMEX',
            name: 'Platinum',
            price: 1245.60,
            currency: 'USD',
            price_movement: { percentage: 0.8, value: 9.80, movement: 'Up' },
            category: 'metals',
            unit: '/oz'
          },
          {
            stock: 'PAW00:NYMEX',
            name: 'Palladium',
            price: 2156.50,
            currency: 'USD',
            price_movement: { percentage: -1.5, value: -32.50, movement: 'Down' },
            category: 'metals',
            unit: '/oz'
          },
          {
            stock: 'ZCW00:CBOT',
            name: 'Corn',
            price: 4.32,
            currency: 'USD',
            price_movement: { percentage: 1.2, value: 0.05, movement: 'Up' },
            category: 'agriculture',
            unit: '/bushel'
          },
          {
            stock: 'ZSW00:CBOT',
            name: 'Soybeans',
            price: 10.87,
            currency: 'USD',
            price_movement: { percentage: -0.7, value: -0.08, movement: 'Down' },
            category: 'agriculture',
            unit: '/bushel'
          },
          {
            stock: 'ZWW00:CBOT',
            name: 'Wheat',
            price: 5.64,
            currency: 'USD',
            price_movement: { percentage: 0.9, value: 0.05, movement: 'Up' },
            category: 'agriculture',
            unit: '/bushel'
          },
          {
            stock: 'CCW00:ICE',
            name: 'Cocoa',
            price: 12450,
            currency: 'USD',
            price_movement: { percentage: 2.3, value: 280, movement: 'Up' },
            category: 'agriculture',
            unit: '/ton'
          }
        ]);
      }
      setIsLoading(false);
    };

    loadCommoditiesData();
    const interval = setInterval(loadCommoditiesData, 30000);
    return () => clearInterval(interval);
  }, [fetchCommoditiesData]);

  const categories = [
    { id: 'all', name: 'All Commodities', icon: Fuel },
    { id: 'metals', name: 'Precious Metals', icon: BarChart3 },
    { id: 'energy', name: 'Energy', icon: Fuel },
    { id: 'agriculture', name: 'Agriculture', icon: TrendingUp }
  ];

  const filteredCommodities = commoditiesData.filter(commodity => {
    const matchesSearch = commodity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         commodity.stock.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || commodity.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price: number, currency: string, unit: string) => {
    const formattedPrice = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
    return `${formattedPrice}${unit}`;
  };

  const getCommodityIcon = (category: string) => {
    switch (category) {
      case 'metals': return '🥇';
      case 'energy': return '⛽';
      case 'agriculture': return '🌾';
      default: return '📊';
    }
  };

  const getMarketStatus = () => {
    const hour = new Date().getHours();
    if (hour >= 9 && hour < 17) return { status: 'Open', color: 'text-green-400' };
    return { status: 'Closed', color: 'text-red-400' };
  };

  const marketStatus = getMarketStatus();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Fuel className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Commodities Market</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">Market Status:</span>
              <span className={`text-sm font-medium ${marketStatus.color}`}>{marketStatus.status}</span>
            </div>
            <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Search and Categories */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search commodities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
          <div className="flex gap-2">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-yellow-600 text-white'
                    : 'bg-black/25 text-slate-300 hover:bg-black/40'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Market Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Gold Price</div>
            <div className="text-xl font-bold text-yellow-400">$3,848/oz</div>
            <div className="text-sm text-green-400">+1.04%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Oil Price</div>
            <div className="text-xl font-bold text-white">$64.87/bbl</div>
            <div className="text-sm text-red-400">-1.29%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Dollar Index</div>
            <div className="text-xl font-bold text-white">103.45</div>
            <div className="text-sm text-green-400">+0.15%</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Market Volatility</div>
            <div className="text-xl font-bold text-orange-400">Medium</div>
            <div className="text-sm text-slate-400">Stable</div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading commodities data...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Commodity</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Price</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Change</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Volume</th>
                  <th className="text-center py-3 text-slate-400 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCommodities.map((commodity, index) => {
                  const ChangeIcon = commodity.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                  const changeColor = commodity.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                  
                  return (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center text-lg">
                            {getCommodityIcon(commodity.category)}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{commodity.name}</div>
                            <div className="text-sm text-slate-400 capitalize">{commodity.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-right font-semibold text-white">
                        {formatPrice(commodity.price, commodity.currency, commodity.unit)}
                      </td>
                      <td className="py-4 text-right">
                        <div className={`flex items-center justify-end gap-1 ${changeColor}`}>
                          <ChangeIcon className="w-3 h-3" />
                          <span>
                            {commodity.price_movement.percentage >= 0 ? '+' : ''}
                            {commodity.price_movement.percentage.toFixed(2)}%
                          </span>
                        </div>
                        <div className="text-xs text-slate-400">
                          {commodity.price_movement.value >= 0 ? '+' : ''}
                          {commodity.price_movement.value.toFixed(2)}
                        </div>
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {(Math.random() * 1000000).toLocaleString()}
                      </td>
                      <td className="py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded-lg transition-colors">
                            Trade
                          </button>
                          <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
                            Chart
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

      {/* Category Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.slice(1).map(category => {
          const categoryData = commoditiesData.filter(c => c.category === category.id);
          const avgChange = categoryData.reduce((sum, c) => sum + c.price_movement.percentage, 0) / categoryData.length || 0;
          
          return (
            <div key={category.id} className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <category.icon className="w-5 h-5 text-yellow-400" />
                <h3 className="font-semibold text-white">{category.name}</h3>
              </div>
              
              <div className="space-y-3">
                {categoryData.slice(0, 3).map((commodity, index) => {
                  const ChangeIcon = commodity.price_movement.movement === 'Up' ? TrendingUp : TrendingDown;
                  const changeColor = commodity.price_movement.movement === 'Up' ? 'text-green-400' : 'text-red-400';
                  
                  return (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-slate-300">{commodity.name}</span>
                      <div className={`flex items-center gap-1 ${changeColor}`}>
                        <ChangeIcon className="w-3 h-3" />
                        <span className="text-sm">
                          {commodity.price_movement.percentage >= 0 ? '+' : ''}
                          {commodity.price_movement.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 pt-3 border-t border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Sector Average</span>
                  <span className={`font-medium ${avgChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Market Analysis */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4">Market Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-black/20 rounded-xl p-4">
            <h4 className="font-semibold text-white mb-3">Market Drivers</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">USD Strength</span>
                <span className="text-red-400">Bearish</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Inflation</span>
                <span className="text-yellow-400">Neutral</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Global Demand</span>
                <span className="text-green-400">Bullish</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Supply Constraints</span>
                <span className="text-green-400">Bullish</span>
              </div>
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <h4 className="font-semibold text-white mb-3">Trading Hours</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">COMEX (Metals)</span>
                <span className="text-green-400">Open</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">NYMEX (Energy)</span>
                <span className="text-green-400">Open</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">CBOT (Agriculture)</span>
                <span className="text-green-400">Open</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">ICE (Soft Commodities)</span>
                <span className="text-green-400">Open</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
