import { useState, useEffect, useMemo } from 'react';
import { CheckCircle, XCircle, Clock, Search, DollarSign, Eye, Download, Filter } from 'lucide-react';
import LoadingSkeleton from './LoadingSkeleton';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from './Toast';
import ConfirmDialog from './ConfirmDialog';
import EmptyState from './EmptyState';
import Pagination from './Pagination';
import ExportButton from './ExportButton';
import ViewDetailsModal from './ViewDetailsModal';
import { debounce } from '../utils/debounce';
import { paginateData } from '../utils/pagination';
import { filterData } from '../utils/filters';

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
  const { toasts, success, error: showError, closeToast } = useToast();
  const [deposits, setDeposits] = useState<ClientDeposit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [selectedDeposit, setSelectedDeposit] = useState<ClientDeposit | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [processingNotes, setProcessingNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const debouncedSearch = useMemo(
    () => debounce((value: string) => setDebouncedSearchTerm(value), 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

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
      } else {
        showError('Failed to fetch deposits');
      }
    } catch (error) {
      console.error('Error fetching deposits:', error);
      showError('Error fetching deposits. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessDeposit = async () => {
    if (actionType === 'reject' && !processingNotes.trim()) {
      showError('Please provide rejection notes');
      return;
    }

    if (!selectedDeposit) return;

    try {
      setIsProcessing(true);
      const response = await fetch(`/api/admin/client-deposits/${selectedDeposit.id}/process`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: actionType === 'approve' ? 'completed' : 'failed',
          notes: processingNotes,
          processed_at: new Date().toISOString()
        }),
      });

      if (response.ok) {
        await fetchDeposits();
        setShowConfirmDialog(false);
        setSelectedDeposit(null);
        setProcessingNotes('');
        success(`Deposit ${actionType === 'approve' ? 'approved' : 'rejected'} successfully`);
      } else {
        throw new Error('Failed to process deposit');
      }
    } catch (error) {
      console.error('Error processing deposit:', error);
      showError('Failed to process deposit. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const openConfirmDialog = (deposit: ClientDeposit, action: 'approve' | 'reject') => {
    setSelectedDeposit(deposit);
    setActionType(action);
    setShowConfirmDialog(true);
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

  const filteredDeposits = useMemo(() => {
    return filterData(deposits, {
      searchTerm: debouncedSearchTerm,
      searchFields: ['user_name', 'user_email', 'transaction_id'],
      statusFilter,
      customFilters: methodFilter !== 'all' ? [{
        field: 'deposit_method',
        value: methodFilter,
        operator: 'equals'
      }] : []
    });
  }, [deposits, debouncedSearchTerm, statusFilter, methodFilter]);

  const { paginatedData, totalPages } = useMemo(() => {
    return paginateData(filteredDeposits, {
      currentPage,
      itemsPerPage,
      totalItems: filteredDeposits.length
    });
  }, [filteredDeposits, currentPage, itemsPerPage]);

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const totalPendingAmount = pendingDeposits.reduce((sum, d) => sum + d.amount, 0);

  const exportHeaders = [
    { key: 'id' as keyof ClientDeposit, label: 'ID' },
    { key: 'user_name' as keyof ClientDeposit, label: 'Client Name' },
    { key: 'user_email' as keyof ClientDeposit, label: 'Email' },
    { key: 'amount' as keyof ClientDeposit, label: 'Amount' },
    { key: 'currency' as keyof ClientDeposit, label: 'Currency' },
    { key: 'deposit_method' as keyof ClientDeposit, label: 'Method' },
    { key: 'status' as keyof ClientDeposit, label: 'Status' },
    { key: 'transaction_id' as keyof ClientDeposit, label: 'Transaction ID' },
    { key: 'created_at' as keyof ClientDeposit, label: 'Created At' }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton variant="card" count={1} />
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onClose={closeToast} />

      {/* Header & Stats */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Client Deposit Management</h2>
          <ExportButton 
            data={filteredDeposits} 
            filename="deposits" 
            headers={exportHeaders}
            className="flex items-center gap-2"
          />
        </div>
        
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
              aria-label="Search deposits"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Filter by method"
            >
              <option value="all">All Methods</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="crypto">Crypto</option>
              <option value="card">Card</option>
              <option value="wire">Wire</option>
            </select>
          </div>
        </div>
      </div>

      {/* Deposits Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {filteredDeposits.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No Deposits Found"
            description={searchTerm || statusFilter !== 'all' || methodFilter !== 'all' 
              ? "No deposits match your current filters. Try adjusting your search criteria."
              : "No deposits have been made yet. Deposits will appear here once clients make transactions."}
          />
        ) : (
          <>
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
                  {paginatedData.map((deposit) => (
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
                            aria-label={`View details for deposit ${deposit.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          {deposit.status === 'pending' && (
                            <>
                              <button
                                onClick={() => openConfirmDialog(deposit, 'approve')}
                                className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                                aria-label={`Approve deposit ${deposit.id}`}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => openConfirmDialog(deposit, 'reject')}
                                className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                                aria-label={`Reject deposit ${deposit.id}`}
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
            </div>

            {totalPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredDeposits.length}
                  onItemsPerPageChange={setItemsPerPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Details Modal */}
      <ViewDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Deposit Details"
      >
        {selectedDeposit && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Client Name</label>
                <div className="text-white dark:text-gray-900 font-medium">{selectedDeposit.user_name || 'Unknown'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Client Email</label>
                <div className="text-white dark:text-gray-900">{selectedDeposit.user_email}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Amount</label>
                <div className="text-green-400 dark:text-green-600 font-bold text-lg">
                  {selectedDeposit.amount.toLocaleString()} {selectedDeposit.currency}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Method</label>
                <div>{getMethodBadge(selectedDeposit.deposit_method)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Transaction ID</label>
                <div className="text-white dark:text-gray-900 font-mono">{selectedDeposit.transaction_id || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Status</label>
                <div>{getStatusBadge(selectedDeposit.status)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Created At</label>
                <div className="text-white dark:text-gray-900">{new Date(selectedDeposit.created_at).toLocaleString()}</div>
              </div>
              {selectedDeposit.processed_at && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Processed At</label>
                  <div className="text-white dark:text-gray-900">{new Date(selectedDeposit.processed_at).toLocaleString()}</div>
                </div>
              )}
            </div>

            {selectedDeposit.notes && (
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Notes</label>
                <div className="text-white dark:text-gray-900 bg-black/25 dark:bg-gray-100 p-3 rounded-lg mt-1">
                  {selectedDeposit.notes}
                </div>
              </div>
            )}
          </div>
        )}
      </ViewDetailsModal>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => {
          setShowConfirmDialog(false);
          setProcessingNotes('');
        }}
        onConfirm={handleProcessDeposit}
        title={actionType === 'approve' ? 'Approve Deposit' : 'Reject Deposit'}
        message={selectedDeposit ? (
          <div className="space-y-4">
            <p>
              Are you sure you want to {actionType} this deposit of{' '}
              <span className="font-bold text-green-400">
                {selectedDeposit.amount.toLocaleString()} {selectedDeposit.currency}
              </span>{' '}
              from <span className="font-bold">{selectedDeposit.user_name || selectedDeposit.user_email}</span>?
            </p>
            <div>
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
                aria-label="Processing notes"
              />
            </div>
          </div>
        ) : ''}
        confirmText={actionType === 'approve' ? 'Approve' : 'Reject'}
        cancelText="Cancel"
        variant={actionType === 'approve' ? 'info' : 'danger'}
        isLoading={isProcessing}
      />
    </div>
  );
}
