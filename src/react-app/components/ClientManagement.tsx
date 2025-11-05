import { useState, useEffect, useMemo } from 'react';
import { 
  Users, Search, UserX, Trash2, Shield, 
  AlertTriangle, CheckCircle, XCircle, Mail, Phone, Plus, Eye 
} from 'lucide-react';
import ClientCreationModal from './ClientCreationModal';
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

interface Client {
  id: number;
  user_id: string;
  email?: string;
  role: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  country?: string;
  date_of_birth?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  is_verified: boolean;
  account_status: string;
  risk_score: number;
  last_activity_date?: string;
  notes?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export default function ClientManagement() {
  const { toasts, success, error: showError, closeToast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [selectedClients, setSelectedClients] = useState<number[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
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
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/users');
      if (!response.ok) {
        throw new Error('Failed to fetch clients');
      }
      const data = await response.json();
      
      const clientData = data.filter((user: Client) => user.role === 'client');
      setClients(clientData);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to fetch clients');
    } finally {
      setIsLoading(false);
    }
  };

  const updateClientStatus = async (userId: string, status: string) => {
    if (!userId || userId.trim() === '') {
      console.error('Cannot update status: userId is undefined or empty');
      showError('Cannot update client status: Invalid user ID');
      return;
    }
    
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: status }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Failed to update client status: ${errorData}`);
      }

      setClients(prevClients => 
        prevClients.map(client => 
          client.user_id === userId 
            ? { ...client, account_status: status }
            : client
        )
      );
      
      await fetchClients();
      success(`Client status updated to ${status}`);
    } catch (err) {
      console.error('Error updating client status:', err);
      showError(err instanceof Error ? err.message : 'Failed to update client status');
    }
  };

  const deleteClient = async () => {
    if (!clientToDelete) return;

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/admin/users/${clientToDelete.user_id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete client');
      }

      await fetchClients();
      setShowDeleteDialog(false);
      setClientToDelete(null);
      success('Client deleted successfully');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to delete client');
    } finally {
      setIsDeleting(false);
    }
  };

  const bulkDeleteClients = async () => {
    try {
      setIsDeleting(true);
      const userIds = clients
        .filter(c => selectedClients.includes(c.id))
        .map(c => c.user_id);

      const response = await fetch('/api/admin/bulk-delete-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_ids: userIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to bulk delete clients');
      }

      await fetchClients();
      setSelectedClients([]);
      setShowBulkDeleteDialog(false);
      success(`${userIds.length} clients deleted successfully`);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to bulk delete clients');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      suspended: 'bg-red-500/20 text-red-400 border-red-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      closed: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };
    
    const displayStatus = status || 'pending';
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[displayStatus as keyof typeof styles] || styles.pending}`}>
        {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
      </span>
    );
  };

  const getRiskBadge = (score: number) => {
    if (score >= 80) return <span className="px-2 py-1 text-xs font-medium rounded-full border bg-red-500/20 text-red-400 border-red-500/30">High Risk</span>;
    if (score >= 60) return <span className="px-2 py-1 text-xs font-medium rounded-full border bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Medium Risk</span>;
    return <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">Low Risk</span>;
  };

  const filteredClients = useMemo(() => {
    return filterData(clients, {
      searchTerm: debouncedSearchTerm,
      searchFields: ['first_name', 'last_name', 'email', 'user_id'],
      statusFilter
    });
  }, [clients, debouncedSearchTerm, statusFilter]);

  const { paginatedData, totalPages } = useMemo(() => {
    return paginateData(filteredClients, {
      currentPage,
      itemsPerPage,
      totalItems: filteredClients.length
    });
  }, [filteredClients, currentPage, itemsPerPage]);

  const exportHeaders = [
    { key: 'user_id' as keyof Client, label: 'User ID' },
    { key: 'first_name' as keyof Client, label: 'First Name' },
    { key: 'last_name' as keyof Client, label: 'Last Name' },
    { key: 'email' as keyof Client, label: 'Email' },
    { key: 'phone' as keyof Client, label: 'Phone' },
    { key: 'country' as keyof Client, label: 'Country' },
    { key: 'account_status' as keyof Client, label: 'Status' },
    { key: 'risk_score' as keyof Client, label: 'Risk Score' },
    { key: 'created_at' as keyof Client, label: 'Created At' }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton variant="card" count={1} />
        <LoadingSkeleton variant="card" count={1} />
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onClose={closeToast} />

      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-400" />
            <div>
              <h2 className="text-2xl font-bold text-white">Client Management</h2>
              <p className="text-slate-300 text-sm">
                Manage client accounts, status, and perform administrative actions.
              </p>
            </div>
          </div>
          <ExportButton 
            data={filteredClients} 
            filename="clients" 
            headers={exportHeaders}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all text-white"
            style={{
              background: 'linear-gradient(135deg, #ffd753 0%, #ffb830 100%)',
              boxShadow: '0 4px 16px rgba(255, 215, 83, 0.3)'
            }}
            aria-label="Create new client"
          >
            <Plus className="w-4 h-4" />
            Create New Client
          </button>
          
          {selectedClients.length > 0 && (
            <button
              onClick={() => setShowBulkDeleteDialog(true)}
              className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg transition-colors"
              aria-label={`Delete ${selectedClients.length} selected clients`}
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedClients.length})
            </button>
          )}
        </div>
      </div>

      {/* Client Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-slate-400">Total Clients</span>
          </div>
          <div className="text-2xl font-bold text-white">{clients.length}</div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <span className="text-sm text-slate-400">Active</span>
          </div>
          <div className="text-2xl font-bold text-green-400">
            {clients.filter(c => c.account_status === 'active').length}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <XCircle className="w-5 h-5 text-red-400" />
            <span className="text-sm text-slate-400">Suspended</span>
          </div>
          <div className="text-2xl font-bold text-red-400">
            {clients.filter(c => c.account_status === 'suspended').length}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-slate-400">Verified</span>
          </div>
          <div className="text-2xl font-bold text-yellow-400">
            {clients.filter(c => c.is_verified).length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search clients by name, email, or user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Search clients"
              />
            </div>
          </div>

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
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {filteredClients.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Clients Found"
            description={searchTerm || statusFilter !== 'all' 
              ? "No clients match your current filters. Try adjusting your search criteria."
              : "No clients have been registered yet. Create your first client to get started."}
            action={{
              label: "Create New Client",
              onClick: () => setShowCreateModal(true)
            }}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 text-slate-400 font-medium">
                      <input
                        type="checkbox"
                        checked={selectedClients.length === paginatedData.length && paginatedData.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedClients(paginatedData.map(c => c.id));
                          } else {
                            setSelectedClients([]);
                          }
                        }}
                        className="rounded border-white/20 bg-black/25 text-blue-500 focus:ring-blue-500"
                        aria-label="Select all clients on this page"
                      />
                    </th>
                    <th className="text-left py-3 text-slate-400 font-medium">Client</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Contact</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Risk Score</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Last Activity</th>
                    <th className="text-right py-3 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((client) => (
                    <tr key={client.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4">
                        <input
                          type="checkbox"
                          checked={selectedClients.includes(client.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedClients([...selectedClients, client.id]);
                            } else {
                              setSelectedClients(selectedClients.filter(id => id !== client.id));
                            }
                          }}
                          className="rounded border-white/20 bg-black/25 text-blue-500 focus:ring-blue-500"
                          aria-label={`Select client ${client.first_name} ${client.last_name}`}
                        />
                      </td>
                      <td className="py-4">
                        <div>
                          <div className="font-semibold text-white">
                            {(client.first_name || client.last_name) 
                              ? `${client.first_name || ''} ${client.last_name || ''}`.trim()
                              : 'No name set'
                            }
                          </div>
                          <div className="text-sm text-slate-400">ID: {client.user_id || 'N/A'}</div>
                          {client.is_verified && (
                            <div className="flex items-center gap-1 mt-1">
                              <CheckCircle className="w-3 h-3 text-green-400" />
                              <span className="text-xs text-green-400">Verified</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="text-sm text-slate-300">
                          {client.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {client.email}
                            </div>
                          )}
                          {client.phone && (
                            <div className="flex items-center gap-1 mt-1">
                              <Phone className="w-3 h-3" />
                              {client.phone}
                            </div>
                          )}
                          {client.country && (
                            <div className="text-xs text-slate-400 mt-1">
                              {client.country}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4">
                        {getStatusBadge(client.account_status || 'pending')}
                      </td>
                      <td className="py-4">
                        {getRiskBadge(client.risk_score || 50)}
                      </td>
                      <td className="py-4 text-slate-300 text-sm">
                        {client.last_activity_date 
                          ? new Date(client.last_activity_date).toLocaleDateString()
                          : 'Never'
                        }
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => {
                              setSelectedClient(client);
                              setShowDetailsModal(true);
                            }}
                            className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 p-2 rounded-lg transition-colors"
                            aria-label={`View details for ${client.first_name} ${client.last_name}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <select
                            value={client.account_status || 'active'}
                            onChange={(e) => {
                              if (client.user_id) {
                                updateClientStatus(client.user_id, e.target.value);
                              } else {
                                console.error('No user_id available for client:', client.id);
                                showError('Cannot update status: Invalid user ID');
                              }
                            }}
                            className="bg-black/25 border border-white/10 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                            aria-label={`Change status for ${client.first_name} ${client.last_name}`}
                          >
                            <option value="active">Active</option>
                            <option value="suspended">Suspended</option>
                            <option value="pending">Pending</option>
                            <option value="closed">Closed</option>
                          </select>
                          
                          <button
                            onClick={() => {
                              setClientToDelete(client);
                              setShowDeleteDialog(true);
                            }}
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                            aria-label={`Delete ${client.first_name} ${client.last_name}`}
                          >
                            <UserX className="w-4 h-4" />
                          </button>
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
                  totalItems={filteredClients.length}
                  onItemsPerPageChange={setItemsPerPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* View Details Modal */}
      <ViewDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Client Details"
      >
        {selectedClient && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Full Name</label>
                <div className="text-white dark:text-gray-900 font-medium">
                  {`${selectedClient.first_name || ''} ${selectedClient.last_name || ''}`.trim() || 'No name set'}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Email</label>
                <div className="text-white dark:text-gray-900">{selectedClient.email || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Phone</label>
                <div className="text-white dark:text-gray-900">{selectedClient.phone || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Country</label>
                <div className="text-white dark:text-gray-900">{selectedClient.country || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Account Status</label>
                <div>{getStatusBadge(selectedClient.account_status)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Risk Score</label>
                <div>{getRiskBadge(selectedClient.risk_score)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Verified</label>
                <div className="text-white dark:text-gray-900">{selectedClient.is_verified ? 'Yes' : 'No'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Date of Birth</label>
                <div className="text-white dark:text-gray-900">
                  {selectedClient.date_of_birth ? new Date(selectedClient.date_of_birth).toLocaleDateString() : 'N/A'}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="text-sm text-slate-400 dark:text-slate-500">Address</label>
                <div className="text-white dark:text-gray-900">
                  {selectedClient.address || 'N/A'}
                  {selectedClient.city && `, ${selectedClient.city}`}
                  {selectedClient.postal_code && ` ${selectedClient.postal_code}`}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Last Activity</label>
                <div className="text-white dark:text-gray-900">
                  {selectedClient.last_activity_date 
                    ? new Date(selectedClient.last_activity_date).toLocaleString()
                    : 'Never'
                  }
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Registered</label>
                <div className="text-white dark:text-gray-900">
                  {new Date(selectedClient.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
            {selectedClient.notes && (
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Notes</label>
                <div className="text-white dark:text-gray-900 bg-black/25 dark:bg-gray-100 p-3 rounded-lg mt-1">
                  {selectedClient.notes}
                </div>
              </div>
            )}
          </div>
        )}
      </ViewDetailsModal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setClientToDelete(null);
        }}
        onConfirm={deleteClient}
        title="Delete Client"
        message={clientToDelete ? `Are you sure you want to delete client ${clientToDelete.first_name && clientToDelete.last_name 
          ? `${clientToDelete.first_name} ${clientToDelete.last_name}`
          : clientToDelete.user_id}? This action cannot be undone.` : ''}
        confirmText="Delete Client"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showBulkDeleteDialog}
        onClose={() => setShowBulkDeleteDialog(false)}
        onConfirm={bulkDeleteClients}
        title="Bulk Delete Clients"
        message={`Are you sure you want to delete ${selectedClients.length} selected clients? This action cannot be undone.`}
        confirmText={`Delete ${selectedClients.length} Clients`}
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Client Creation Modal */}
      <ClientCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onClientCreated={() => {
          fetchClients();
          success('Client created successfully');
        }}
      />
    </div>
  );
}
