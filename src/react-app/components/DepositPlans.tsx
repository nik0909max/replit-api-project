import { useState, useEffect } from 'react';
import { Plus, Search, CreditCard, Edit, Trash2, Star } from 'lucide-react';

interface PricingPlan {
  id: number;
  plan_name: string;
  plan_type: string;
  base_price: number;
  currency: string;
  billing_period: string;
  features: string;
  max_users?: number;
  max_transactions?: number;
  trading_fee_percentage: number;
  withdrawal_fee: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export default function DepositPlans() {
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<PricingPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [formData, setFormData] = useState({
    plan_name: '',
    plan_type: 'subscription',
    base_price: 0,
    currency: 'USD',
    billing_period: 'monthly',
    features: '',
    max_users: 0,
    max_transactions: 0,
    trading_fee_percentage: 0,
    withdrawal_fee: 0,
    is_active: true,
    is_featured: false
  });

  useEffect(() => {
    fetchPricingPlans();
  }, []);

  useEffect(() => {
    filterPlans();
  }, [pricingPlans, searchTerm, typeFilter, statusFilter]);

  const fetchPricingPlans = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/pricing-plans');
      if (!response.ok) {
        throw new Error('Failed to fetch pricing plans');
      }
      const data = await response.json();
      setPricingPlans(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch pricing plans');
    } finally {
      setIsLoading(false);
    }
  };

  const filterPlans = () => {
    let filtered = [...pricingPlans];

    if (searchTerm) {
      filtered = filtered.filter(plan => 
        plan.plan_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.features.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(plan => plan.plan_type === typeFilter);
    }

    if (statusFilter !== 'all') {
      const isActive = statusFilter === 'active';
      filtered = filtered.filter(plan => plan.is_active === isActive);
    }

    setFilteredPlans(filtered);
  };

  const createPricingPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin/pricing-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to create pricing plan');
      }

      await fetchPricingPlans();
      setIsCreateModalOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create pricing plan');
    }
  };

  const updatePricingPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    try {
      const response = await fetch(`/api/admin/pricing-plans/${selectedPlan.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update pricing plan');
      }

      await fetchPricingPlans();
      setIsEditModalOpen(false);
      setSelectedPlan(null);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pricing plan');
    }
  };

  const togglePlanStatus = async (id: number, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/pricing-plans/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_active: !isActive }),
      });

      if (!response.ok) {
        throw new Error('Failed to update pricing plan');
      }

      await fetchPricingPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pricing plan');
    }
  };

  const toggleFeaturedStatus = async (id: number, isFeatured: boolean) => {
    try {
      const response = await fetch(`/api/admin/pricing-plans/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_featured: !isFeatured }),
      });

      if (!response.ok) {
        throw new Error('Failed to update pricing plan');
      }

      await fetchPricingPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update pricing plan');
    }
  };

  const deletePricingPlan = async (id: number) => {
    if (!confirm('Are you sure you want to delete this pricing plan?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/pricing-plans/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete pricing plan');
      }

      await fetchPricingPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete pricing plan');
    }
  };

  const resetForm = () => {
    setFormData({
      plan_name: '',
      plan_type: 'subscription',
      base_price: 0,
      currency: 'USD',
      billing_period: 'monthly',
      features: '',
      max_users: 0,
      max_transactions: 0,
      trading_fee_percentage: 0,
      withdrawal_fee: 0,
      is_active: true,
      is_featured: false
    });
  };

  const openEditModal = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setFormData({
      plan_name: plan.plan_name,
      plan_type: plan.plan_type,
      base_price: plan.base_price,
      currency: plan.currency,
      billing_period: plan.billing_period,
      features: plan.features,
      max_users: plan.max_users || 0,
      max_transactions: plan.max_transactions || 0,
      trading_fee_percentage: plan.trading_fee_percentage,
      withdrawal_fee: plan.withdrawal_fee,
      is_active: plan.is_active,
      is_featured: plan.is_featured
    });
    setIsEditModalOpen(true);
  };

  const getStatusBadge = (isActive: boolean) => {
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${
        isActive 
          ? 'bg-green-500/20 text-green-400 border-green-500/30'
          : 'bg-red-500/20 text-red-400 border-red-500/30'
      }`}>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      subscription: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      one_time: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      tiered: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[type as keyof typeof styles] || styles.subscription}`}>
        {type.replace('_', ' ').charAt(0).toUpperCase() + type.replace('_', ' ').slice(1)}
      </span>
    );
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const getBillingPeriodText = (period: string) => {
    const periods = {
      monthly: '/month',
      yearly: '/year',
      quarterly: '/quarter',
      weekly: '/week',
      one_time: 'one-time'
    };
    return periods[period as keyof typeof periods] || period;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading pricing plans...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white">Pricing Plan Management</h2>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-4 py-2 rounded-lg font-medium transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Pricing Plan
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

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-xl p-4 border border-white/10">
          <div className="text-2xl font-bold text-white">{pricingPlans.length}</div>
          <div className="text-sm text-slate-400">Total Plans</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-xl p-4 border border-white/10">
          <div className="text-2xl font-bold text-green-400">
            {pricingPlans.filter(p => p.is_active).length}
          </div>
          <div className="text-sm text-slate-400">Active Plans</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-xl p-4 border border-white/10">
          <div className="text-2xl font-bold text-yellow-400">
            {pricingPlans.filter(p => p.is_featured).length}
          </div>
          <div className="text-sm text-slate-400">Featured Plans</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-xl p-4 border border-white/10">
          <div className="text-2xl font-bold text-blue-400">
            {formatCurrency(Math.max(...pricingPlans.map(p => p.base_price), 0))}
          </div>
          <div className="text-sm text-slate-400">Highest Price</div>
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
                placeholder="Search pricing plans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="subscription">Subscription</option>
            <option value="one_time">One Time</option>
            <option value="tiered">Tiered</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Pricing Plans Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPlans.map((plan) => (
          <div
            key={plan.id}
            className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10 relative"
          >
            {plan.is_featured && (
              <div className="absolute -top-3 -right-3">
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full p-2">
                  <Star className="w-4 h-4 text-white" />
                </div>
              </div>
            )}

            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-white text-lg mb-1">{plan.plan_name}</h3>
                <div className="flex gap-2 mb-2">
                  {getTypeBadge(plan.plan_type)}
                  {getStatusBadge(plan.is_active)}
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">
                  {formatCurrency(plan.base_price, plan.currency)}
                </span>
                <span className="text-slate-400 text-sm">
                  {getBillingPeriodText(plan.billing_period)}
                </span>
              </div>
            </div>

            {/* Features */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-slate-300 mb-2">Features</h4>
              <div className="text-sm text-slate-400 bg-black/20 rounded-lg p-3">
                {plan.features || 'No features listed'}
              </div>
            </div>

            {/* Limits */}
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <div className="text-slate-400">Max Users</div>
                <div className="text-white font-medium">
                  {plan.max_users ? plan.max_users.toLocaleString() : 'Unlimited'}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Max Transactions</div>
                <div className="text-white font-medium">
                  {plan.max_transactions ? plan.max_transactions.toLocaleString() : 'Unlimited'}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Trading Fee</div>
                <div className="text-white font-medium">{plan.trading_fee_percentage}%</div>
              </div>
              <div>
                <div className="text-slate-400">Withdrawal Fee</div>
                <div className="text-white font-medium">
                  {formatCurrency(plan.withdrawal_fee, plan.currency)}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => openEditModal(plan)}
                className="flex-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => togglePlanStatus(plan.id, plan.is_active)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  plan.is_active
                    ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400'
                    : 'bg-green-600/20 hover:bg-green-600/40 text-green-400'
                }`}
              >
                {plan.is_active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => toggleFeaturedStatus(plan.id, plan.is_featured)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  plan.is_featured
                    ? 'bg-yellow-600/40 text-yellow-400'
                    : 'bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400'
                }`}
              >
                <Star className="w-4 h-4" />
              </button>
              <button
                onClick={() => deletePricingPlan(plan.id)}
                className="bg-red-600/20 hover:bg-red-600/40 text-red-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredPlans.length === 0 && (
        <div className="text-center py-12">
          <CreditCard className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Pricing Plans Found</h3>
          <p className="text-slate-400">Create your first pricing plan to get started.</p>
        </div>
      )}

      {/* Create/Edit Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">
                {isCreateModalOpen ? 'Create Pricing Plan' : 'Edit Pricing Plan'}
              </h2>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                  setSelectedPlan(null);
                  resetForm();
                }}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <form onSubmit={isCreateModalOpen ? createPricingPlan : updatePricingPlan} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.plan_name}
                    onChange={(e) => setFormData({ ...formData, plan_name: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter plan name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Plan Type
                  </label>
                  <select
                    value={formData.plan_type}
                    onChange={(e) => setFormData({ ...formData, plan_type: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="subscription">Subscription</option>
                    <option value="one_time">One Time</option>
                    <option value="tiered">Tiered</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Base Price
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.base_price || ''}
                    onChange={(e) => setFormData({ ...formData, base_price: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="99.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CHF">CHF</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Billing Period
                  </label>
                  <select
                    value={formData.billing_period}
                    onChange={(e) => setFormData({ ...formData, billing_period: e.target.value })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="weekly">Weekly</option>
                    <option value="one_time">One Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Trading Fee (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.trading_fee_percentage || ''}
                    onChange={(e) => setFormData({ ...formData, trading_fee_percentage: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="2.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Withdrawal Fee
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.withdrawal_fee || ''}
                    onChange={(e) => setFormData({ ...formData, withdrawal_fee: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="5.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Max Users (0 = unlimited)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.max_users || ''}
                    onChange={(e) => setFormData({ ...formData, max_users: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Max Transactions (0 = unlimited)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.max_transactions || ''}
                    onChange={(e) => setFormData({ ...formData, max_transactions: Number(e.target.value) })}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="1000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Features (separate with commas)
                </label>
                <textarea
                  rows={3}
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Trading platform access, Portfolio management, Customer support..."
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 bg-black/25 border-white/20 rounded text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-300">Active Plan</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 bg-black/25 border-white/20 rounded text-yellow-500 focus:ring-yellow-500"
                  />
                  <span className="text-sm text-slate-300">Featured Plan</span>
                </label>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                    setSelectedPlan(null);
                    resetForm();
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white py-2 px-4 rounded-lg font-medium transition-all"
                >
                  {isCreateModalOpen ? 'Create Plan' : 'Update Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
