import { useState, useEffect } from 'react';
import { Activity, Search, Download, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';

interface AssetTransaction {
  id: number;
  transaction_type: string;
  asset_id: number;
  from_investor_id?: number;
  to_investor_id?: number;
  quantity: number;
  price_per_token: number;
  total_amount: number;
  transaction_fee: number;
  status: 'pending' | 'completed' | 'failed';
  transaction_hash?: string;
  processed_at?: string;
  created_at: string;
  // Related data
  asset_name?: string;
  asset_symbol?: string;
  from_investor_name?: string;
  to_investor_name?: string;
}

export default function TransactionsManagement() {
  const [transactions, setTransactions] = useState<AssetTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<AssetTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState<AssetTransaction | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, statusFilter, typeFilter]);

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/transactions');
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      const raw = await response.json();
      const arrRaw = Array.isArray(raw) ? raw : (Array.isArray((raw as { data?: unknown[] })?.data) ? (raw as { data: unknown[] }).data : []);
      const arr: unknown[] = arrRaw as unknown[];

      const normalized: AssetTransaction[] = arr.map((item): AssetTransaction => {
        const it = item as Record<string, unknown>;
        if (it && typeof it.transaction_type === 'string' && typeof it.total_amount === 'number') {
          return it as unknown as AssetTransaction;
        }
        const qty = Number(it?.quantity ?? it?.amount ?? 0) || 0;
        const price = Number(it?.price_per_token ?? it?.price ?? 0) || 0;
        const total = Number(it?.total_amount ?? it?.total ?? qty * price) || 0;
        const createdAt = String(it?.created_at ?? new Date().toISOString());
        const status = String(it?.status ?? 'pending').toLowerCase();
        return {
          id: Number(it?.id ?? Date.now()),
          transaction_type: String(it?.transaction_type ?? it?.type ?? 'purchase'),
          asset_id: Number(it?.asset_id ?? 0),
          from_investor_id: (it?.from_investor_id as number | undefined) ?? undefined,
          to_investor_id: (it?.to_investor_id as number | undefined) ?? undefined,
          quantity: qty,
          price_per_token: price,
          total_amount: total,
          transaction_fee: Number(it?.transaction_fee ?? 0),
          status: (status === 'completed' || status === 'failed' || status === 'pending') ? (status as AssetTransaction['status']) : 'pending',
          transaction_hash: it?.transaction_hash as string | undefined,
          processed_at: it?.processed_at as string | undefined,
          created_at: createdAt,
          asset_name: String(it?.asset_name ?? ''),
          asset_symbol: String((it?.asset_symbol ?? (it as Record<string, unknown>)['asset'] ?? '') as string),
          from_investor_name: it?.from_investor_name as string | undefined,
          to_investor_name: it?.to_investor_name as string | undefined,
        };
      });

      setTransactions(normalized);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.asset_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.asset_symbol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.transaction_hash?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.from_investor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.to_investor_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(tx => tx.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.transaction_type === typeFilter);
    }

    setFilteredTransactions(filtered);
  };

  const updateTransactionStatus = async (id: number, status: 'completed' | 'failed') => {
    try {
      const response = await fetch(`/api/admin/transactions/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        await fetchTransactions();
      } else {
        throw new Error('Failed to update transaction');
      }
    } catch (error) {
      console.error('Error updating transaction:', error);
      alert('Failed to update transaction. Please try again.');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      failed: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTypeBadge = (type?: string) => {
    const styles = {
      purchase: 'bg-blue-500/20 text-blue-400',
      sale: 'bg-orange-500/20 text-orange-400',
      transfer: 'bg-purple-500/20 text-purple-400',
      dividend: 'bg-green-500/20 text-green-400'
    };
    
    const t = (type || 'purchase');
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[t as keyof typeof styles] || 'bg-gray-500/20 text-gray-400'}`}>
        {t.charAt(0).toUpperCase() + t.slice(1)}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const exportTransactions = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "ID,Date,Type,Asset,Quantity,Price,Total,Fee,Status,Hash\n"
      + filteredTransactions.map(tx => [
          tx.id,
          new Date(tx.created_at).toLocaleDateString(),
          tx.transaction_type,
          tx.asset_symbol,
          tx.quantity,
          tx.price_per_token,
          tx.total_amount,
          tx.transaction_fee,
          tx.status,
          tx.transaction_hash || ''
        ].join(',')).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalTransactionVolume = filteredTransactions.reduce((sum, tx) => sum + tx.total_amount, 0);
  const totalFees = filteredTransactions.reduce((sum, tx) => sum + tx.transaction_fee, 0);

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-orange-400" />
          <h2 className="text-xl font-bold text-white">Transaction Management</h2>
        </div>
        <button
          onClick={exportTransactions}
          className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{transactions.length}</div>
          <div className="text-sm text-slate-400">Total Transactions</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">
            {transactions.filter(tx => tx.status === 'completed').length}
          </div>
          <div className="text-sm text-slate-400">Completed</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-orange-400">
            {formatCurrency(totalTransactionVolume)}
          </div>
          <div className="text-sm text-slate-400">Total Volume</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-purple-400">
            {formatCurrency(totalFees)}
          </div>
          <div className="text-sm text-slate-400">Total Fees</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="all">All Types</option>
          <option value="purchase">Purchase</option>
          <option value="sale">Sale</option>
          <option value="transfer">Transfer</option>
          <option value="dividend">Dividend</option>
        </select>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading transactions...</p>
        </div>
      )}

      {/* Transactions Table */}
      {!isLoading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">ID</th>
                <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                <th className="text-left py-3 text-slate-400 font-medium">Type</th>
                <th className="text-left py-3 text-slate-400 font-medium">Asset</th>
                <th className="text-right py-3 text-slate-400 font-medium">Quantity</th>
                <th className="text-right py-3 text-slate-400 font-medium">Price</th>
                <th className="text-right py-3 text-slate-400 font-medium">Total</th>
                <th className="text-center py-3 text-slate-400 font-medium">Status</th>
                <th className="text-center py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 text-slate-300 font-mono text-sm">#{transaction.id}</td>
                  <td className="py-4 text-slate-300 text-sm">
                    {new Date(transaction.created_at).toLocaleDateString()}
                    <div className="text-xs text-slate-500">
                      {new Date(transaction.created_at).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="py-4">
                    {getTypeBadge(transaction.transaction_type)}
                  </td>
                  <td className="py-4">
                    <div>
                      <div className="font-semibold text-white">{transaction.asset_symbol}</div>
                      <div className="text-sm text-slate-400">{transaction.asset_name}</div>
                    </div>
                  </td>
                  <td className="py-4 text-right text-white font-medium">
                    {Number(transaction.quantity || 0).toLocaleString()}
                  </td>
                  <td className="py-4 text-right text-slate-300">
                    {formatCurrency(Number(transaction.price_per_token || 0))}
                  </td>
                  <td className="py-4 text-right">
                    <div className="font-semibold text-white">
                      {formatCurrency(Number(transaction.total_amount || 0))}
                    </div>
                    {transaction.transaction_fee > 0 && (
                      <div className="text-xs text-slate-400">
                        Fee: {formatCurrency(Number(transaction.transaction_fee || 0))}
                      </div>
                    )}
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {getStatusIcon(transaction.status)}
                      {getStatusBadge(transaction.status)}
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex justify-center gap-2">
                      {transaction.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateTransactionStatus(transaction.id, 'completed')}
                            className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateTransactionStatus(transaction.id, 'failed')}
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          setSelectedTransaction(transaction);
                          setIsDetailsModalOpen(true);
                        }}
                        className="bg-orange-600/20 hover:bg-orange-600/40 text-orange-400 px-3 py-1 rounded text-sm transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredTransactions.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Activity className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Transactions Found</h3>
          <p className="text-slate-400">Try adjusting your search filters.</p>
        </div>
      )}

      {/* Transaction Details Modal */}
      {isDetailsModalOpen && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Transaction Details</h2>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Transaction Info */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Transaction Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Transaction ID</label>
                    <div className="text-white font-mono">#{selectedTransaction.id}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Type</label>
                    <div>{getTypeBadge(selectedTransaction.transaction_type)}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Status</label>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(selectedTransaction.status)}
                      {getStatusBadge(selectedTransaction.status)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Created</label>
                    <div className="text-white">
                      {new Date(selectedTransaction.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Asset Information */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Asset Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Asset Symbol</label>
                    <div className="text-white font-semibold">{selectedTransaction.asset_symbol}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Asset Name</label>
                    <div className="text-white">{selectedTransaction.asset_name}</div>
                  </div>
                </div>
              </div>

              {/* Financial Details */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Financial Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Quantity</label>
                    <div className="text-xl font-bold text-white">
                      {Number(selectedTransaction.quantity || 0).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Price per Token</label>
                    <div className="text-xl font-bold text-white">
                      {formatCurrency(Number(selectedTransaction.price_per_token || 0))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Total Amount</label>
                    <div className="text-xl font-bold text-orange-400">
                      {formatCurrency(Number(selectedTransaction.total_amount || 0))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Transaction Fee</label>
                    <div className="text-xl font-bold text-purple-400">
                      {formatCurrency(Number(selectedTransaction.transaction_fee || 0))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Blockchain Information */}
              {selectedTransaction.transaction_hash && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Blockchain Information</h3>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Transaction Hash</label>
                    <div className="text-white font-mono text-sm break-all bg-black/20 p-3 rounded-lg">
                      {selectedTransaction.transaction_hash}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
