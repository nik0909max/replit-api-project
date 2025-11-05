import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3 } from 'lucide-react';

interface Position {
  id: number;
  asset_symbol: string;
  asset_name: string;
  asset_type: string;
  quantity: number;
  average_price: number;
  current_price: number;
  market_value: number;
  unrealized_pnl: number;
  position_type: string;
}

interface Balance {
  cash_balance: number;
  available_balance: number;
  portfolio_value: number;
  total_equity: number;
  currency: string;
}

interface Trade {
  id: number;
  asset_symbol: string;
  asset_name: string;
  trade_type: string;
  quantity: number;
  execution_price: number;
  total_amount: number;
  fees: number;
  status: string;
  filled_at: string;
}

export default function ClientPortfolioOverview() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      const [positionsRes, balanceRes, tradesRes] = await Promise.all([
        fetch('/api/client/positions'),
        fetch('/api/client/balance'),
        fetch('/api/client/trades?limit=10')
      ]);

      if (positionsRes.ok) {
        const positionsData = await positionsRes.json();
        setPositions(positionsData);
      }

      if (balanceRes.ok) {
        const balanceData = await balanceRes.json();
        setBalance(balanceData);
      }

      if (tradesRes.ok) {
        const tradesData = await tradesRes.json();
        setRecentTrades(tradesData);
      }
    } catch (error) {
      console.error('Error fetching portfolio data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalUnrealizedPnl = positions.reduce((sum, pos) => sum + (pos.unrealized_pnl || 0), 0);
  const totalPnlPercent = balance?.portfolio_value ? (totalUnrealizedPnl / balance.portfolio_value) * 100 : 0;

  if (isLoading) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-teal-400 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <PieChart className="w-6 h-6 text-teal-400" />
          <h2 className="text-xl font-bold text-white">Portfolio Overview</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span className="text-xs text-slate-400">Total Equity</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatCurrency(balance?.total_equity || 0)}
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-slate-400">Cash Balance</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatCurrency(balance?.cash_balance || 0)}
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-slate-400">Portfolio Value</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatCurrency(balance?.portfolio_value || 0)}
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              {totalUnrealizedPnl >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              <span className="text-xs text-slate-400">Unrealized P&L</span>
            </div>
            <div className={`text-2xl font-bold ${totalUnrealizedPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrency(totalUnrealizedPnl)}
              <span className="text-sm ml-1">
                ({totalPnlPercent >= 0 ? '+' : ''}{totalPnlPercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Current Positions */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4">Current Positions</h3>
        
        {positions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">No positions found. Start trading to see your holdings here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Asset</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Quantity</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Avg. Price</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Current Price</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Market Value</th>
                  <th className="text-left py-3 text-slate-400 font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position) => (
                  <tr key={position.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3">
                      <div>
                        <div className="font-medium text-white">{position.asset_symbol}</div>
                        <div className="text-xs text-slate-400">{position.asset_name}</div>
                        <div className="text-xs text-blue-400 capitalize">{position.asset_type}</div>
                      </div>
                    </td>
                    <td className="py-3 text-white">{position.quantity.toFixed(2)}</td>
                    <td className="py-3 text-white">{formatCurrency(position.average_price)}</td>
                    <td className="py-3 text-white">{formatCurrency(position.current_price)}</td>
                    <td className="py-3 text-white">{formatCurrency(position.market_value)}</td>
                    <td className="py-3">
                      <div className={`font-medium ${position.unrealized_pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {formatCurrency(position.unrealized_pnl)}
                        <div className="text-xs">
                          ({position.unrealized_pnl >= 0 ? '+' : ''}
                          {((position.unrealized_pnl / (position.average_price * position.quantity)) * 100).toFixed(2)}%)
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Trades */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4">Recent Trades</h3>
        
        {recentTrades.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">No recent trades found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTrades.slice(0, 5).map((trade) => (
              <div key={trade.id} className="bg-black/20 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      trade.trade_type === 'buy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {trade.trade_type === 'buy' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-medium text-white">
                        {trade.trade_type.toUpperCase()} {trade.quantity} {trade.asset_symbol}
                      </div>
                      <div className="text-xs text-slate-400">{trade.asset_name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-white">
                      {formatCurrency(trade.execution_price)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {formatDate(trade.filled_at)}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                  <span className="text-xs text-slate-400">
                    Total: {formatCurrency(trade.total_amount)} (Fees: {formatCurrency(trade.fees)})
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    trade.status === 'filled' ? 'bg-green-500/20 text-green-400' : 
                    trade.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {trade.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
