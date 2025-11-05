import { useState, useEffect, useMemo } from 'react';
import { 
  Users, Search, UserX, Trash2, Shield, 
  AlertTriangle, CheckCircle, XCircle, Mail, Phone, Plus 
} from 'lucide-react';
import ClientCreationModal from './ClientCreationModal';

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
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [selectedClients, setSelectedClients] = useState<number[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredClients = useMemo(() => {
    let filtered = [...clients];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(client => 
        (client.first_name || '').toLowerCase().includes(term) ||
        (client.last_name || '').toLowerCase().includes(term) ||
        (client.email || '').toLowerCase().includes(term) ||
        (client.user_id || '').toLowerCase().includes(term)
      );
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(client => (client.account_status || 'pending') === statusFilter);
    }
    return filtered;
  }, [clients, searchTerm, statusFilter]);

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
      
      // Filter to only show clients (not admin/support)
      const clientData = data.filter((user: Client) => user.role === 'client');
      setClients(clientData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch clients');
    } finally {
      setIsLoading(false);
    }
  };


  const updateClientStatus = async (userId: string, status: string) => {
    if (!userId || userId.trim() === '') {
      console.error('Cannot update status: userId is undefined or empty');
      setError('Cannot update client status: Invalid user ID');
      return;
    }
    
    try {
      setError(null); // Clear previous errors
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

      // Update local state immediately for better UX
      setClients(prevClients => 
        prevClients.map(client => 
          client.user_id === userId 
            ? { ...client, account_status: status }
            : client
        )
      );
      
      await fetchClients(); // Refresh from server
    } catch (err) {
      console.error('Error updating client status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update client status');
    }
  };

  const deleteClient = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete client');
      }

      await fetchClients();
      setShowDeleteModal(false);
      setClientToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete client');
    }
  };

  const bulkDeleteClients = async (userIds: string[]) => {
    try {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to bulk delete clients');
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

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading clients...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Users className="w-6 h-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white">Client Management</h2>
        </div>
        <p className="text-slate-300">
          Manage client accounts, status, and perform administrative actions.
        </p>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-4">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all text-white"
            style={{
              background: 'linear-gradient(135deg, #ffd753 0%, #ffb830 100%)',
              boxShadow: '0 4px 16px rgba(255, 215, 83, 0.3)'
            }}
          >
            <Plus className="w-4 h-4" />
            Create New Client
          </button>
          
          {selectedClients.length > 0 && (
            <button
              onClick={() => {
                if (confirm(`Are you sure you want to delete ${selectedClients.length} selected clients?`)) {
                  const userIds = clients
                    .filter(c => selectedClients.includes(c.id))
                    .map(c => c.user_id);
                  bulkDeleteClients(userIds);
                }
              }}
              className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedClients.length})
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
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">
                  <input
                    type="checkbox"
                    checked={selectedClients.length === filteredClients.length && filteredClients.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedClients(filteredClients.map(c => c.id));
                      } else {
                        setSelectedClients([]);
                      }
                    }}
                    className="rounded border-white/20 bg-black/25 text-blue-500 focus:ring-blue-500"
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
              {filteredClients.map((client) => (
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
                      <select
                        value={client.account_status || 'active'}
                        onChange={(e) => {
                          if (client.user_id) {
                            updateClientStatus(client.user_id, e.target.value);
                          } else {
                            console.error('No user_id available for client:', client.id);
                            setError('Cannot update status: Invalid user ID');
                          }
                        }}
                        className="bg-black/25 border border-white/10 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                        <option value="pending">Pending</option>
                        <option value="closed">Closed</option>
                      </select>
                      
                      <button
                        onClick={() => {
                          setClientToDelete(client);
                          setShowDeleteModal(true);
                        }}
                        className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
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

        {filteredClients.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Clients Found</h3>
            <p className="text-slate-400">Try adjusting your search filters.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && clientToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-white">Confirm Deletion</h3>
            </div>
            
            <p className="text-slate-300 mb-6">
              Are you sure you want to delete client{' '}
              <span className="font-semibold">
                {clientToDelete.first_name && clientToDelete.last_name 
                  ? `${clientToDelete.first_name} ${clientToDelete.last_name}`
                  : clientToDelete.user_id
                }
              </span>? This action cannot be undone.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setClientToDelete(null);
                }}
                className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteClient(clientToDelete.user_id)}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Delete Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Client Creation Modal */}
      <ClientCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onClientCreated={fetchClients}
      />
    </div>
  );
}
