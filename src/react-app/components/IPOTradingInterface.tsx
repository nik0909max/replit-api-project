import { useState } from 'react';
import { Calendar, Building2, Star, Clock, ArrowUpRight } from 'lucide-react';

interface IPOStock {
  id: string;
  symbol: string;
  companyName: string;
  ipoPrice: number;
  currentPrice?: number;
  priceRange: { low: number; high: number };
  sharesOffered: number;
  marketCap: number;
  industry: string;
  listingDate: string;
  exchange: string;
  status: 'upcoming' | 'active' | 'closed';
  description: string;
  underwriters: string[];
}

const ipoStocks: IPOStock[] = [
  {
    id: '1',
    symbol: 'NVDA2',
    companyName: 'NovaTech Industries',
    ipoPrice: 18.00,
    priceRange: { low: 16, high: 20 },
    sharesOffered: 25000000,
    marketCap: 450000000,
    industry: 'Technology',
    listingDate: '2024-12-15',
    exchange: 'NASDAQ',
    status: 'upcoming',
    description: 'Leading AI chip manufacturer focusing on autonomous vehicles and robotics.',
    underwriters: ['Goldman Sachs', 'Morgan Stanley', 'JPMorgan']
  },
  {
    id: '2',
    symbol: 'BIOSYN',
    companyName: 'BioSynth Therapeutics',
    ipoPrice: 22.50,
    currentPrice: 28.75,
    priceRange: { low: 20, high: 25 },
    sharesOffered: 15000000,
    marketCap: 337500000,
    industry: 'Biotechnology',
    listingDate: '2024-11-20',
    exchange: 'NYSE',
    status: 'active',
    description: 'Innovative biotech company developing gene therapies for rare diseases.',
    underwriters: ['Credit Suisse', 'Bank of America', 'Citigroup']
  },
  {
    id: '3',
    symbol: 'GREENTECH',
    companyName: 'GreenTech Solutions',
    ipoPrice: 15.75,
    currentPrice: 19.20,
    priceRange: { low: 14, high: 18 },
    sharesOffered: 30000000,
    marketCap: 472500000,
    industry: 'Clean Energy',
    listingDate: '2024-10-05',
    exchange: 'NYSE',
    status: 'active',
    description: 'Solar panel and battery storage solutions for residential and commercial use.',
    underwriters: ['Deutsche Bank', 'Barclays', 'UBS']
  },
  {
    id: '4',
    symbol: 'FINTECH',
    companyName: 'NextGen Financial',
    ipoPrice: 25.00,
    priceRange: { low: 23, high: 28 },
    sharesOffered: 20000000,
    marketCap: 500000000,
    industry: 'Financial Technology',
    listingDate: '2024-12-30',
    exchange: 'NASDAQ',
    status: 'upcoming',
    description: 'Digital banking platform with AI-powered financial advisory services.',
    underwriters: ['Goldman Sachs', 'Deutsche Bank', 'Wells Fargo']
  },
  {
    id: '5',
    symbol: 'SPACEX2',
    companyName: 'Orbital Dynamics',
    ipoPrice: 35.00,
    priceRange: { low: 30, high: 40 },
    sharesOffered: 12000000,
    marketCap: 420000000,
    industry: 'Aerospace',
    listingDate: '2025-01-15',
    exchange: 'NYSE',
    status: 'upcoming',
    description: 'Small satellite launch services and space logistics solutions.',
    underwriters: ['Morgan Stanley', 'Credit Suisse', 'JPMorgan']
  }
];

export default function IPOTradingInterface() {
  const [selectedIPO, setSelectedIPO] = useState<IPOStock | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [quantity, setQuantity] = useState('');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'upcoming' | 'active' | 'closed'>('all');

  const handleIPOInterest = (ipo: IPOStock) => {
    setSelectedIPO(ipo);
    setIsTradeModalOpen(true);
  };

  const handleSubmitOrder = async () => {
    if (!selectedIPO || !quantity) return;
    
    setIsLoading(true);
    
    try {
      const orderData = {
        asset_symbol: selectedIPO.symbol,
        asset_type: 'ipo' as const,
        trade_type: 'buy' as const, // IPOs are typically buy orders
        order_type: orderType,
        quantity: parseInt(quantity),
        price: orderType === 'limit' ? parseFloat(limitPrice) : undefined,
        user_id: 'current_user' // This should come from auth context
      };

      const response = await fetch('/api/trading/trade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'IPO order execution failed');
      }

      // Show success message
      if (selectedIPO.status === 'upcoming') {
        alert(`Interest registered successfully!\n\n` +
              `You've expressed interest in ${result.trade.quantity} shares of ${result.trade.asset_name}\n` +
              `Estimated value: $${result.trade.total_amount.toFixed(2)}`);
      } else {
        alert(`IPO order executed successfully!\n\n` +
              `${result.trade.quantity} shares of ${result.trade.asset_name} at $${result.trade.price.toFixed(2)}\n` +
              `Total: $${result.trade.total_amount.toFixed(2)} (+ $${result.trade.fees.toFixed(2)} fees)`);
      }
      
      // Reset form
      setIsTradeModalOpen(false);
      setQuantity('');
      setLimitPrice('');
      setSelectedIPO(null);
      
      // Refresh page to update positions
      window.location.reload();
      
    } catch (error) {
      console.error('IPO order execution error:', error);
      alert(error instanceof Error ? error.message : 'Failed to execute IPO order');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredIPOs = filterStatus === 'all' ? ipoStocks : ipoStocks.filter(ipo => ipo.status === filterStatus);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'text-blue-400 bg-blue-400/20';
      case 'active': return 'text-green-400 bg-green-400/20';
      case 'closed': return 'text-slate-400 bg-slate-400/20';
      default: return 'text-slate-400 bg-slate-400/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* IPO Market Overview */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-white">IPO Market</h2>
          </div>
          
          <div className="flex gap-2">
            {(['all', 'upcoming', 'active', 'closed'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                  filterStatus === status
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Market Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">{ipoStocks.length}</div>
            <div className="text-xs text-slate-400">Available IPOs</div>
            <div className="text-sm text-green-400">+2 This Week</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">
              {ipoStocks.filter(ipo => ipo.status === 'upcoming').length}
            </div>
            <div className="text-xs text-slate-400">Upcoming IPOs</div>
            <div className="text-sm text-blue-400">Next 30 Days</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">$2.2B</div>
            <div className="text-xs text-slate-400">Total Market Cap</div>
            <div className="text-sm text-purple-400">Combined Value</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">+15.8%</div>
            <div className="text-xs text-slate-400">Avg Performance</div>
            <div className="text-sm text-green-400">YTD Active IPOs</div>
          </div>
        </div>

        {/* IPO List */}
        <div className="space-y-4">
          {filteredIPOs.map((ipo) => (
            <div key={ipo.id} className="bg-black/20 rounded-xl p-6 border border-white/5 hover:border-white/10 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{ipo.companyName}</h3>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-semibold text-purple-400">{ipo.symbol}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ipo.status)}`}>
                        {ipo.status.charAt(0).toUpperCase() + ipo.status.slice(1)}
                      </span>
                      <span className="text-slate-400 text-sm">{ipo.industry}</span>
                    </div>
                    <p className="text-slate-300 text-sm max-w-2xl">{ipo.description}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-xl font-bold text-white mb-1">
                    {ipo.status === 'active' && ipo.currentPrice ? 
                      formatPrice(ipo.currentPrice) : 
                      formatPrice(ipo.ipoPrice)
                    }
                  </div>
                  {ipo.status === 'active' && ipo.currentPrice && (
                    <div className="text-sm text-green-400">
                      +{(((ipo.currentPrice - ipo.ipoPrice) / ipo.ipoPrice) * 100).toFixed(1)}%
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Price Range</div>
                  <div className="text-white font-medium">
                    {formatPrice(ipo.priceRange.low)} - {formatPrice(ipo.priceRange.high)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Shares Offered</div>
                  <div className="text-white font-medium">
                    {(ipo.sharesOffered / 1000000).toFixed(1)}M
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Market Cap</div>
                  <div className="text-white font-medium">
                    {formatMarketCap(ipo.marketCap)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Listing Date</div>
                  <div className="text-white font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(ipo.listingDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Exchange:</span>
                  <span className="text-blue-400 font-medium">{ipo.exchange}</span>
                </div>
                
                <div className="flex gap-2">
                  {ipo.status === 'upcoming' ? (
                    <button
                      onClick={() => handleIPOInterest(ipo)}
                      className="flex items-center gap-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      <Star className="w-3 h-3" />
                      Express Interest
                    </button>
                  ) : ipo.status === 'active' ? (
                    <button
                      onClick={() => handleIPOInterest(ipo)}
                      className="flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                      Buy Now
                    </button>
                  ) : (
                    <button
                      disabled
                      className="flex items-center gap-1 px-4 py-2 bg-slate-600 text-slate-400 rounded-lg text-sm font-medium cursor-not-allowed"
                    >
                      <Clock className="w-3 h-3" />
                      Closed
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trading Modal */}
      {isTradeModalOpen && selectedIPO && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {selectedIPO.status === 'upcoming' ? 'Express Interest' : 'Buy'} {selectedIPO.symbol}
                </h3>
                <p className="text-sm text-slate-400">{selectedIPO.companyName}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">
                    {selectedIPO.status === 'active' ? 'Current Price' : 'IPO Price'}
                  </span>
                  <span className="text-white font-bold">
                    {formatPrice(selectedIPO.status === 'active' && selectedIPO.currentPrice ? 
                      selectedIPO.currentPrice : selectedIPO.ipoPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Price Range</span>
                  <span className="text-slate-400">
                    {formatPrice(selectedIPO.priceRange.low)} - {formatPrice(selectedIPO.priceRange.high)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Status</span>
                  <span className={`font-medium ${getStatusColor(selectedIPO.status)}`}>
                    {selectedIPO.status.charAt(0).toUpperCase() + selectedIPO.status.slice(1)}
                  </span>
                </div>
              </div>

              {selectedIPO.status !== 'closed' && (
                <>
                  {selectedIPO.status === 'active' && (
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
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Quantity (Shares)
                    </label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                      placeholder="Number of shares"
                      min="1"
                    />
                  </div>

                  {selectedIPO.status === 'active' && orderType === 'limit' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Limit Price
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={limitPrice}
                        onChange={(e) => setLimitPrice(e.target.value)}
                        className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
                        placeholder="Price per share"
                      />
                    </div>
                  )}

                  {quantity && (selectedIPO.status === 'upcoming' || orderType === 'market' || limitPrice) && (
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Estimated Total</span>
                        <span className="text-white font-bold">
                          {formatPrice(
                            parseInt(quantity) * (
                              selectedIPO.status === 'active' && orderType === 'limit' 
                                ? parseFloat(limitPrice)
                                : selectedIPO.status === 'active' && selectedIPO.currentPrice
                                ? selectedIPO.currentPrice
                                : selectedIPO.ipoPrice
                            )
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsTradeModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                {selectedIPO.status !== 'closed' && (
                  <button
                    onClick={handleSubmitOrder}
                    disabled={isLoading || !quantity || (selectedIPO.status === 'active' && orderType === 'limit' && !limitPrice)}
                    className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Processing...
                      </div>
                    ) : (
                      selectedIPO.status === 'upcoming' ? 'Express Interest' : 'Place Order'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
