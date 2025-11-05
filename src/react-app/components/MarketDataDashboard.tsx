import { useState, useMemo } from 'react';
import { useCryptoIPOData, CryptoCurrency, IPOShares } from '../hooks/useCryptoIPOData';
import { TrendingUp, TrendingDown, Search, RefreshCw, BarChart3, DollarSign, Building, Timer, Globe } from 'lucide-react';

export default function MarketDataDashboard() {
  const {
    cryptocurrencies,
    ipos,
    isLoading,
    error,
    lastUpdated,
    searchCryptocurrencies,
    searchIPOs,
    getTopGainers,
    getTopLosers,
    totalCryptocurrencies,
    totalIPOs,
    upcomingIPOs,
    pricedIPOs,
    refetch
  } = useCryptoIPOData();

  const [activeTab, setActiveTab] = useState<'crypto' | 'ipo'>('crypto');
  const [searchQuery, setSearchQuery] = useState('');
  const [ipoStatusFilter, setIpoStatusFilter] = useState<IPOShares['status'] | 'all'>('all');

  const filteredCryptos = useMemo(() => 
    searchQuery ? searchCryptocurrencies(searchQuery) : cryptocurrencies
  , [searchQuery, cryptocurrencies, searchCryptocurrencies]);

  const filteredIPOs = useMemo(() => {
    let filtered = searchQuery ? searchIPOs(searchQuery) : ipos;
    if (ipoStatusFilter !== 'all') {
      filtered = filtered.filter(ipo => ipo.status === ipoStatusFilter);
    }
    return filtered;
  }, [searchQuery, ipos, ipoStatusFilter, searchIPOs]);

  const topGainers = useMemo(() => getTopGainers(5), [getTopGainers]);
  const topLosers = useMemo(() => getTopLosers(5), [getTopLosers]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatMarketCap = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-400' : 'text-red-400';
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center backdrop-blur-sm">
            <h2 className="text-red-400 font-bold text-xl mb-4">Error Loading Market Data</h2>
            <p className="text-red-300 mb-6">{error}</p>
            <button 
              onClick={refetch}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all duration-200 flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="w-5 h-5" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
              Market Data Dashboard
            </h1>
          </div>
          <p className="text-slate-300 text-lg">
            Real-time cryptocurrency prices and IPO information
            {lastUpdated && (
              <span className="block text-sm text-slate-400 mt-2">
                Last updated: {new Date(lastUpdated).toLocaleString()}
              </span>
            )}
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <Globe className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-blue-200 font-medium">Cryptocurrencies</h3>
                <p className="text-2xl font-bold text-white">{totalCryptocurrencies.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <Building className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h3 className="text-green-200 font-medium">Total IPOs</h3>
                <p className="text-2xl font-bold text-white">{totalIPOs.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 backdrop-blur-sm border border-orange-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <Timer className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <h3 className="text-orange-200 font-medium">Upcoming IPOs</h3>
                <p className="text-2xl font-bold text-white">{upcomingIPOs.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <DollarSign className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="text-purple-200 font-medium">Priced IPOs</h3>
                <p className="text-2xl font-bold text-white">{pricedIPOs.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-green-400" />
              <h3 className="text-xl font-bold text-white">Top Gainers (24h)</h3>
            </div>
            <div className="space-y-4">
              {topGainers.map(crypto => (
                <div key={crypto.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <img src={crypto.image} alt={crypto.name} className="w-8 h-8 rounded-full" />
                    <div>
                      <div className="font-medium text-white">{crypto.symbol}</div>
                      <div className="text-sm text-slate-400">{crypto.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">{formatPrice(crypto.current_price)}</div>
                    <div className="text-green-400 font-medium">
                      +{crypto.price_change_percentage_24h?.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <TrendingDown className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-white">Top Losers (24h)</h3>
            </div>
            <div className="space-y-4">
              {topLosers.map(crypto => (
                <div key={crypto.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <img src={crypto.image} alt={crypto.name} className="w-8 h-8 rounded-full" />
                    <div>
                      <div className="font-medium text-white">{crypto.symbol}</div>
                      <div className="text-sm text-slate-400">{crypto.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">{formatPrice(crypto.current_price)}</div>
                    <div className="text-red-400 font-medium">
                      {crypto.price_change_percentage_24h?.toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-white/10">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('crypto')}
                className={`px-6 py-4 font-semibold transition-all duration-200 ${
                  activeTab === 'crypto'
                    ? 'border-b-2 border-blue-500 text-blue-400 bg-blue-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Cryptocurrencies ({totalCryptocurrencies})
              </button>
              <button
                onClick={() => setActiveTab('ipo')}
                className={`px-6 py-4 font-semibold transition-all duration-200 ${
                  activeTab === 'ipo'
                    ? 'border-b-2 border-blue-500 text-blue-400 bg-blue-500/10'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                IPO Shares ({totalIPOs})
              </button>
            </nav>
          </div>

          {/* Search and Filters */}
          <div className="p-6 border-b border-white/10">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 'crypto' ? 'cryptocurrencies...' : 'IPOs...'}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              
              {activeTab === 'ipo' && (
                <select
                  value={ipoStatusFilter}
                  onChange={(e) => setIpoStatusFilter(e.target.value as IPOShares['status'] | 'all')}
                  className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="all">All Status</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="priced">Priced</option>
                  <option value="filed">Filed</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              )}

              <button
                onClick={refetch}
                disabled={isLoading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all duration-200 flex items-center gap-2"
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Table Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                <p className="text-slate-400">Loading market data...</p>
              </div>
            ) : activeTab === 'crypto' ? (
              <CryptoTable cryptocurrencies={filteredCryptos} formatPrice={formatPrice} formatMarketCap={formatMarketCap} getChangeColor={getChangeColor} />
            ) : (
              <IPOTable ipos={filteredIPOs} formatPrice={formatPrice} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Komponenta za prikaz kripto valuta
function CryptoTable({ 
  cryptocurrencies, 
  formatPrice, 
  formatMarketCap, 
  getChangeColor 
}: { 
  cryptocurrencies: CryptoCurrency[];
  formatPrice: (price: number) => string;
  formatMarketCap: (value: number) => string;
  getChangeColor: (change: number) => string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              #
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Coin
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Price
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              24h Change
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              7d Change
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Market Cap
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              24h Volume
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {cryptocurrencies.map((crypto) => (
            <tr key={crypto.id} className="hover:bg-white/5 transition-colors duration-200">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                {crypto.market_cap_rank}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <img className="w-8 h-8 rounded-full" src={crypto.image} alt={crypto.name} />
                  <div>
                    <div className="text-sm font-semibold text-white">{crypto.name}</div>
                    <div className="text-sm text-slate-400">{crypto.symbol}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                {formatPrice(crypto.current_price)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <span className={getChangeColor(crypto.price_change_percentage_24h)}>
                  {crypto.price_change_percentage_24h?.toFixed(2)}%
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <span className={getChangeColor(crypto.price_change_percentage_7d || 0)}>
                  {crypto.price_change_percentage_7d?.toFixed(2) || 'N/A'}%
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                {formatMarketCap(crypto.market_cap)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                {formatMarketCap(crypto.total_volume)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Komponenta za prikaz IPO dionica
function IPOTable({ ipos, formatPrice }: { ipos: IPOShares[]; formatPrice: (price: number) => string; }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'priced': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'upcoming': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'filed': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'withdrawn': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Company
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Symbol
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Exchange
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Offering Price
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Current Price
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Offering Date
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Industry
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {ipos.map((ipo) => (
            <tr key={ipo.id} className="hover:bg-white/5 transition-colors duration-200">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  {ipo.logo_url && (
                    <img className="w-8 h-8 rounded-full" src={ipo.logo_url} alt={ipo.company_name} />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-white">{ipo.company_name}</div>
                    <div className="text-sm text-slate-400">{ipo.headquarters}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                {ipo.symbol}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                {ipo.exchange}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                {formatPrice(ipo.offering_price)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                {ipo.current_price ? formatPrice(ipo.current_price) : 'N/A'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(ipo.status)}`}>
                  {ipo.status.charAt(0).toUpperCase() + ipo.status.slice(1)}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                {new Date(ipo.offering_date).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                {ipo.industry}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
