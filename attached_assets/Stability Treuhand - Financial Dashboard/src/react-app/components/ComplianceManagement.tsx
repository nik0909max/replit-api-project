import { useState, useEffect } from 'react';
import { ShieldCheck, Plus, Search, FileText, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface ComplianceRecord {
  id: number;
  entity_type: string;
  entity_id: number;
  compliance_type: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  documentation_url?: string;
  verified_by?: string;
  verified_at?: string;
  expiry_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export default function ComplianceManagement() {
  const [complianceRecords, setComplianceRecords] = useState<ComplianceRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<ComplianceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    entity_type: 'user',
    entity_id: 0,
    compliance_type: 'kyc',
    status: 'pending',
    documentation_url: '',
    notes: '',
    expiry_date: ''
  });

  useEffect(() => {
    fetchComplianceRecords();
  }, []);

  useEffect(() => {
    filterRecords();
  }, [complianceRecords, searchTerm, statusFilter, typeFilter]);

  const fetchComplianceRecords = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/compliance-records');
      if (!response.ok) {
        throw new Error('Failed to fetch compliance records');
      }
      const data = await response.json();
      setComplianceRecords(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch compliance records');
      // Create sample data for demonstration
      setComplianceRecords([
        {
          id: 1,
          entity_type: 'user',
          entity_id: 123,
          compliance_type: 'kyc',
          status: 'approved',
          verified_by: 'admin_user',
          verified_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 2,
          entity_type: 'asset',
          entity_id: 456,
          compliance_type: 'regulatory_approval',
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const filterRecords = () => {
    let filtered = [...complianceRecords];

    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.compliance_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.entity_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.entity_id.toString().includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(record => record.compliance_type === typeFilter);
    }

    setFilteredRecords(filtered);
  };

  const createComplianceRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/compliance-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create compliance record');
      }

      await fetchComplianceRecords();
      setIsCreateModalOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create compliance record');
    }
  };

  const updateComplianceStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(`/api/admin/compliance-records/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update compliance record');
      }

      await fetchComplianceRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update compliance record');
    }
  };

  const resetForm = () => {
    setFormData({
      entity_type: 'user',
      entity_id: 0,
      compliance_type: 'kyc',
      status: 'pending',
      documentation_url: '',
      notes: '',
      expiry_date: ''
    });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      expired: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'rejected':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'expired':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      kyc: 'bg-blue-500/20 text-blue-400',
      aml: 'bg-purple-500/20 text-purple-400',
      regulatory_approval: 'bg-green-500/20 text-green-400',
      tax_compliance: 'bg-orange-500/20 text-orange-400',
      audit: 'bg-pink-500/20 text-pink-400'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[type as keyof typeof styles] || 'bg-gray-500/20 text-gray-400'}`}>
        {type.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const isExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return expiry <= thirtyDaysFromNow;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-green-400" />
          <h2 className="text-xl font-bold text-white">Compliance Management</h2>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Compliance Record
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{complianceRecords.length}</div>
          <div className="text-sm text-slate-400">Total Records</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-yellow-400">
            {complianceRecords.filter(r => r.status === 'pending').length}
          </div>
          <div className="text-sm text-slate-400">Pending</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">
            {complianceRecords.filter(r => r.status === 'approved').length}
          </div>
          <div className="text-sm text-slate-400">Approved</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-orange-400">
            {complianceRecords.filter(r => r.expiry_date && isExpiringSoon(r.expiry_date)).length}
          </div>
          <div className="text-sm text-slate-400">Expiring Soon</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search compliance records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="expired">Expired</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="all">All Types</option>
          <option value="kyc">KYC</option>
          <option value="aml">AML</option>
          <option value="regulatory_approval">Regulatory Approval</option>
          <option value="tax_compliance">Tax Compliance</option>
          <option value="audit">Audit</option>
        </select>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-medium">Note: {error}</p>
          <p className="text-sm mt-1">Showing sample data for demonstration.</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading compliance records...</p>
        </div>
      )}

      {/* Compliance Records Table */}
      {!isLoading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">ID</th>
                <th className="text-left py-3 text-slate-400 font-medium">Entity</th>
                <th className="text-left py-3 text-slate-400 font-medium">Type</th>
                <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                <th className="text-left py-3 text-slate-400 font-medium">Verified By</th>
                <th className="text-left py-3 text-slate-400 font-medium">Expiry</th>
                <th className="text-center py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4 text-slate-300 font-mono text-sm">#{record.id}</td>
                  <td className="py-4">
                    <div>
                      <div className="font-semibold text-white">
                        {record.entity_type.charAt(0).toUpperCase() + record.entity_type.slice(1)}
                      </div>
                      <div className="text-sm text-slate-400">ID: {record.entity_id}</div>
                    </div>
                  </td>
                  <td className="py-4">
                    {getTypeBadge(record.compliance_type)}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(record.status)}
                      {getStatusBadge(record.status)}
                    </div>
                  </td>
                  <td className="py-4 text-slate-300">
                    {record.verified_by || 'Not verified'}
                  </td>
                  <td className="py-4">
                    {record.expiry_date ? (
                      <div className={`text-sm ${isExpiringSoon(record.expiry_date) ? 'text-orange-400' : 'text-slate-300'}`}>
                        {new Date(record.expiry_date).toLocaleDateString()}
                        {isExpiringSoon(record.expiry_date) && (
                          <div className="text-xs text-orange-400">Expiring soon</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">No expiry</span>
                    )}
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex justify-center gap-2">
                      {record.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateComplianceStatus(record.id, 'approved')}
                            className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateComplianceStatus(record.id, 'rejected')}
                            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {record.documentation_url && (
                        <a
                          href={record.documentation_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1 rounded text-sm transition-colors flex items-center gap-1"
                        >
                          <FileText className="w-4 h-4" />
                          Docs
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredRecords.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <ShieldCheck className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Compliance Records Found</h3>
          <p className="text-slate-400">Create your first compliance record to get started.</p>
        </div>
      )}

      {/* Create Compliance Record Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Create Compliance Record</h2>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  resetForm();
                }}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <form onSubmit={createComplianceRecord} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Entity Type
                  </label>
                  <select
                    value={formData.entity_type}
                    onChange={(e) => setFormData({ ...formData, entity_type: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="user">User</option>
                    <option value="asset">Asset</option>
                    <option value="transaction">Transaction</option>
                    <option value="company">Company</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Entity ID
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.entity_id || ''}
                    onChange={(e) => setFormData({ ...formData, entity_id: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="123"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Compliance Type
                  </label>
                  <select
                    value={formData.compliance_type}
                    onChange={(e) => setFormData({ ...formData, compliance_type: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="kyc">KYC</option>
                    <option value="aml">AML</option>
                    <option value="regulatory_approval">Regulatory Approval</option>
                    <option value="tax_compliance">Tax Compliance</option>
                    <option value="audit">Audit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Documentation URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.documentation_url}
                    onChange={(e) => setFormData({ ...formData, documentation_url: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="https://example.com/docs"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Additional notes about this compliance record..."
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    resetForm();
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white py-2 px-4 rounded-lg font-medium transition-all"
                >
                  Create Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
