import { useState, useEffect } from 'react';
import { 
  CreditCard, Plus, Edit, Trash2, Star, DollarSign, 
  Activity, Eye, ToggleLeft, ToggleRight 
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

interface PricingPlan {
  id: number;
  plan_name: string;
  plan_type: string;
  base_price: number;
  currency: string;
  billing_period: string;
  features: string;
  max_users: number;
  max_transactions: number;
  trading_fee_percentage: number;
  withdrawal_fee: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
}

interface PlanFormData {
  plan_name: string;
  plan_type: string;
  base_price: number;
  currency: string;
  billing_period: string;
  features: string;
  max_users: number;
  max_transactions: number;
  trading_fee_percentage: number;
  withdrawal_fee: number;
  is_active: boolean;
  is_featured: boolean;
}

export default function PricingManagement() {
  const { t } = useLanguage();
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [formData, setFormData] = useState<PlanFormData>({
    plan_name: '',
    plan_type: 'subscription',
    base_price: 0,
    currency: 'USD',
    billing_period: 'monthly',
    features: '',
    max_users: 1,
    max_transactions: 0,
    trading_fee_percentage: 0,
    withdrawal_fee: 0,
    is_active: true,
    is_featured: false,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/admin/pricing-plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data);
      }
    } catch (error) {
      console.error('Error fetching pricing plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingPlan 
        ? `/api/admin/pricing-plans/${editingPlan.id}`
        : '/api/admin/pricing-plans';
      
      const response = await fetch(url, {
        method: editingPlan ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchPlans();
        setShowCreateModal(false);
        setEditingPlan(null);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving pricing plan:', error);
    }
  };

  const handleToggle = async (id: number, field: 'is_active' | 'is_featured', value: boolean) => {
    try {
      const response = await fetch(`/api/admin/pricing-plans/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ [field]: value }),
      });

      if (response.ok) {
        await fetchPlans();
      }
    } catch (error) {
      console.error('Error updating plan:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this pricing plan?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/pricing-plans/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchPlans();
      }
    } catch (error) {
      console.error('Error deleting pricing plan:', error);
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
      max_users: 1,
      max_transactions: 0,
      trading_fee_percentage: 0,
      withdrawal_fee: 0,
      is_active: true,
      is_featured: false,
    });
  };

  const startEdit = (plan: PricingPlan) => {
    setEditingPlan(plan);
    setFormData({
      plan_name: plan.plan_name,
      plan_type: plan.plan_type,
      base_price: plan.base_price,
      currency: plan.currency,
      billing_period: plan.billing_period,
      features: plan.features || '',
      max_users: plan.max_users || 1,
      max_transactions: plan.max_transactions || 0,
      trading_fee_percentage: plan.trading_fee_percentage || 0,
      withdrawal_fee: plan.withdrawal_fee || 0,
      is_active: plan.is_active,
      is_featured: plan.is_featured,
    });
    setShowCreateModal(true);
  };

  const getPlanTypeColor = (type: string) => {
    switch (type) {
      case 'subscription': return 'text-blue-400';
      case 'one_time': return 'text-green-400';
      case 'usage_based': return 'text-purple-400';
      default: return 'text-slate-400';
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading pricing plans...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('admin.pricing')}</h2>
          <p className="text-slate-400">Manage subscription plans and pricing tiers</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingPlan(null);
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Pricing Plan
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <CreditCard className="w-5 h-5 text-green-400" />
            <span className="text-sm text-slate-400">Total Plans</span>
          </div>
          <div className="text-2xl font-bold text-white">{plans.length}</div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Activity className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-slate-400">Active Plans</span>
          </div>
          <div className="text-2xl font-bold text-blue-400">
            {plans.filter(p => p.is_active).length}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Star className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-slate-400">Featured Plans</span>
          </div>
          <div className="text-2xl font-bold text-yellow-400">
            {plans.filter(p => p.is_featured).length}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-5 h-5 text-green-400" />
            <span className="text-sm text-slate-400">Avg Price</span>
          </div>
          <div className="text-2xl font-bold text-green-400">
            ${plans.length > 0 ? 
              (plans.reduce((sum, p) => sum + p.base_price, 0) / plans.length).toFixed(0) : 0
            }
          </div>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className={`bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border ${
            plan.is_featured ? 'border-yellow-500/50 ring-2 ring-yellow-500/20' : 'border-white/10'
          } relative`}>
            
            {/* Featured Badge */}
            {plan.is_featured && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <div className="bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  FEATURED
                </div>
              </div>
            )}

            {/* Plan Header */}
            <div className="text-center mb-6 pt-2">
              <h3 className="text-xl font-bold text-white mb-2">{plan.plan_name}</h3>
              <div className="flex items-center justify-center gap-1">
                <span className="text-3xl font-bold text-green-400">
                  {plan.currency === 'USD' ? '$' : plan.currency}
                  {plan.base_price}
                </span>
                <span className="text-slate-400">/{plan.billing_period}</span>
              </div>
              <div className={`text-sm font-medium mt-2 ${getPlanTypeColor(plan.plan_type)}`}>
                {plan.plan_type.replace('_', ' ').toUpperCase()}
              </div>
            </div>

            {/* Plan Details */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Max Users</span>
                <span className="text-white font-medium">
                  {plan.max_users || 'Unlimited'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Trading Fee</span>
                <span className="text-white font-medium">
                  {plan.trading_fee_percentage}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Withdrawal Fee</span>
                <span className="text-white font-medium">
                  ${plan.withdrawal_fee}
                </span>
              </div>

              {plan.max_transactions > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">Max Transactions</span>
                  <span className="text-white font-medium">
                    {plan.max_transactions.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Features */}
            {plan.features && (
              <div className="mb-6">
                <h4 className="text-white font-medium mb-2">Features</h4>
                <div className="text-slate-300 text-sm">
                  {plan.features.split(',').map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                      {feature.trim()}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Toggles */}
            <div className="flex items-center justify-between mb-4 p-3 bg-black/20 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-slate-400 text-sm">Active</span>
                <button
                  onClick={() => handleToggle(plan.id, 'is_active', !plan.is_active)}
                  className="text-blue-400 hover:text-blue-300"
                >
                  {plan.is_active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-slate-400 text-sm">Featured</span>
                <button
                  onClick={() => handleToggle(plan.id, 'is_featured', !plan.is_featured)}
                  className="text-yellow-400 hover:text-yellow-300"
                >
                  {plan.is_featured ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => startEdit(plan)}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button className="flex items-center justify-center gap-2 bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(plan.id)}
                className="flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Creation Date */}
            <div className="text-center mt-4 text-xs text-slate-500">
              Created {new Date(plan.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingPlan ? 'Edit Pricing Plan' : 'Create Pricing Plan'}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingPlan(null);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Plan Name
                    </label>
                    <input
                      type="text"
                      value={formData.plan_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, plan_name: e.target.value }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                      placeholder="Basic, Pro, Enterprise..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Plan Type
                    </label>
                    <select
                      value={formData.plan_type}
                      onChange={(e) => setFormData(prev => ({ ...prev, plan_type: e.target.value }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="subscription">Subscription</option>
                      <option value="one_time">One-time Payment</option>
                      <option value="usage_based">Usage-based</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Base Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.base_price}
                      onChange={(e) => setFormData(prev => ({ ...prev, base_price: parseFloat(e.target.value) }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Currency
                    </label>
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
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
                      onChange={(e) => setFormData(prev => ({ ...prev, billing_period: e.target.value }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="one_time">One-time</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Max Users
                    </label>
                    <input
                      type="number"
                      value={formData.max_users}
                      onChange={(e) => setFormData(prev => ({ ...prev, max_users: parseInt(e.target.value) }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Max Transactions
                    </label>
                    <input
                      type="number"
                      value={formData.max_transactions}
                      onChange={(e) => setFormData(prev => ({ ...prev, max_transactions: parseInt(e.target.value) }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                      placeholder="0 = unlimited"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Trading Fee (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.trading_fee_percentage}
                      onChange={(e) => setFormData(prev => ({ ...prev, trading_fee_percentage: parseFloat(e.target.value) }))}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Withdrawal Fee ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.withdrawal_fee}
                    onChange={(e) => setFormData(prev => ({ ...prev, withdrawal_fee: parseFloat(e.target.value) }))}
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Features (comma-separated)
                  </label>
                  <textarea
                    value={formData.features}
                    onChange={(e) => setFormData(prev => ({ ...prev, features: e.target.value }))}
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    rows={3}
                    placeholder="Basic trading, Market data, Email support"
                  />
                </div>

                <div className="flex gap-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                      className="w-4 h-4 bg-slate-700 border-slate-600 rounded"
                    />
                    <span className="text-slate-300">Active Plan</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_featured: e.target.checked }))}
                      className="w-4 h-4 bg-slate-700 border-slate-600 rounded"
                    />
                    <span className="text-slate-300">Featured Plan</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setEditingPlan(null);
                    }}
                    className="flex-1 py-2 px-4 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    {editingPlan ? 'Update Plan' : 'Create Plan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
