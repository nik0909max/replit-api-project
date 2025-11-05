import { useState } from 'react';
import { TrendingUp, Search, TrendingDown } from 'lucide-react';
import { useStocks } from '../hooks/useStocks';

export default function ClientStockManagement() {
  const { stocks, isLoading: stocksLoading, error } = useStocks();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterExchange, setFilterExchange] = useState('all');
  const [selectedStock, setSelectedStock] = useState<ReturnType<typeof useStocks>['stocks'][number] | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');
  const [isTradeLoading, setIsTradeLoading] = useState(false);

  const exchanges = ['NASDAQ', 'NYSE', 'LSE', 'XETRA', 'SIX', 'Euronext', 'TSX', 'ASX'];

  // Filter out stocks hidden from clients
  const clientStocks = stocks.filter(stock => !stock.is_hidden_from_clients);

  const filteredStocks = clientStocks.filter(stock => {
    const matchesSearch = stock.stock_symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         stock.stock_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (stock.company_name && stock.company_name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesExchange = filterExchange === 'all' || stock.exchange === filterExchange;
    return matchesSearch && matchesExchange;
  });

  const formatPrice = (price: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toString();
  };

  const handleTrade = (stock: ReturnType<typeof useStocks>['stocks'][number], type: 'buy' | 'sell') => {
    setSelectedStock(stock);
    setTradeType(type);
    setIsTradeModalOpen(true);
  };

  const handleSubmitTrade = async () => {
    if (!selectedStock || !quantity) return;
    
    setIsTradeLoading(true);
    
    try {
      const tradeData = {
        asset_symbol: selectedStock.stock_symbol,
        asset_type: 'stock' as const,
        trade_type: tradeType,
        order_type: orderType,
        quantity: parseFloat(quantity),
        price: orderType === 'limit' ? parseFloat(limitPrice) : undefined,
        user_id: 'current_user' // This should come from auth context
      };

      const response = await fetch('/api/trading/trade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tradeData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Trade execution failed');
      }

      // Show success message
      alert(`${tradeType.toUpperCase()} order executed successfully!\n\n` +
            `${result.trade.quantity} shares of ${result.trade.asset_name} at $${result.trade.price.toFixed(2)}\n` +
            `Total: $${result.trade.total_amount.toFixed(2)} (+ $${result.trade.fees.toFixed(2)} fees)`);
      
      // Reset form and close modal
      setIsTradeModalOpen(false);
      setQuantity('');
      setLimitPrice('');
      setSelectedStock(null);
      
      // Refresh page to update positions
      window.location.reload();
      
    } catch (error) {
      console.error('Trade execution error:', error);
      alert(error instanceof Error ? error.message : 'Failed to execute trade');
    } finally {
      setIsTradeLoading(false);
    }
  };

  if (stocksLoading) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-teal-400" />
          <div>
            <h2 className="text-xl font-bold text-white">Stock Trading</h2>
            <p className="text-sm text-slate-400">Buy and sell stocks</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search stocks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400"
          />
        </div>
        <select
          value={filterExchange}
          onChange={(e) => setFilterExchange(e.target.value)}
          className="px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white"
        >
          <option value="all">All Exchanges</option>
          {exchanges.map(exchange => (
            <option key={exchange} value={exchange}>{exchange}</option>
          ))}
        </select>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white mb-1">{clientStocks.length}</div>
          <div className="text-xs text-slate-400">Available Stocks</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400 mb-1">
            {clientStocks.filter(s => (s.daily_change || 0) > 0).length}
          </div>
          <div className="text-xs text-slate-400">Gainers</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-400 mb-1">
            {clientStocks.filter(s => (s.daily_change || 0) < 0).length}
          </div>
          <div className="text-xs text-slate-400">Losers</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-400 mb-1">
            {new Set(clientStocks.map(s => s.exchange)).size}
          </div>
          <div className="text-xs text-slate-400">Exchanges</div>
        </div>
      </div>

      {/* Stocks Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Symbol</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Company</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Price</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Change</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Volume</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Exchange</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStocks.map((stock) => (
              <tr key={stock.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="py-3 px-4">
                  <span className="font-bold text-white">{stock.stock_symbol}</span>
                </td>
                <td className="py-3 px-4">
                  <div>
                    <div className="text-white font-medium">{stock.stock_name}</div>
                    {stock.company_name && (
                      <div className="text-xs text-slate-400">{stock.company_name}</div>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-white font-medium">
                  {formatPrice(stock.current_price, stock.currency)}
                </td>
                <td className="py-3 px-4">
                  <div className={`flex items-center gap-1 ${
                    (stock.daily_change || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {(stock.daily_change || 0) >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>{(stock.daily_change || 0) >= 0 ? '+' : ''}{(stock.daily_change || 0).toFixed(2)}</span>
                    <span>({(stock.daily_change_percent || 0).toFixed(2)}%)</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-300">
                  {stock.volume ? formatNumber(stock.volume) : 'N/A'}
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">
                    {stock.exchange || 'N/A'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTrade(stock, 'buy')}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Buy
                    </button>
                    <button
                      onClick={() => handleTrade(stock, 'sell')}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Sell
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trading Modal */}
      {isTradeModalOpen && selectedStock && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-6">
              {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedStock.stock_symbol}
            </h3>
            
            <div className="space-y-4">
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Current Price</span>
                  <span className="text-white font-bold">
                    {formatPrice(selectedStock.current_price, selectedStock.currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Change</span>
                  <span className={`font-medium ${
                    (selectedStock.daily_change || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {(selectedStock.daily_change || 0) >= 0 ? '+' : ''}
                    {(selectedStock.daily_change || 0).toFixed(2)} 
                    ({(selectedStock.daily_change_percent || 0).toFixed(2)}%)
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
                  Quantity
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

              {orderType === 'limit' && (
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

              {quantity && (orderType === 'market' || limitPrice) && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Estimated Total</span>
                    <span className="text-white font-bold">
                      {formatPrice(
                        parseFloat(quantity) * (orderType === 'limit' ? parseFloat(limitPrice) : selectedStock.current_price),
                        selectedStock.currency
                      )}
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
                  disabled={isTradeLoading || !quantity || (orderType === 'limit' && !limitPrice)}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                    tradeType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {isTradeLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    `${tradeType === 'buy' ? 'Buy' : 'Sell'} ${selectedStock.stock_symbol}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
