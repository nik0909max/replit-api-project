import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { Fuel, TrendingUp, ArrowUp, ArrowDown } from 'lucide-react';

export default function Commodities() {
  const commodities = [
    { name: 'Gold', symbol: 'XAU/USD', price: '$1,945.20', change: '+0.8%', positive: true, unit: '/oz' },
    { name: 'Silver', symbol: 'XAG/USD', price: '$23.45', change: '+1.2%', positive: true, unit: '/oz' },
    { name: 'Crude Oil (WTI)', symbol: 'CL', price: '$78.32', change: '-1.5%', positive: false, unit: '/barrel' },
    { name: 'Brent Oil', symbol: 'BZ', price: '$82.67', change: '-1.2%', positive: false, unit: '/barrel' },
    { name: 'Natural Gas', symbol: 'NG', price: '$2.89', change: '+3.4%', positive: true, unit: '/MMBtu' },
    { name: 'Copper', symbol: 'HG', price: '$3.72', change: '+0.6%', positive: true, unit: '/lb' },
  ];

  const sectors = [
    { name: 'Precious Metals', performance: '+2.1%', trend: 'bullish' },
    { name: 'Energy', performance: '-0.8%', trend: 'bearish' },
    { name: 'Industrial Metals', performance: '+1.4%', trend: 'bullish' },
    { name: 'Agricultural', performance: '+0.3%', trend: 'neutral' },
  ];

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'bullish':
        return 'text-green-400';
      case 'bearish':
        return 'text-red-400';
      default:
        return 'text-yellow-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* Commodities Overview */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <Fuel className="w-6 h-6 text-orange-400" />
              <h1 className="text-2xl font-bold text-white">Commodities Markets</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {commodities.map((commodity, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-white text-lg">{commodity.name}</h3>
                      <p className="text-sm text-slate-400">{commodity.symbol}</p>
                    </div>
                    <Fuel className="w-5 h-5 text-orange-400" />
                  </div>
                  <div className="text-xl font-bold text-white mb-1">
                    {commodity.price}
                    <span className="text-sm text-slate-400 font-normal">{commodity.unit}</span>
                  </div>
                  <div className={`flex items-center gap-1 text-sm ${commodity.positive ? 'text-green-400' : 'text-red-400'}`}>
                    {commodity.positive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    {commodity.change}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sector Performance */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-bold text-white">Sector Performance</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {sectors.map((sector, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-4">
                  <h3 className="font-semibold text-white mb-2">{sector.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${sector.performance.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                      {sector.performance}
                    </span>
                    <span className={`text-sm font-medium ${getTrendColor(sector.trend)}`}>
                      {sector.trend.charAt(0).toUpperCase() + sector.trend.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Market Insights */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">Market Insights</h2>
            <div className="space-y-4">
              <div className="bg-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Gold Rally Continues</h3>
                <p className="text-slate-300 text-sm">
                  Gold prices continue their upward trajectory amid global economic uncertainty and inflation concerns. 
                  Central bank purchases and safe-haven demand are supporting precious metals across the board.
                </p>
              </div>
              <div className="bg-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Energy Sector Volatility</h3>
                <p className="text-slate-300 text-sm">
                  Oil prices face headwinds from recession fears and potential demand destruction, while OPEC+ 
                  production cuts provide underlying support. Natural gas shows strength on supply concerns.
                </p>
              </div>
              <div className="bg-black/20 rounded-xl p-4">
                <h3 className="font-semibold text-white mb-2">Industrial Metals Outlook</h3>
                <p className="text-slate-300 text-sm">
                  Copper and other industrial metals show resilience supported by infrastructure spending 
                  and green energy transition demand, despite concerns about global economic slowdown.
                </p>
              </div>
            </div>
          </div>

          {/* Trading Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Gold/Silver Ratio</h3>
              <div className="text-3xl font-bold text-yellow-400 mb-2">83.2</div>
              <div className="flex items-center gap-1 text-sm text-green-400">
                <ArrowUp className="w-4 h-4" />
                +1.2% (24h)
              </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Oil Volatility</h3>
              <div className="text-3xl font-bold text-orange-400 mb-2">28.5%</div>
              <div className="flex items-center gap-1 text-sm text-red-400">
                <ArrowDown className="w-4 h-4" />
                -2.1% (30d)
              </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Commodity Index</h3>
              <div className="text-3xl font-bold text-blue-400 mb-2">654.8</div>
              <div className="flex items-center gap-1 text-sm text-green-400">
                <ArrowUp className="w-4 h-4" />
                +0.7% (24h)
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
