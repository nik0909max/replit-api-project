import { useState, useEffect } from 'react';
import { Wallet, Plus, Search, Shield, User } from 'lucide-react';

interface InvestorProfile {
  id: number;
  user_id: string;
  investor_type: 'retail' | 'accredited' | 'institutional' | 'qualified';
  accredited_status: boolean;
  investment_limit?: number;
  risk_tolerance: 'conservative' | 'medium' | 'aggressive';
  investment_preferences: string;
  aml_status: string;
  tax_jurisdiction: string;
  portfolio_value: number;
  created_at: string;
  updated_at: string;
  // User data
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  country?: string;
  kyc_status?: string;
}

export default function InvestorManagement() {
  const [investors, setInvestors] = useState<InvestorProfile[]>([]);
  const [filteredInvestors, setFilteredInvestors] = useState<InvestorProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvestor, setSelectedInvestor] = useState<InvestorProfile | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchInvestors();
  }, []);

  useEffect(() => {
    filterInvestors();
  }, [investors, searchTerm, typeFilter, statusFilter]);

  const fetchInvestors = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/investors');
      if (!response.ok) {
        throw new Error('Failed to fetch investors');
      }
      const data = await response.json();
      setInvestors(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch investors');
    } finally {
      setIsLoading(false);
    }
  };

  const filterInvestors = () => {
    let filtered = [...investors];

    if (searchTerm) {
      filtered = filtered.filter(investor => 
        investor.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investor.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        investor.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(investor => investor.investor_type === typeFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(investor => investor.aml_status === statusFilter);
    }

    setFilteredInvestors(filtered);
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      retail: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      accredited: 'bg-green-500/20 text-green-400 border-green-500/30',
      institutional: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      qualified: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };
    
    if (!type || type.length === 0) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full border bg-gray-500/20 text-gray-400 border-gray-500/30">
          Unknown
        </span>
      );
    }
    
    const styleClass = styles[type as keyof typeof styles] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styleClass}`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      under_review: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    };
    
    if (!status || status.length === 0) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full border bg-gray-500/20 text-gray-400 border-gray-500/30">
          Unknown
        </span>
      );
    }
    
    const styleClass = styles[status as keyof typeof styles] || styles.pending;
    const displayStatus = status.replace('_', ' ');
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styleClass}`}>
        {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
      </span>
    );
  };

  const getRiskBadge = (risk: string) => {
    const styles = {
      conservative: 'bg-green-500/20 text-green-400',
      medium: 'bg-yellow-500/20 text-yellow-400',
      aggressive: 'bg-red-500/20 text-red-400'
    };
    
    if (!risk || risk.length === 0) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-500/20 text-gray-400">
          Unknown
        </span>
      );
    }
    
    const styleClass = styles[risk as keyof typeof styles] || 'bg-gray-500/20 text-gray-400';
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styleClass}`}>
        {risk.charAt(0).toUpperCase() + risk.slice(1)}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Wallet className="w-6 h-6 text-teal-400" />
          <h2 className="text-xl font-bold text-white">Investor Management</h2>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{investors.length}</div>
          <div className="text-sm text-slate-400">Total Investors</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">
            {investors.filter(i => i.accredited_status).length}
          </div>
          <div className="text-sm text-slate-400">Accredited</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-purple-400">
            {investors.filter(i => i.investor_type === 'institutional').length}
          </div>
          <div className="text-sm text-slate-400">Institutional</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-teal-400">
            {formatCurrency(investors.reduce((sum, i) => sum + i.portfolio_value, 0))}
          </div>
          <div className="text-sm text-slate-400">Total AUM</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search investors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="all">All Types</option>
          <option value="retail">Retail</option>
          <option value="accredited">Accredited</option>
          <option value="institutional">Institutional</option>
          <option value="qualified">Qualified</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="under_review">Under Review</option>
          <option value="rejected">Rejected</option>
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
          <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading investors...</p>
        </div>
      )}

      {/* Investors Table */}
      {!isLoading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">Investor</th>
                <th className="text-left py-3 text-slate-400 font-medium">Type</th>
                <th className="text-left py-3 text-slate-400 font-medium">Risk Profile</th>
                <th className="text-right py-3 text-slate-400 font-medium">Portfolio Value</th>
                <th className="text-right py-3 text-slate-400 font-medium">Investment Limit</th>
                <th className="text-center py-3 text-slate-400 font-medium">AML Status</th>
                <th className="text-center py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvestors.map((investor) => (
                <tr key={investor.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4">
                    <div>
                      <div className="font-semibold text-white">
                        {investor.first_name && investor.last_name 
                          ? `${investor.first_name} ${investor.last_name}`
                          : 'No name set'
                        }
                      </div>
                      <div className="text-sm text-slate-400">{investor.email}</div>
                      <div className="text-xs text-slate-500">{investor.tax_jurisdiction}</div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="space-y-1">
                      {getTypeBadge(investor.investor_type)}
                      {investor.accredited_status && (
                        <div className="flex items-center gap-1">
                          <Shield className="w-3 h-3 text-green-400" />
                          <span className="text-xs text-green-400">Accredited</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4">
                    {getRiskBadge(investor.risk_tolerance)}
                  </td>
                  <td className="py-4 text-right">
                    <div className="font-semibold text-white">
                      {formatCurrency(investor.portfolio_value)}
                    </div>
                  </td>
                  <td className="py-4 text-right text-slate-300">
                    {investor.investment_limit ? formatCurrency(investor.investment_limit) : 'No limit'}
                  </td>
                  <td className="py-4 text-center">
                    {getStatusBadge(investor.aml_status)}
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedInvestor(investor);
                          setIsDetailsModalOpen(true);
                        }}
                        className="bg-teal-600/20 hover:bg-teal-600/40 text-teal-400 px-3 py-1 rounded text-sm transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredInvestors.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Wallet className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Investors Found</h3>
          <p className="text-slate-400">Try adjusting your search filters.</p>
        </div>
      )}

      {/* Investor Details Modal */}
      {isDetailsModalOpen && selectedInvestor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Investor Details</h2>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Full Name</label>
                    <div className="text-white">
                      {selectedInvestor.first_name && selectedInvestor.last_name 
                        ? `${selectedInvestor.first_name} ${selectedInvestor.last_name}`
                        : 'Not provided'
                      }
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Email</label>
                    <div className="text-white">{selectedInvestor.email || 'Not provided'}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Phone</label>
                    <div className="text-white">{selectedInvestor.phone || 'Not provided'}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Country</label>
                    <div className="text-white">{selectedInvestor.country || 'Not provided'}</div>
                  </div>
                </div>
              </div>

              {/* Investment Profile */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Investment Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Investor Type</label>
                    <div>{getTypeBadge(selectedInvestor.investor_type)}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Risk Tolerance</label>
                    <div>{getRiskBadge(selectedInvestor.risk_tolerance)}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Accredited Status</label>
                    <div className="flex items-center gap-2">
                      {selectedInvestor.accredited_status ? (
                        <Shield className="w-4 h-4 text-green-400" />
                      ) : (
                        <User className="w-4 h-4 text-slate-400" />
                      )}
                      <span className={selectedInvestor.accredited_status ? 'text-green-400' : 'text-slate-400'}>
                        {selectedInvestor.accredited_status ? 'Accredited' : 'Non-accredited'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">AML Status</label>
                    <div>{getStatusBadge(selectedInvestor.aml_status)}</div>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Financial Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Portfolio Value</label>
                    <div className="text-xl font-bold text-teal-400">
                      {formatCurrency(selectedInvestor.portfolio_value)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Investment Limit</label>
                    <div className="text-white">
                      {selectedInvestor.investment_limit ? formatCurrency(selectedInvestor.investment_limit) : 'No limit set'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Tax Jurisdiction</label>
                    <div className="text-white">{selectedInvestor.tax_jurisdiction}</div>
                  </div>
                </div>
              </div>

              {/* Investment Preferences */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Investment Preferences</h3>
                <div className="bg-black/20 rounded-lg p-4">
                  <div className="text-slate-300">
                    {selectedInvestor.investment_preferences || 'No preferences specified'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
