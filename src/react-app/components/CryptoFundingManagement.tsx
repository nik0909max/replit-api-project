import { useState, useEffect } from 'react';
import { Plus, Search, Coins, Edit, Trash2 } from 'lucide-react';

interface CryptoFunding {
  id: number;
  funding_name: string;
  crypto_symbol: string;
  funding_type: string;
  total_amount: number;
  current_amount: number;
  target_amount: number;
  price_per_unit: number;
  minimum_investment: number;
  maximum_investment?: number;
  apy_rate: number;
  lock_period_days: number;
  status: string;
  description?: string;
  risk_level: string;
  start_date?: string;
  end_date?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export default function CryptoFundingManagement() {
  const [cryptoFunds, setCryptoFunds] = useState<CryptoFunding[]>([]);
  const [filteredFunds, setFilteredFunds] = useState<CryptoFunding[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedFund, setSelectedFund] = useState<CryptoFunding | null>(null);
  const [formData, setFormData] = useState({
    funding_name: '',
    crypto_symbol: '',
    funding_type: 'investment',
    target_amount: 0,
    price_per_unit: 0,
    minimum_investment: 0,
    maximum_investment: 0,
    apy_rate: 0,
    lock_period_days: 0,
    description: '',
    risk_level: 'medium',
    start_date: '',
    end_date: ''
  });

  useEffect(() => {
    fetchCryptoFunds();
  }, []);

  useEffect(() => {
    filterFunds();
  }, [cryptoFunds, searchTerm, statusFilter, riskFilter]);

  const fetchCryptoFunds = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/crypto-funding');
      if (!response.ok) {
        throw new Error('Failed to fetch crypto funding');
      }
      const data = await response.json();
      setCryptoFunds(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch crypto funding');
    } finally {
      setIsLoading(false);
    }
  };

  const filterFunds = () => {
    let filtered = [...cryptoFunds];

    if (searchTerm) {
      filtered = filtered.filter(fund => 
        fund.funding_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fund.crypto_symbol.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(fund => fund.status === statusFilter);
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter(fund => fund.risk_level === riskFilter);
    }

    setFilteredFunds(filtered);
  };

  const createCryptoFund = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/crypto-funding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create crypto fund');
      }

      await fetchCryptoFunds();
      setIsCreateModalOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create crypto fund');
    }
  };

  const updateCryptoFund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFund) return;

    try {
      const response = await fetch(`/api/admin/crypto-funding/${selectedFund.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update crypto fund');
      }

      await fetchCryptoFunds();
      setIsEditModalOpen(false);
      setSelectedFund(null);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update crypto fund');
    }
  };

  const deleteCryptoFund = async (id: number) => {
    if (!confirm('Are you sure you want to delete this crypto fund?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/crypto-funding/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete crypto fund');
      }

      await fetchCryptoFunds();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete crypto fund');
    }
  };

  const resetForm = () => {
    setFormData({
      funding_name: '',
      crypto_symbol: '',
      funding_type: 'investment',
      target_amount: 0,
      price_per_unit: 0,
      minimum_investment: 0,
      maximum_investment: 0,
      apy_rate: 0,
      lock_period_days: 0,
      description: '',
      risk_level: 'medium',
      start_date: '',
      end_date: ''
    });
  };

  const openEditModal = (fund: CryptoFunding) => {
    setSelectedFund(fund);
    setFormData({
      funding_name: fund.funding_name,
      crypto_symbol: fund.crypto_symbol,
      funding_type: fund.funding_type,
      target_amount: fund.target_amount,
      price_per_unit: fund.price_per_unit,
      minimum_investment: fund.minimum_investment,
      maximum_investment: fund.maximum_investment || 0,
      apy_rate: fund.apy_rate,
      lock_period_days: fund.lock_period_days,
      description: fund.description || '',
      risk_level: fund.risk_level,
      start_date: fund.start_date?.split('T')[0] || '',
      end_date: fund.end_date?.split('T')[0] || ''
    });
    setIsEditModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles] || styles.active}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getRiskBadge = (risk: string) => {
    const styles = {
      low: 'bg-green-500/20 text-green-400',
      medium: 'bg-yellow-500/20 text-yellow-400',
      high: 'bg-red-500/20 text-red-400'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[risk as keyof typeof styles]}`}>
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

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading crypto funding...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Coins className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Crypto Funding Management</h2>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Crypto Fund
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-400">
            <span>{error}</span>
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
                placeholder="Search crypto funds..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
          >
            <option value="all">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>
      </div>

      {/* Crypto Funds Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredFunds.map((fund) => {
          const progressPercentage = getProgressPercentage(fund.current_amount, fund.target_amount);
          
          return (
            <div
              key={fund.id}
              className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-white text-lg mb-1">{fund.funding_name}</h3>
                  <p className="text-sm text-slate-400">
                    {fund.crypto_symbol} • {fund.funding_type.replace('_', ' ')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {getStatusBadge(fund.status)}
                  {getRiskBadge(fund.risk_level)}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Funding Progress</span>
                  <span className="text-yellow-400 font-semibold">{progressPercentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Financial Info */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Current</div>
                  <div className="text-lg font-bold text-yellow-400">
                    {formatCurrency(fund.current_amount)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Target</div>
                  <div className="text-lg font-bold text-white">
                    {formatCurrency(fund.target_amount)}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <div className="text-slate-400">APY Rate</div>
                  <div className="text-green-400 font-semibold">{fund.apy_rate}%</div>
                </div>
                <div>
                  <div className="text-slate-400">Lock Period</div>
                  <div className="text-slate-300">{fund.lock_period_days} days</div>
                </div>
                <div>
                  <div className="text-slate-400">Min Investment</div>
                  <div className="text-slate-300">{formatCurrency(fund.minimum_investment)}</div>
                </div>
                <div>
                  <div className="text-slate-400">Price per Unit</div>
                  <div className="text-slate-300">${fund.price_per_unit}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => openEditModal(fund)}
                  className="flex-1 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => deleteCryptoFund(fund.id)}
                  className="bg-red-600/20 hover:bg-red-600/40 text-red-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredFunds.length === 0 && (
        <div className="text-center py-12">
          <Coins className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Crypto Funds Found</h3>
          <p className="text-slate-400">Create your first crypto fund to get started.</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">
                {isCreateModalOpen ? 'Create Crypto Fund' : 'Edit Crypto Fund'}
              </h2>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                  setSelectedFund(null);
                  resetForm();
                }}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <form onSubmit={isCreateModalOpen ? createCryptoFund : updateCryptoFund} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Fund Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.funding_name}
                    onChange={(e) => setFormData({ ...formData, funding_name: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Enter fund name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Crypto Symbol
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.crypto_symbol}
                    onChange={(e) => setFormData({ ...formData, crypto_symbol: e.target.value.toUpperCase() })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="BTC, ETH, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Funding Type
                  </label>
                  <select
                    value={formData.funding_type}
                    onChange={(e) => setFormData({ ...formData, funding_type: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="investment">Investment</option>
                    <option value="staking">Staking</option>
                    <option value="liquidity">Liquidity Pool</option>
                    <option value="yield_farming">Yield Farming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Risk Level
                  </label>
                  <select
                    value={formData.risk_level}
                    onChange={(e) => setFormData({ ...formData, risk_level: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Target Amount ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.target_amount || ''}
                    onChange={(e) => setFormData({ ...formData, target_amount: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="1000000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Price per Unit ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price_per_unit || ''}
                    onChange={(e) => setFormData({ ...formData, price_per_unit: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Minimum Investment ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.minimum_investment || ''}
                    onChange={(e) => setFormData({ ...formData, minimum_investment: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="1000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Maximum Investment ($) - Optional
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maximum_investment || ''}
                    onChange={(e) => setFormData({ ...formData, maximum_investment: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="100000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    APY Rate (%)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.apy_rate || ''}
                    onChange={(e) => setFormData({ ...formData, apy_rate: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="12.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Lock Period (Days)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.lock_period_days || ''}
                    onChange={(e) => setFormData({ ...formData, lock_period_days: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="30"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Start Date - Optional
                  </label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    End Date - Optional
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Description - Optional
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Describe the crypto fund..."
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                    setSelectedFund(null);
                    resetForm();
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white py-2 px-4 rounded-lg font-medium transition-all"
                >
                  {isCreateModalOpen ? 'Create Fund' : 'Update Fund'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
