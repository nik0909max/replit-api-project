import { useState, useEffect } from 'react';
import { Coins, TrendingUp, TrendingDown, Search, Star, Shield, Zap } from 'lucide-react';

interface DigitalAsset {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change_24h: number;
  market_cap: number;
  volume_24h: number;
  category: string;
  risk_level: 'low' | 'medium' | 'high';
  apy: number;
  min_investment: number;
  description: string;
  verified: boolean;
  featured: boolean;
}

export default function AssetMarketplace() {
  const [assets, setAssets] = useState<DigitalAsset[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRisk, setSelectedRisk] = useState('all');
  const [sortBy, setSortBy] = useState('market_cap');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading digital assets
    const loadAssets = () => {
      setAssets([
        {
          id: '1',
          name: 'Stability Token',
          symbol: 'STAB',
          price: 1.00,
          change_24h: 0.05,
          market_cap: 50000000,
          volume_24h: 2500000,
          category: 'stablecoin',
          risk_level: 'low',
          apy: 4.5,
          min_investment: 100,
          description: 'A stable digital asset backed by a diversified portfolio of traditional assets.',
          verified: true,
          featured: true
        },
        {
          id: '2',
          name: 'Growth Equity Token',
          symbol: 'GROW',
          price: 25.50,
          change_24h: 3.2,
          market_cap: 25000000,
          volume_24h: 1200000,
          category: 'equity',
          risk_level: 'medium',
          apy: 8.2,
          min_investment: 500,
          description: 'Digital token representing shares in high-growth technology companies.',
          verified: true,
          featured: true
        },
        {
          id: '3',
          name: 'Real Estate Investment Token',
          symbol: 'REIT',
          price: 15.75,
          change_24h: 1.8,
          market_cap: 40000000,
          volume_24h: 800000,
          category: 'real_estate',
          risk_level: 'medium',
          apy: 6.5,
          min_investment: 1000,
          description: 'Fractionalized ownership in premium real estate properties.',
          verified: true,
          featured: false
        },
        {
          id: '4',
          name: 'Commodity Basket Token',
          symbol: 'COMM',
          price: 42.30,
          change_24h: -2.1,
          market_cap: 30000000,
          volume_24h: 950000,
          category: 'commodity',
          risk_level: 'high',
          apy: 12.3,
          min_investment: 250,
          description: 'Diversified exposure to precious metals and energy commodities.',
          verified: true,
          featured: false
        },
        {
          id: '5',
          name: 'AI Innovation Fund',
          symbol: 'AIIF',
          price: 67.80,
          change_24h: 5.7,
          market_cap: 75000000,
          volume_24h: 3200000,
          category: 'fund',
          risk_level: 'high',
          apy: 15.8,
          min_investment: 1000,
          description: 'Investment fund focused on artificial intelligence and machine learning companies.',
          verified: true,
          featured: true
        },
        {
          id: '6',
          name: 'Green Energy Token',
          symbol: 'GREEN',
          price: 18.90,
          change_24h: 2.4,
          market_cap: 35000000,
          volume_24h: 1500000,
          category: 'sustainable',
          risk_level: 'medium',
          apy: 7.2,
          min_investment: 300,
          description: 'Investment in renewable energy projects and clean technology.',
          verified: true,
          featured: false
        }
      ]);
      setIsLoading(false);
    };

    setTimeout(loadAssets, 1000);
  }, []);

  const categories = [
    { id: 'all', name: 'All Assets' },
    { id: 'stablecoin', name: 'Stablecoins' },
    { id: 'equity', name: 'Equity Tokens' },
    { id: 'real_estate', name: 'Real Estate' },
    { id: 'commodity', name: 'Commodities' },
    { id: 'fund', name: 'Investment Funds' },
    { id: 'sustainable', name: 'Sustainable' }
  ];

  const riskLevels = [
    { id: 'all', name: 'All Risk Levels' },
    { id: 'low', name: 'Low Risk' },
    { id: 'medium', name: 'Medium Risk' },
    { id: 'high', name: 'High Risk' }
  ];

  const filteredAssets = assets
    .filter(asset => {
      const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           asset.symbol.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || asset.category === selectedCategory;
      const matchesRisk = selectedRisk === 'all' || asset.risk_level === selectedRisk;
      return matchesSearch && matchesCategory && matchesRisk;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return b.price - a.price;
        case 'change_24h':
          return b.change_24h - a.change_24h;
        case 'apy':
          return b.apy - a.apy;
        default:
          return b.market_cap - a.market_cap;
      }
    });

  const featuredAssets = assets.filter(asset => asset.featured);

  const toggleFavorite = (assetId: string) => {
    setFavorites(prev =>
      prev.includes(assetId)
        ? prev.filter(id => id !== assetId)
        : [...prev, assetId]
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const getRiskBadgeColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'high': return 'bg-red-500/20 text-red-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Coins className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">Digital Asset Marketplace</h2>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search digital assets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {riskLevels.map(risk => (
                <option key={risk.id} value={risk.id}>{risk.name}</option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="market_cap">Market Cap</option>
              <option value="price">Price</option>
              <option value="change_24h">24h Change</option>
              <option value="apy">APY</option>
            </select>
          </div>
        </div>

        {/* Featured Assets */}
        {featuredAssets.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Featured Assets
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredAssets.slice(0, 3).map(asset => {
                const ChangeIcon = asset.change_24h >= 0 ? TrendingUp : TrendingDown;
                const changeColor = asset.change_24h >= 0 ? 'text-green-400' : 'text-red-400';
                const isFavorite = favorites.includes(asset.id);
                
                return (
                  <div key={asset.id} className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl p-4 border border-blue-500/30">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">{asset.symbol.substring(0, 2)}</span>
                        </div>
                        <div>
                          <div className="font-semibold text-white">{asset.symbol}</div>
                          <div className="text-xs text-slate-400">{asset.name}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {asset.verified && <Shield className="w-4 h-4 text-green-400" />}
                        <button
                          onClick={() => toggleFavorite(asset.id)}
                          className={`p-1 rounded transition-colors ${
                            isFavorite ? 'text-yellow-400' : 'text-slate-400 hover:text-yellow-400'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-xl font-bold text-white mb-1">{formatPrice(asset.price)}</div>
                    <div className={`flex items-center gap-1 ${changeColor} mb-2`}>
                      <ChangeIcon className="w-3 h-3" />
                      <span className="text-sm">
                        {asset.change_24h >= 0 ? '+' : ''}{asset.change_24h.toFixed(2)}%
                      </span>
                    </div>
                    
                    <div className="flex justify-between text-sm text-slate-400 mb-3">
                      <span>APY: {asset.apy}%</span>
                      <span className={getRiskColor(asset.risk_level)}>
                        {asset.risk_level.charAt(0).toUpperCase() + asset.risk_level.slice(1)} Risk
                      </span>
                    </div>
                    
                    <button className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all">
                      Invest Now
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* All Assets Table */}
        <div>
          <h3 className="text-lg font-bold text-white mb-4">All Digital Assets</h3>
          
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-slate-400">Loading digital assets...</p>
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
                    <th className="text-right py-3 text-slate-400 font-medium">APY</th>
                    <th className="text-center py-3 text-slate-400 font-medium">Risk</th>
                    <th className="text-center py-3 text-slate-400 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.map(asset => {
                    const ChangeIcon = asset.change_24h >= 0 ? TrendingUp : TrendingDown;
                    const changeColor = asset.change_24h >= 0 ? 'text-green-400' : 'text-red-400';
                    const isFavorite = favorites.includes(asset.id);
                    
                    return (
                      <tr key={asset.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">{asset.symbol.substring(0, 2)}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white">{asset.symbol}</span>
                                {asset.verified && <Shield className="w-3 h-3 text-green-400" />}
                                {asset.featured && <Zap className="w-3 h-3 text-yellow-400" />}
                              </div>
                              <div className="text-sm text-slate-400">{asset.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-right font-semibold text-white">
                          {formatPrice(asset.price)}
                        </td>
                        <td className="py-4 text-right">
                          <div className={`flex items-center justify-end gap-1 ${changeColor}`}>
                            <ChangeIcon className="w-3 h-3" />
                            <span>
                              {asset.change_24h >= 0 ? '+' : ''}{asset.change_24h.toFixed(2)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-4 text-right text-slate-300">
                          {formatMarketCap(asset.market_cap)}
                        </td>
                        <td className="py-4 text-right text-white font-semibold">
                          {asset.apy}%
                        </td>
                        <td className="py-4 text-center">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRiskBadgeColor(asset.risk_level)}`}>
                            {asset.risk_level.charAt(0).toUpperCase() + asset.risk_level.slice(1)}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => toggleFavorite(asset.id)}
                              className={`p-1 rounded transition-colors ${
                                isFavorite 
                                  ? 'text-yellow-400 hover:bg-yellow-500/20' 
                                  : 'text-slate-400 hover:bg-white/10'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                            </button>
                            <button 
                              onClick={() => alert(`Investment feature coming soon!\nAsset: ${asset.name}\nMinimum Investment: $${asset.min_investment}\nAPY: ${asset.apy}%`)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
                              Invest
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
      </div>
    </div>
  );
}