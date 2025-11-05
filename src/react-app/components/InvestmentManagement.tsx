import { useState, useEffect } from 'react';
import { 
  TrendingUp, DollarSign, Trash2, AlertTriangle, 
  CheckCircle, XCircle, Clock, Search, BarChart3 
} from 'lucide-react';

interface Investment {
  id: number;
  transaction_type: string;
  asset_id: number;
  from_investor_id?: number;
  to_investor_id?: number;
  quantity: number;
  price_per_token: number;
  total_amount: number;
  transaction_fee: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  transaction_hash?: string;
  processed_at?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  asset_name?: string;
  asset_symbol?: string;
  investor_name?: string;
  investor_email?: string;
}

interface InvestmentStats {
  totalInvestments: number;
  totalValue: number;
  completedInvestments: number;
  pendingInvestments: number;
  failedInvestments: number;
  averageInvestment: number;
}

export default function InvestmentManagement() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [filteredInvestments, setFilteredInvestments] = useState<Investment[]>([]);
  const [stats, setStats] = useState<InvestmentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [investmentToDelete, setInvestmentToDelete] = useState<Investment | null>(null);
  const [selectedInvestments, setSelectedInvestments] = useState<number[]>([]);

  useEffect(() => {
    fetchInvestments();
  }, []);

  useEffect(() => {
    filterInvestments();
    calculateStats();
  }, [investments, searchTerm, statusFilter, typeFilter]);

  const fetchInvestments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/investments');
      if (!response.ok) {
        throw new Error('Failed to fetch investments');
      }
      const raw = await response.json();
      const arr: unknown[] = Array.isArray(raw) ? raw : (Array.isArray((raw as { data?: unknown[] })?.data) ? (raw as { data: unknown[] }).data : []);

      // Normalize backend shapes to our Investment shape
      const normalized: Investment[] = arr.map((item: unknown): Investment => {
        const it = item as Record<string, unknown>;
        // If already in expected shape, keep it
        if (typeof (it.total_amount) === 'number' && it.transaction_type) {
          return it as unknown as Investment;
        }
        const amount = Number(it.total_amount ?? it.investment_amount ?? 0) || 0;
        const createdAt = String(it.created_at ?? new Date().toISOString());
        return {
          id: Number(it.id ?? Date.now()),
          transaction_type: String(it.transaction_type ?? 'purchase'),
          asset_id: Number(it.asset_id ?? 0),
          from_investor_id: undefined,
          to_investor_id: undefined,
          quantity: Number(it.quantity ?? 1),
          price_per_token: Number((it as Record<string, unknown>)?.price_per_token ?? amount ?? 0),
          total_amount: amount,
          transaction_fee: Number((it as Record<string, unknown>)?.transaction_fee ?? 0),
          status: ((): Investment['status'] => {
            const s = String(it.status ?? 'pending').toLowerCase();
            if (s === 'completed' || s === 'failed' || s === 'cancelled' || s === 'pending') return s as Investment['status'];
            // map generic statuses
            if (s === 'active' || s === 'approved') return 'completed';
            if (s === 'rejected') return 'failed';
            return 'pending';
          })(),
          transaction_hash: (it as Record<string, unknown>)?.transaction_hash as string | undefined,
          processed_at: (it as Record<string, unknown>)?.processed_at as string | undefined,
          created_at: createdAt,
          updated_at: String((it as Record<string, unknown>)?.updated_at ?? createdAt),
          asset_name: String((it as Record<string, unknown>)?.asset_name ?? ''),
          asset_symbol: String((it as Record<string, unknown>)?.asset_symbol ?? ''),
          investor_name: String((it as Record<string, unknown>)?.investor_name ?? [it.first_name, it.last_name].filter(Boolean).join(' ')),
          investor_email: String((it as Record<string, unknown>)?.investor_email ?? (it as Record<string, unknown>)?.email ?? ''),
        };
      });

      setInvestments(normalized);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch investments');
    } finally {
      setIsLoading(false);
    }
  };

  const filterInvestments = () => {
    let filtered = [...investments];

    if (searchTerm) {
      filtered = filtered.filter(investment => 
        investment.asset_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investment.asset_symbol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investment.investor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investment.investor_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investment.transaction_hash?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(investment => investment.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(investment => investment.transaction_type === typeFilter);
    }

    setFilteredInvestments(filtered);
  };

  const calculateStats = () => {
    const totalInvestments = investments.length;
    const totalValue = investments.reduce((sum, inv) => sum + Number(inv.total_amount || 0), 0);
    const completedInvestments = investments.filter(inv => inv.status === 'completed').length;
    const pendingInvestments = investments.filter(inv => inv.status === 'pending').length;
    const failedInvestments = investments.filter(inv => inv.status === 'failed').length;
    const averageInvestment = totalInvestments > 0 ? totalValue / totalInvestments : 0;

    setStats({
      totalInvestments,
      totalValue,
      completedInvestments,
      pendingInvestments,
      failedInvestments,
      averageInvestment
    });
  };

  const updateInvestmentStatus = async (investmentId: number, status: string) => {
    try {
      const response = await fetch(`/api/admin/investments/${investmentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update investment status');
      }

      await fetchInvestments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update investment status');
    }
  };

  const deleteInvestment = async (investmentId: number) => {
    try {
      const response = await fetch(`/api/admin/investments/${investmentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete investment');
      }

      await fetchInvestments();
      setShowDeleteModal(false);
      setInvestmentToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete investment');
    }
  };

  const bulkDeleteInvestments = async (investmentIds: number[]) => {
    try {
      const response = await fetch('/api/admin/bulk-delete-investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ investment_ids: investmentIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to bulk delete investments');
      }

      await fetchInvestments();
      setSelectedInvestments([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to bulk delete investments');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      failed: 'bg-red-500/20 text-red-400 border-red-500/30',
      cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'failed':
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'purchase':
        return 'text-green-400';
      case 'sale':
        return 'text-red-400';
      case 'transfer':
        return 'text-blue-400';
      default:
        return 'text-slate-400';
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading investments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-6 h-6 text-green-400" />
          <h2 className="text-2xl font-bold text-white">Investment Management</h2>
        </div>
        <p className="text-slate-300">
          Monitor and manage all investment transactions and holdings.
        </p>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-4">
          {selectedInvestments.length > 0 && (
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete ${selectedInvestments.length} selected investments?`)) {
                  bulkDeleteInvestments(selectedInvestments);
                }
              }}
              className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedInvestments.length})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-400">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Investment Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-slate-400">Total Investments</span>
            </div>
            <div className="text-2xl font-bold text-white">{stats.totalInvestments}</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <DollarSign className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Total Value</span>
            </div>
            <div className="text-2xl font-bold text-green-400">
              ${stats.totalValue.toLocaleString()}
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Completed</span>
            </div>
            <div className="text-2xl font-bold text-green-400">{stats.completedInvestments}</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-slate-400">Pending</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">{stats.pendingInvestments}</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm text-slate-400">Failed</span>
            </div>
            <div className="text-2xl font-bold text-red-400">{stats.failedInvestments}</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Average Investment</span>
            </div>
            <div className="text-2xl font-bold text-purple-400">
              ${stats.averageInvestment.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search investments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Types</option>
            <option value="purchase">Purchase</option>
            <option value="sale">Sale</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>
      </div>

      {/* Investments Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">
                  <input
                    type="checkbox"
                    checked={selectedInvestments.length === filteredInvestments.length && filteredInvestments.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedInvestments(filteredInvestments.map(inv => inv.id));
                      } else {
                        setSelectedInvestments([]);
                      }
                    }}
                    className="rounded border-white/20 bg-black/25 text-green-500 focus:ring-green-500"
                  />
                </th>
                <th className="text-left py-3 text-slate-400 font-medium">Transaction</th>
                <th className="text-left py-3 text-slate-400 font-medium">Asset</th>
                <th className="text-left py-3 text-slate-400 font-medium">Investor</th>
                <th className="text-left py-3 text-slate-400 font-medium">Amount</th>
                <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                <th className="text-right py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvestments.map((investment) => (
                <tr key={investment.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4">
                    <input
                      type="checkbox"
                      checked={selectedInvestments.includes(investment.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedInvestments([...selectedInvestments, investment.id]);
                        } else {
                          setSelectedInvestments(selectedInvestments.filter(id => id !== investment.id));
                        }
                      }}
                      className="rounded border-white/20 bg-black/25 text-green-500 focus:ring-green-500"
                    />
                  </td>
                  <td className="py-4">
                    <div>
                      <div className={`font-semibold ${getTypeColor(investment.transaction_type)}`}>
                        {investment.transaction_type.charAt(0).toUpperCase() + investment.transaction_type.slice(1)}
                      </div>
                      <div className="text-sm text-slate-400">
                        {Number(investment.quantity || 0)} units @ ${Number(investment.price_per_token || 0)}
                      </div>
                      {investment.transaction_hash && (
                        <div className="text-xs text-slate-500 mt-1">
                          Hash: {investment.transaction_hash.substring(0, 16)}...
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4">
                    <div>
                      <div className="font-semibold text-white">
                        {investment.asset_name || 'Unknown Asset'}
                      </div>
                      <div className="text-sm text-slate-400">
                        {investment.asset_symbol || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div>
                      <div className="text-white">
                        {investment.investor_name || 'Unknown Investor'}
                      </div>
                      <div className="text-sm text-slate-400">
                        {investment.investor_email || 'No email'}
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div>
                      <div className="font-semibold text-white">
                        ${Number(investment.total_amount || 0).toLocaleString()}
                      </div>
                      {investment.transaction_fee > 0 && (
                        <div className="text-sm text-slate-400">
                          Fee: ${Number(investment.transaction_fee || 0).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(investment.status)}
                      {getStatusBadge(investment.status)}
                    </div>
                  </td>
                  <td className="py-4 text-slate-300 text-sm">
                    <div>{investment.created_at ? new Date(investment.created_at).toLocaleDateString() : '-'}</div>
                    {investment.processed_at && (
                      <div className="text-xs text-slate-400">
                        Processed: {new Date(investment.processed_at).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      {investment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateInvestmentStatus(investment.id, 'completed')}
                            className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateInvestmentStatus(investment.id, 'failed')}
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      
                      <button
                        onClick={() => {
                          setInvestmentToDelete(investment);
                          setShowDeleteModal(true);
                        }}
                        className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredInvestments.length === 0 && (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Investments Found</h3>
            <p className="text-slate-400">Try adjusting your search filters.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && investmentToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-white">Confirm Deletion</h3>
            </div>
            
            <p className="text-slate-300 mb-6">
              Are you sure you want to delete this investment transaction? This action cannot be undone.
            </p>

            <div className="bg-slate-800/50 rounded-lg p-4 mb-6">
              <div className="text-sm text-slate-400">Investment Details:</div>
              <div className="text-white font-semibold">
                {investmentToDelete.transaction_type} - {investmentToDelete.asset_name}
              </div>
              <div className="text-slate-300">
                ${Number(investmentToDelete.total_amount || 0).toLocaleString()}
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setInvestmentToDelete(null);
                }}
                className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteInvestment(investmentToDelete.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Delete Investment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
