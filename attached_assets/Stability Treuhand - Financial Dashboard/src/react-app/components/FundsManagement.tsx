import { useState, useEffect } from 'react';
import { Plus, TrendingUp, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import AddFundsModal from './AddFundsModal';

interface DepositRecord {
  id: number;
  amount: number;
  currency: string;
  deposit_method: string;
  transaction_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  notes?: string;
  processed_at?: string;
  created_at: string;
  updated_at: string;
}

interface BalanceInfo {
  cash_balance: number;
  available_balance: number;
  portfolio_value: number;
  total_equity: number;
  currency: string;
}

export default function FundsManagement() {
  const [showAddFundsModal, setShowAddFundsModal] = useState(false);
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);
  const [balance, setBalance] = useState<BalanceInfo>({
    cash_balance: 0,
    available_balance: 0,
    portfolio_value: 0,
    total_equity: 0,
    currency: 'USD'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDeposit, setSelectedDeposit] = useState<DepositRecord | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchUserBalance();
    fetchUserDeposits();
  }, []);

  const fetchUserBalance = async () => {
    try {
      const response = await fetch('/api/client/balance');
      if (response.ok) {
        const data = await response.json();
        setBalance(data);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const fetchUserDeposits = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/client/deposits');
      if (response.ok) {
        const data = await response.json();
        setDeposits(data);
      }
    } catch (error) {
      console.error('Error fetching deposits:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-gray-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      failed: 'bg-red-500/20 text-red-400 border-red-500/30',
      cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getMethodBadge = (method: string) => {
    const styles = {
      bank_wire: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      credit_card: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      crypto: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      bank_transfer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      card: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      wire: 'bg-green-500/20 text-green-400 border-green-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[method as keyof typeof styles] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
        {method.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const completedDeposits = deposits.filter(d => d.status === 'completed');
  const totalDeposited = completedDeposits.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="space-y-6">
      {/* Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Available Balance</p>
              <p className="text-xl font-bold text-green-400">
                ${balance.available_balance.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <ArrowUpRight className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Portfolio Value</p>
              <p className="text-xl font-bold text-blue-400">
                ${balance.portfolio_value.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Total Equity</p>
              <p className="text-xl font-bold text-purple-400">
                ${balance.total_equity.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <button
            onClick={() => setShowAddFundsModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-4 rounded-xl font-medium transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Funds
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4">Deposit Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-slate-400">Pending Deposits</span>
            </div>
            <div className="text-lg font-bold text-yellow-400">{pendingDeposits.length}</div>
            <div className="text-xs text-slate-400">
              ${pendingDeposits.reduce((sum, d) => sum + d.amount, 0).toLocaleString()}
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-400">Completed</span>
            </div>
            <div className="text-lg font-bold text-green-400">{completedDeposits.length}</div>
            <div className="text-xs text-slate-400">${totalDeposited.toLocaleString()}</div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowDownRight className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-slate-400">Total Deposits</span>
            </div>
            <div className="text-lg font-bold text-white">{deposits.length}</div>
            <div className="text-xs text-slate-400">All time</div>
          </div>
        </div>
      </div>

      {/* Recent Deposits */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-6">Recent Deposits</h3>
        
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading deposits...</p>
          </div>
        ) : deposits.length === 0 ? (
          <div className="text-center py-12">
            <ArrowDownRight className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-white mb-2">No Deposits Yet</h4>
            <p className="text-slate-400 mb-4">Add funds to your account to start trading</p>
            <button
              onClick={() => setShowAddFundsModal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2 px-6 rounded-lg font-medium transition-all"
            >
              Add Your First Deposit
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Amount</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Method</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Transaction ID</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deposits.map((deposit) => (
                  <tr key={deposit.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4">
                      <div className="text-white">{new Date(deposit.created_at).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-400">
                        {new Date(deposit.created_at).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="font-medium text-green-400">
                        ${deposit.amount.toLocaleString()} {deposit.currency}
                      </div>
                    </td>
                    <td className="py-4">
                      {getMethodBadge(deposit.deposit_method)}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(deposit.status)}
                        {getStatusBadge(deposit.status)}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="text-slate-300 font-mono text-sm">
                        {deposit.transaction_id || 'N/A'}
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedDeposit(deposit);
                          setShowDetailsModal(true);
                        }}
                        className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 p-2 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Funds Modal */}
      <AddFundsModal
        isOpen={showAddFundsModal}
        onClose={() => setShowAddFundsModal(false)}
        userBalance={balance.available_balance}
      />

      {/* Deposit Details Modal */}
      {showDetailsModal && selectedDeposit && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-2xl border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6">Deposit Details</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400">Amount</label>
                  <div className="text-green-400 font-bold text-lg">
                    ${selectedDeposit.amount.toLocaleString()} {selectedDeposit.currency}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Payment Method</label>
                  <div>{getMethodBadge(selectedDeposit.deposit_method)}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Status</label>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(selectedDeposit.status)}
                    {getStatusBadge(selectedDeposit.status)}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Transaction ID</label>
                  <div className="text-white font-mono">{selectedDeposit.transaction_id || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Created At</label>
                  <div className="text-white">{new Date(selectedDeposit.created_at).toLocaleString()}</div>
                </div>
                {selectedDeposit.processed_at && (
                  <div>
                    <label className="text-sm text-slate-400">Processed At</label>
                    <div className="text-white">{new Date(selectedDeposit.processed_at).toLocaleString()}</div>
                  </div>
                )}
              </div>

              {selectedDeposit.notes && (
                <div>
                  <label className="text-sm text-slate-400">Notes</label>
                  <div className="text-white bg-black/25 p-3 rounded-lg mt-1">
                    {selectedDeposit.notes}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
