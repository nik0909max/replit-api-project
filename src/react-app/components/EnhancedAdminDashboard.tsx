import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Users, AlertTriangle, Search, Edit, Trash2, Eye, UserCheck, UserX, Target,
  Download, Upload, Coins, CreditCard, MapPin, Phone, Star,
  RefreshCw, X, Loader2
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

interface User {
  id: number;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  country: string;
  date_of_birth?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  role: string;
  is_verified: boolean;
  account_status: string;
  risk_score: number;
  last_activity_date: string;
  created_at: string;
  notes?: string;
  assigned_to?: string;
  analytics?: {
    total_deposits: number;
    total_withdrawals: number;
    portfolio_value: number;
    overall_potential_score: number;
    trading_volume_30d: number;
    profit_loss: number;
    total_trades: number;
    avg_trade_size: number;
    activity_score: number;
    engagement_score: number;
    retention_score: number;
  };
}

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
  created_by?: string;
  created_at: string;
}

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
}

interface Investor {
  id: number;
  user_id: string;
  investor_type: string;
  accredited_status: boolean;
  investment_limit?: number;
  risk_tolerance: string;
  investment_preferences: string;
  aml_status: string;
  tax_jurisdiction: string;
  portfolio_value: number;
  created_at: string;
}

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
  status: string;
  transaction_hash?: string;
  processed_at?: string;
  created_at: string;
}

interface Transaction {
  id: number;
  user_id: string;
  asset_symbol: string;
  asset_type: string;
  trade_type: string;
  order_type: string;
  quantity: number;
  price: number;
  total_amount: number;
  fees: number;
  status: string;
  execution_price?: number;
  executed_quantity: number;
  remaining_quantity?: number;
  filled_at?: string;
  expires_at?: string;
  notes?: string;
  created_at: string;
}

interface FundraisingCampaign {
  id: number;
  asset_id: number;
  campaign_name: string;
  target_amount: number;
  raised_amount: number;
  minimum_investment: number;
  maximum_investment?: number;
  start_date?: string;
  end_date?: string;
  campaign_status: string;
  investor_count: number;
  campaign_description?: string;
  marketing_materials_url?: string;
  legal_documents_url?: string;
  created_at: string;
}

interface KYCReview {
  id: number;
  user_id: string;
  identity_verified: boolean;
  address_verified: boolean;
  phone_verified: boolean;
  overall_status: string;
  verification_date?: string;
  verified_by?: string;
  created_at: string;
}


export default function EnhancedAdminDashboard() {
  const { t } = useLanguage();
  
  // Core data states
  const [users, setUsers] = useState<User[]>([]);
  const [cryptoFunding, setCryptoFunding] = useState<CryptoFunding[]>([]);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [fundraisingCampaigns, setFundraisingCampaigns] = useState<FundraisingCampaign[]>([]);
  const [kycReviews, setKycReviews] = useState<KYCReview[]>([]);
  
  // UI states
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [lowPotentialUsers, setLowPotentialUsers] = useState<User[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Safe fetch utility with better error handling and timeout
  const safeFetch = async <T = unknown>(url: string): Promise<T[]> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        console.warn(`API endpoint ${url} returned ${response.status}, using empty data`);
        return [];
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.warn(`API endpoint ${url} failed, using empty data:`, error);
      return []; // Return empty array instead of rejecting
    }
  };

  // Fetch all admin data with simplified approach
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setApiError(null);
      
      console.log('Starting to fetch admin data...');
      
      // Use Promise.allSettled with timeout to prevent hanging
      const dataPromises = Promise.allSettled([
        safeFetch<User>('/api/admin/enhanced-users'),
        safeFetch<CryptoFunding>('/api/admin/crypto-funding'),
        safeFetch<PricingPlan>('/api/admin/pricing-plans'),
        safeFetch<Investor>('/api/admin/investors'),
        safeFetch<Investment>('/api/admin/investments'),
        safeFetch<Transaction>('/api/admin/transactions'),
        safeFetch<FundraisingCampaign>('/api/admin/fundraising-campaigns'),
        safeFetch<KYCReview>('/api/admin/kyc-reviews')
      ]);

      // Add a timeout for the entire operation
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Data fetch timeout')), 5000)
      );

      const results = await Promise.race([dataPromises, timeoutPromise]) as PromiseSettledResult<unknown>[];
      
      // Set data from results
      if (Array.isArray(results)) {
        const [usersData, cryptoData, pricingData, investorsData, investmentsData, transactionsData, campaignsData, kycData] = results;
        
        setUsers(usersData.status === 'fulfilled' ? (usersData.value as User[]) : []);
        setCryptoFunding(cryptoData.status === 'fulfilled' ? (cryptoData.value as CryptoFunding[]) : []);
        setPricingPlans(pricingData.status === 'fulfilled' ? (pricingData.value as PricingPlan[]) : []);
        setInvestors(investorsData.status === 'fulfilled' ? (investorsData.value as Investor[]) : []);
        setInvestments(investmentsData.status === 'fulfilled' ? (investmentsData.value as Investment[]) : []);
        setTransactions(transactionsData.status === 'fulfilled' ? (transactionsData.value as Transaction[]) : []);
        setFundraisingCampaigns(campaignsData.status === 'fulfilled' ? (campaignsData.value as FundraisingCampaign[]) : []);
        setKycReviews(kycData.status === 'fulfilled' ? (kycData.value as KYCReview[]) : []);
      }
      
      console.log('Admin data fetch completed');
    } catch (error) {
      console.warn('Data fetch failed, using mock data:', error);
      // Provide mock data if APIs fail
      setUsers([]);
      setCryptoFunding([]);
      setPricingPlans([]);
      setInvestors([]);
      setInvestments([]);
      setTransactions([]);
      setFundraisingCampaigns([]);
      setKycReviews([]);
    } finally {
      setIsLoading(false);
    }
  }, []); // Remove dependencies to prevent loops

  // Use a ref to prevent multiple simultaneous calls
  const hasFetched = useRef(false);
  
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      // Add a small delay to prevent race conditions
      setTimeout(() => {
        fetchData();
      }, 100);
    }
  }, [fetchData]);

  // Enhanced stats calculation
  const dashboardStats = useMemo(() => {
    const totalPortfolioValue = users.reduce((sum, user) => sum + (user.analytics?.portfolio_value || 0), 0);
    const totalInvested = investors.reduce((sum, investor) => sum + (investor.portfolio_value || 0), 0);
    const activeInvestments = investments.filter(inv => inv.status === 'completed').length;
    const pendingTransactions = transactions.filter(t => t.status === 'pending').length;
    const pendingKYC = kycReviews.filter(k => k.overall_status === 'pending').length;
    const activeCampaigns = fundraisingCampaigns.filter(c => c.campaign_status === 'active').length;

    return {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.account_status === 'active').length,
      lowPotentialUsers: users.filter(u => (u.risk_score || 50) < 40).length,
      totalInvestors: investors.length,
      totalInvestments: investments.length,
      activeInvestments,
      totalTransactions: transactions.length,
      pendingTransactions,
      totalPortfolioValue,
      totalInvested,
      pendingKYC,
      activeCampaigns,
      cryptoFunds: cryptoFunding.length,
      activeCryptoFunds: cryptoFunding.filter(f => f.status === 'active').length,
      pricingPlans: pricingPlans.length,
      activePricingPlans: pricingPlans.filter(p => p.is_active).length
    };
  }, [users, investors, investments, transactions, fundraisingCampaigns, kycReviews, cryptoFunding, pricingPlans]);

  // Refresh data
  const handleRefresh = async () => {
    setIsRefreshing(true);
    hasFetched.current = false; // Reset the fetch flag
    try {
      await fetchData();
    } catch (error) {
      console.error('Refresh failed:', error);
    }
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  // Scan for low potential clients
  const scanLowPotentialClients = async () => {
    try {
      const response = await fetch('/api/admin/scan-low-potential', {
        method: 'POST',
      });
      if (response.ok) {
        const lowPotential = await response.json();
        setLowPotentialUsers(lowPotential);
      } else {
        console.error('Scan failed:', response.status);
        setApiError('Failed to scan low potential clients');
      }
    } catch (error) {
      console.error('Error scanning low potential clients:', error);
      setApiError('Error scanning low potential clients');
    }
  };

  // Bulk delete users
  const bulkDeleteUsers = async () => {
    if (selectedUsers.length === 0 || !confirm(`Delete ${selectedUsers.length} users? This action cannot be undone.`)) {
      return;
    }
    try {
      const response = await fetch('/api/admin/bulk-delete-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_ids: selectedUsers }),
      });
      if (response.ok) {
        setSelectedUsers([]);
        fetchData();
        setShowBulkActions(false);
      } else {
        console.error('Bulk delete failed:', response.status);
        setApiError('Failed to delete users');
      }
    } catch (error) {
      console.error('Error bulk deleting users:', error);
      setApiError('Error deleting users');
    }
  };

  // Update user status
  const updateUserStatus = async (userId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ account_status: status }),
      });
      if (response.ok) {
        setUsers(prev => prev.map(user => 
          user.user_id === userId ? { ...user, account_status: status } : user
        ));
      } else {
        console.error('Status update failed:', response.status);
        setApiError('Failed to update user status');
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      setApiError('Error updating user status');
    }
  };

  // Utility functions
  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      inactive: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      suspended: 'bg-red-500/20 text-red-400 border-red-500/30',
      pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    };
   
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Filtered users for display
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch =
        (user.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
     
      const matchesStatus = statusFilter === 'all' || user.account_status === statusFilter;
     
      const score = user.risk_score || 50;
      const matchesRisk = riskFilter === 'all' ||
        (riskFilter === 'high' && score >= 80) ||
        (riskFilter === 'medium' && score >= 40 && score < 80) ||
        (riskFilter === 'low' && score < 40);
     
      return matchesSearch && matchesStatus && matchesRisk;
    });
  }, [users, searchTerm, statusFilter, riskFilter]);

  // Loading state
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">{t('admin.loadingDashboard')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* API Error Alert */}
      {apiError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-red-400">
            <AlertTriangle className="w-5 h-5" />
            <span>{apiError}</span>
            <button onClick={() => setApiError(null)} className="ml-auto text-red-400 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('admin.enhancedDashboard')}</h1>
          <p className="text-slate-400">{t('admin.dashboardDescription')}</p>
        </div>
        <button 
          onClick={handleRefresh} 
          disabled={isRefreshing} 
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {t('common.refresh')}
        </button>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-slate-400">{t('admin.totalUsers')}</span>
          </div>
          <div className="text-2xl font-bold text-white">{dashboardStats.totalUsers}</div>
          <div className="text-xs text-slate-400 mt-1">
            {dashboardStats.activeUsers} {t('admin.active')}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Target className="w-5 h-5 text-orange-400" />
            <span className="text-sm text-slate-400">{t('admin.lowPotential')}</span>
          </div>
          <div className="text-2xl font-bold text-orange-400">
            {dashboardStats.lowPotentialUsers}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {t('admin.under40RiskScore')}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <Coins className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-slate-400">{t('admin.cryptoFunds')}</span>
          </div>
          <div className="text-2xl font-bold text-white">{dashboardStats.cryptoFunds}</div>
          <div className="text-xs text-slate-400 mt-1">
            {dashboardStats.activeCryptoFunds} {t('admin.active')}
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <CreditCard className="w-5 h-5 text-green-400" />
            <span className="text-sm text-slate-400">{t('admin.pricingPlans')}</span>
          </div>
          <div className="text-2xl font-bold text-white">{dashboardStats.pricingPlans}</div>
          <div className="text-xs text-slate-400 mt-1">
            {dashboardStats.activePricingPlans} {t('admin.activePlans')}
          </div>
        </div>
      </div>

      {/* Action Bar for Users */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={scanLowPotentialClients}
              className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Target className="w-4 h-4" />
              {t('admin.scanLowPotential')}
            </button>
           
            <button
              onClick={() => setShowBulkActions(!showBulkActions)}
              disabled={selectedUsers.length === 0}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {t('admin.bulkDelete')} ({selectedUsers.length})
            </button>

            <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              <Download className="w-4 h-4" />
              {t('admin.exportData')}
            </button>

            <button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              <Upload className="w-4 h-4" />
              {t('admin.importUsers')}
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder={t('admin.searchUsers')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('admin.allStatus')}</option>
              <option value="active">{t('admin.active')}</option>
              <option value="inactive">{t('admin.inactive')}</option>
              <option value="suspended">{t('admin.suspended')}</option>
              <option value="pending">{t('admin.pending')}</option>
            </select>
            
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('admin.allRiskLevels')}</option>
              <option value="high">{t('admin.highRisk')} (80+)</option>
              <option value="medium">{t('admin.mediumRisk')} (40-79)</option>
              <option value="low">{t('admin.lowRisk')} ({t('admin.under40')})</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions Panel */}
        {showBulkActions && selectedUsers.length > 0 && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-red-400 font-medium">
                {selectedUsers.length} {t('admin.usersSelectedForDeletion')}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowBulkActions(false)}
                  className="text-slate-400 hover:text-white px-3 py-1 rounded text-sm"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={bulkDeleteUsers}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                >
                  {t('admin.confirmDelete')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Users Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">{t('admin.userManagement')}</h2>
          <div className="text-sm text-slate-400">
            {t('admin.showing')} {filteredUsers.length} {t('admin.of')} {users.length} {t('admin.users')}
          </div>
        </div>
       
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedUsers(filteredUsers.map(u => u.user_id));
                      } else {
                        setSelectedUsers([]);
                      }
                    }}
                    className="w-4 h-4 bg-slate-700 border-slate-600 rounded"
                  />
                </th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.user')}</th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.contact')}</th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.status')}</th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.riskScore')}</th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.portfolioValue')}</th>
                <th className="text-left py-3 text-slate-400 font-medium">{t('admin.lastActivity')}</th>
                <th className="text-right py-3 text-slate-400 font-medium">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.user_id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.user_id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(prev => [...prev, user.user_id]);
                        } else {
                          setSelectedUsers(prev => prev.filter(id => id !== user.user_id));
                        }
                      }}
                      className="w-4 h-4 bg-slate-700 border-slate-600 rounded"
                    />
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {(user.first_name || '').charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-white">
                          {user.first_name || 'N/A'} {user.last_name || ''}
                        </div>
                        <div className="text-sm text-slate-400">{user.email || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="text-sm text-slate-300">
                      {user.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {user.phone}
                        </div>
                      )}
                      {user.country && (
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {user.country}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4">
                    {getStatusBadge(user.account_status || 'pending')}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${getRiskScoreColor(user.risk_score || 50)}`}>
                        {user.risk_score || 50}
                      </span>
                      {(user.risk_score || 50) >= 80 && <Star className="w-4 h-4 text-yellow-400" />}
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="text-white font-medium">
                      ${(user.analytics?.portfolio_value || 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-400">
                      P/L: ${((user.analytics?.total_deposits || 0) - (user.analytics?.total_withdrawals || 0)).toLocaleString()}
                    </div>
                  </td>
                  <td className="py-4 text-slate-300 text-sm">
                    {user.last_activity_date ?
                      new Date(user.last_activity_date).toLocaleDateString() :
                      t('admin.never')
                    }
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => updateUserStatus(user.user_id, user.account_status === 'active' ? 'suspended' : 'active')}
                        className={`p-2 rounded-lg text-xs transition-colors ${
                          user.account_status === 'active'
                            ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400'
                            : 'bg-green-600/20 hover:bg-green-600/40 text-green-400'
                        }`}
                      >
                        {user.account_status === 'active' ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                      </button>
                      <button className="p-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg text-xs transition-colors">
                        <Eye className="w-3 h-3" />
                      </button>
                      <button className="p-2 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 rounded-lg text-xs transition-colors">
                        <Edit className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{t('admin.noUsersFound')}</p>
          </div>
        )}
      </div>

      {/* Low Potential Clients Alert */}
      {lowPotentialUsers.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-orange-400 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-orange-400 mb-2">
                {t('admin.lowPotentialClientsDetected')}
              </h3>
              <p className="text-slate-300 mb-4">
                Found {lowPotentialUsers.length} clients with low engagement and potential scores.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedUsers(lowPotentialUsers.map(u => u.user_id));
                    setShowBulkActions(true);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  {t('admin.selectForRemoval')}
                </button>
                <button
                  onClick={() => setLowPotentialUsers([])}
                  className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  {t('common.dismiss')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
