import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Search, DollarSign, Eye } from 'lucide-react';
// import { useLanguage } from '../hooks/useLanguage';

interface ClientDeposit {
  id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  amount: number;
  currency: string;
  deposit_method: string;
  transaction_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  notes?: string;
  processed_at?: string;
  created_at: string;
  updated_at: string;
  client_balance?: number;
}

export default function DepositManagement() {
  // const { t } = useLanguage();
  const [deposits, setDeposits] = useState<ClientDeposit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [selectedDeposit, setSelectedDeposit] = useState<ClientDeposit | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [processingNotes, setProcessingNotes] = useState('');

  useEffect(() => {
    fetchDeposits();
  }, []);

  const fetchDeposits = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/client-deposits');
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

  const handleProcessDeposit = async (depositId: number, status: 'completed' | 'failed', notes: string) => {
    try {
      const response = await fetch(`/api/admin/client-deposits/${depositId}/process`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          notes,
          processed_at: new Date().toISOString()
        }),
      });

      if (response.ok) {
        await fetchDeposits();
        setShowConfirmModal(false);
        setSelectedDeposit(null);
        setProcessingNotes('');
      } else {
        throw new Error('Failed to process deposit');
      }
    } catch (error) {
      console.error('Error processing deposit:', error);
      alert('Failed to process deposit. Please try again.');
    }
  };

  const openConfirmModal = (deposit: ClientDeposit, action: 'approve' | 'reject') => {
    setSelectedDeposit(deposit);
    setActionType(action);
    setShowConfirmModal(true);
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
      bank_transfer: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      crypto: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      card: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      wire: 'bg-green-500/20 text-green-400 border-green-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[method as keyof typeof styles] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
        {method.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const filteredDeposits = deposits.filter(deposit => {
    const matchesSearch = 
      deposit.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deposit.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deposit.transaction_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || deposit.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || deposit.deposit_method === methodFilter;
    
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const totalPendingAmount = pendingDeposits.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h2 className="text-2xl font-bold text-white mb-6">Client Deposit Management</h2>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-slate-400">Pending</span>
            </div>
            <div className="text-lg font-bold text-yellow-400">{pendingDeposits.length}</div>
            <div className="text-xs text-slate-400">${totalPendingAmount.toLocaleString()}</div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-400">Completed</span>
            </div>
            <div className="text-lg font-bold text-green-400">
              {deposits.filter(d => d.status === 'completed').length}
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-4 h-4 text-red-400" />
              <span className="text-sm text-slate-400">Failed</span>
            </div>
            <div className="text-lg font-bold text-red-400">
              {deposits.filter(d => d.status === 'failed').length}
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-slate-400">Total Deposits</span>
            </div>
            <div className="text-lg font-bold text-white">{deposits.length}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by client name, email, or transaction ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Methods</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="crypto">Crypto</option>
            <option value="card">Card</option>
            <option value="wire">Wire</option>
          </select>
        </div>
      </div>

      {/* Deposits Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading deposits...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Client</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Amount</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Method</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Transaction ID</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                  <th className="text-right py-3 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeposits.map((deposit) => (
                  <tr key={deposit.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4">
                      <div>
                        <div className="font-semibold text-white">{deposit.user_name || 'Unknown'}</div>
                        <div className="text-sm text-slate-400">{deposit.user_email}</div>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="font-medium text-green-400">
                        {deposit.amount.toLocaleString()} {deposit.currency}
                      </div>
                      {deposit.client_balance !== undefined && (
                        <div className="text-xs text-slate-400">
                          Balance: ${deposit.client_balance.toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="py-4">
                      {getMethodBadge(deposit.deposit_method)}
                    </td>
                    <td className="py-4">
                      <div className="text-slate-300 font-mono text-sm">
                        {deposit.transaction_id || 'N/A'}
                      </div>
                    </td>
                    <td className="py-4">
                      {getStatusBadge(deposit.status)}
                    </td>
                    <td className="py-4 text-slate-300 text-sm">
                      <div>{new Date(deposit.created_at).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-400">
                        {new Date(deposit.created_at).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setSelectedDeposit(deposit);
                            setShowDetailsModal(true);
                          }}
                          className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 p-2 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {deposit.status === 'pending' && (
                          <>
                            <button
                              onClick={() => openConfirmModal(deposit, 'approve')}
                              className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openConfirmModal(deposit, 'reject')}
                              className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredDeposits.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <DollarSign className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Deposits Found</h3>
                <p className="text-slate-400">No deposits match your current filters.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedDeposit && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-2xl border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6">Deposit Details</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400">Client Name</label>
                  <div className="text-white font-medium">{selectedDeposit.user_name || 'Unknown'}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Client Email</label>
                  <div className="text-white">{selectedDeposit.user_email}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Amount</label>
                  <div className="text-green-400 font-bold text-lg">
                    {selectedDeposit.amount.toLocaleString()} {selectedDeposit.currency}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Method</label>
                  <div>{getMethodBadge(selectedDeposit.deposit_method)}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Transaction ID</label>
                  <div className="text-white font-mono">{selectedDeposit.transaction_id || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Status</label>
                  <div>{getStatusBadge(selectedDeposit.status)}</div>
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

      {/* Confirmation Modal */}
      {showConfirmModal && selectedDeposit && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-white/10">
            <h3 className="text-xl font-bold text-white mb-4">
              {actionType === 'approve' ? 'Approve Deposit' : 'Reject Deposit'}
            </h3>

            <div className="mb-4">
              <p className="text-slate-300 mb-2">
                Are you sure you want to {actionType} this deposit of{' '}
                <span className="font-bold text-green-400">
                  {selectedDeposit.amount.toLocaleString()} {selectedDeposit.currency}
                </span>{' '}
                from <span className="font-bold">{selectedDeposit.user_name || selectedDeposit.user_email}</span>?
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Processing Notes {actionType === 'reject' ? '(Required)' : '(Optional)'}
              </label>
              <textarea
                value={processingNotes}
                onChange={(e) => setProcessingNotes(e.target.value)}
                className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder={`Enter ${actionType === 'approve' ? 'approval' : 'rejection'} notes...`}
                required={actionType === 'reject'}
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  if (actionType === 'reject' && !processingNotes.trim()) {
                    alert('Please provide rejection notes.');
                    return;
                  }
                  handleProcessDeposit(
                    selectedDeposit.id,
                    actionType === 'approve' ? 'completed' : 'failed',
                    processingNotes
                  );
                }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  actionType === 'approve'
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {actionType === 'approve' ? 'Approve' : 'Reject'}
              </button>
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setProcessingNotes('');
                }}
                className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
