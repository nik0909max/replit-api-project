import { useState, useEffect } from 'react';
import { 
  Shield, Users, CheckCircle, XCircle, Clock, Search, Building2, BarChart3,
  Coins, Wallet, Activity, TrendingUp, UserCheck,
  BarChart, PieChart
} from 'lucide-react';
import * as Icons from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import Layout from '../components/Layout';
import CompanyManagement from '../components/CompanyManagement';
import StockManagement from '../components/StockManagement';
import DigitalAssetsManagement from '../components/DigitalAssetsManagement';
import InvestorManagement from '../components/InvestorManagement';
import TransactionsManagement from '../components/TransactionsManagement';
import FundraisingManagement from '../components/FundraisingManagement';
import LeadsManagement from '../components/LeadsManagement';
import KYCManagement from '../components/KYCManagement';
import ComplianceManagement from '../components/ComplianceManagement';
import SystemAnalytics from '../components/SystemAnalytics';
import EnhancedAdminDashboard from '../components/EnhancedAdminDashboard';
import CryptoFundingManagement from '../components/CryptoFundingManagement';
import PricingManagement from '../components/PricingManagement';
import ClientManagement from '../components/ClientManagement';
import InvestmentManagement from '../components/InvestmentManagement';
import ForexManagement from '../components/ForexManagement';
import IPOManagement from '../components/IPOManagement';
import CommoditiesManagement from '../components/CommoditiesManagement';
import DepositManagement from '../components/DepositManagement';
import ClientAssetManagement from '../components/ClientAssetManagement';

interface AdminUser {
  id: number;
  user_id: string;
  role: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  country?: string;
  is_verified: boolean;
  kyc_status?: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface SystemStats {
  totalUsers: number;
  verifiedUsers: number;
  pendingKYC: number;
  rejectedKYC: number;
  totalAssets: number;
  activeInvestors: number;
  totalTransactions: number;
  totalRaised: number;
  totalCompanies: number;
  totalStocks: number;
  totalLeads: number;
  activeCampaigns: number;
}

export default function Admin() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('enhanced-overview');

  useEffect(() => {
    fetchUsers();
    fetchSystemStats();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, statusFilter, roleFilter]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else if (response.status === 403) {
        console.error('Access denied to admin panel');
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchSystemStats = async () => {
    try {
      const response = await fetch('/api/admin/system-stats');
      if (response.ok) {
        const data = await response.json();
        setSystemStats(data);
      }
    } catch (error) {
      console.error('Error fetching system stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.kyc_status === statusFilter);
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  };

  const updateKYCStatus = async (userId: string, status: 'approved' | 'rejected', verificationData: any) => {
    try {
      const response = await fetch(`/api/admin/kyc/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          overall_status: status,
          identity_verified: status === 'approved',
          address_verified: status === 'approved',
          phone_verified: status === 'approved',
          ...verificationData
        }),
      });

      if (response.ok) {
        await fetchUsers();
        await fetchSystemStats();
      } else {
        throw new Error('Failed to update KYC status');
      }
    } catch (error) {
      console.error('Error updating KYC status:', error);
      alert('Failed to update KYC status. Please try again.');
    }
  };

  const getStatusBadge = (status?: string) => {
    const styles = {
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };
    
    const statusKey = status || 'pending';
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[statusKey as keyof typeof styles]}`}>
        {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    const styles = {
      admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      support: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      client: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[role as keyof typeof styles]}`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const tabConfig = [
    { id: 'enhanced-overview', label: 'Enhanced Admin', icon: BarChart, color: 'purple' },
    { id: 'overview', label: 'System Overview', icon: BarChart, color: 'slate' },
    { id: 'users', label: 'Users', icon: Users, color: 'blue' },
    { id: 'clients', label: 'Clients', icon: UserCheck, color: 'cyan' },
    { id: 'assign-assets', label: 'Assign Assets', icon: Icons.Gift, color: 'indigo' },
    { id: 'marketplace', label: 'Marketplace', icon: Coins, color: 'blue' },
    { id: 'companies', label: 'Add Companies', icon: Building2, color: 'indigo' },
    { id: 'stocks', label: 'Add Stocks', icon: BarChart3, color: 'green' },
    { id: 'forex', label: 'Add Forex', icon: Icons.DollarSign, color: 'blue' },
    { id: 'ipo', label: 'Add IPO', icon: Icons.TrendingUp, color: 'purple' },
    { id: 'commodities', label: 'Add Commodities', icon: Icons.Package, color: 'amber' },
    { id: 'digital-assets', label: 'Add Assets', icon: Coins, color: 'yellow' },
    { id: 'deposits', label: 'Authorize Deposits', icon: Icons.CreditCard, color: 'emerald' },
    { id: 'crypto-funding', label: 'Crypto Funding', icon: Coins, color: 'orange' },
    { id: 'pricing', label: 'Pricing Plans', icon: Wallet, color: 'emerald' },
    { id: 'investors', label: 'Investors', icon: Wallet, color: 'teal' },
    { id: 'investments', label: 'Investments', icon: TrendingUp, color: 'emerald' },
    { id: 'transactions', label: 'Transactions', icon: Activity, color: 'orange' },
    { id: 'fundraising', label: 'Fundraising', icon: TrendingUp, color: 'pink' },
    { id: 'leads', label: 'Leads', icon: Users, color: 'cyan' },
    { id: 'kyc', label: 'KYC Review', icon: UserCheck, color: 'emerald' },
    { id: 'compliance', label: 'Compliance', icon: Shield, color: 'red' },
    { id: 'analytics', label: 'Analytics', icon: PieChart, color: 'violet' }
  ];

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading admin dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Admin Header */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-purple-400" />
            <h1 className="text-2xl font-bold text-white">{t('admin.title')}</h1>
          </div>
          <p className="text-slate-300">
            {t('admin.description')}
          </p>
          
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mt-6 max-h-40 overflow-y-auto">
            {tabConfig.map((tab) => {
              const IconComponent = tab.icon;
              const isActive = activeTab === tab.id;
              const colorClasses = {
                purple: isActive ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                slate: isActive ? 'bg-slate-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                blue: isActive ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                cyan: isActive ? 'bg-cyan-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                indigo: isActive ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                green: isActive ? 'bg-green-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                emerald: isActive ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                yellow: isActive ? 'bg-yellow-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                amber: isActive ? 'bg-amber-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                orange: isActive ? 'bg-orange-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                teal: isActive ? 'bg-teal-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                pink: isActive ? 'bg-pink-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                red: isActive ? 'bg-red-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10',
                violet: isActive ? 'bg-violet-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              };
              
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    colorClasses[tab.color as keyof typeof colorClasses] || 
                    (isActive ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10')
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'enhanced-overview' && (
          <EnhancedAdminDashboard />
        )}

        {/* Client Management */}
        {activeTab === 'clients' && <ClientManagement />}
        
        {/* Asset Assignment Feature - Make sure it's prominently visible */}
        {activeTab === 'assign-assets' && <ClientAssetManagement />}

        {activeTab === 'crypto-funding' && <CryptoFundingManagement />}
        
        {activeTab === 'pricing' && <PricingManagement />}

        {activeTab === 'overview' && (
          <>
            {/* System Overview Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span className="text-sm text-slate-400">Total Users</span>
                </div>
                <div className="text-2xl font-bold text-white">{systemStats?.totalUsers || users.length}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {systemStats?.verifiedUsers || users.filter(u => u.kyc_status === 'approved').length} verified
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Coins className="w-5 h-5 text-yellow-400" />
                  <span className="text-sm text-slate-400">Digital Assets</span>
                </div>
                <div className="text-2xl font-bold text-white">{systemStats?.totalAssets || 0}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {systemStats?.activeCampaigns || 0} active campaigns
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Activity className="w-5 h-5 text-orange-400" />
                  <span className="text-sm text-slate-400">Transactions</span>
                </div>
                <div className="text-2xl font-bold text-white">{systemStats?.totalTransactions || 0}</div>
                <div className="text-xs text-slate-400 mt-1">
                  ${(systemStats?.totalRaised || 0).toLocaleString()} raised
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <BarChart3 className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-slate-400">Market Data</span>
                </div>
                <div className="text-2xl font-bold text-white">{systemStats?.totalStocks || 0}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {systemStats?.totalCompanies || 0} companies
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <button 
                  type="button"
                  onClick={() => setActiveTab('assign-assets')}
                  className="flex items-center gap-3 p-4 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 rounded-lg transition-colors text-left"
                >
                  <Icons.Gift className="w-6 h-6 text-purple-400" />
                  <div>
                    <div className="font-semibold text-white">Assign Assets</div>
                    <div className="text-sm text-slate-400">To clients</div>
                  </div>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveTab('kyc')}
                  className="flex items-center gap-3 p-4 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-lg transition-colors text-left"
                >
                  <Clock className="w-6 h-6 text-yellow-400" />
                  <div>
                    <div className="font-semibold text-white">Review KYC</div>
                    <div className="text-sm text-slate-400">{users.filter(u => u.kyc_status === 'pending').length} pending</div>
                  </div>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveTab('leads')}
                  className="flex items-center gap-3 p-4 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-lg transition-colors text-left"
                >
                  <Users className="w-6 h-6 text-cyan-400" />
                  <div>
                    <div className="font-semibold text-white">Manage Leads</div>
                    <div className="text-sm text-slate-400">{systemStats?.totalLeads || 0} total</div>
                  </div>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveTab('digital-assets')}
                  className="flex items-center gap-3 p-4 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-lg transition-colors text-left"
                >
                  <Coins className="w-6 h-6 text-yellow-400" />
                  <div>
                    <div className="font-semibold text-white">Create Asset</div>
                    <div className="text-sm text-slate-400">New issuance</div>
                  </div>
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="flex items-center gap-3 p-4 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 rounded-lg transition-colors text-left"
                >
                  <PieChart className="w-6 h-6 text-violet-400" />
                  <div>
                    <div className="font-semibold text-white">View Analytics</div>
                    <div className="text-sm text-slate-400">System reports</div>
                  </div>
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <>
            {/* User Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span className="text-sm text-slate-400">Total Users</span>
                </div>
                <div className="text-2xl font-bold text-white">{users.length}</div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-slate-400">Verified</span>
                </div>
                <div className="text-2xl font-bold text-green-400">
                  {users.filter(u => u.kyc_status === 'approved').length}
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <span className="text-sm text-slate-400">Pending</span>
                </div>
                <div className="text-2xl font-bold text-yellow-400">
                  {users.filter(u => u.kyc_status === 'pending').length}
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <XCircle className="w-5 h-5 text-red-400" />
                  <span className="text-sm text-slate-400">Rejected</span>
                </div>
                <div className="text-2xl font-bold text-red-400">
                  {users.filter(u => u.kyc_status === 'rejected').length}
                </div>
              </div>
            </div>

            {/* User Filters */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Roles</option>
                  <option value="client">Client</option>
                  <option value="support">Support</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-6">User Management</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-3 text-slate-400 font-medium">User</th>
                      <th className="text-left py-3 text-slate-400 font-medium">Role</th>
                      <th className="text-left py-3 text-slate-400 font-medium">Contact</th>
                      <th className="text-left py-3 text-slate-400 font-medium">KYC Status</th>
                      <th className="text-left py-3 text-slate-400 font-medium">Joined</th>
                      <th className="text-right py-3 text-slate-400 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((adminUser) => (
                      <tr key={adminUser.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <div>
                            <div className="font-semibold text-white">
                              {adminUser.first_name && adminUser.last_name 
                                ? `${adminUser.first_name} ${adminUser.last_name}`
                                : 'No name set'
                              }
                            </div>
                            <div className="text-sm text-slate-400">{adminUser.email}</div>
                          </div>
                        </td>
                        <td className="py-4">
                          {getRoleBadge(adminUser.role)}
                        </td>
                        <td className="py-4">
                          <div className="text-sm text-slate-300">
                            {adminUser.phone || 'No phone'}
                          </div>
                          <div className="text-xs text-slate-400">
                            {adminUser.country || 'No country'}
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(adminUser.kyc_status)}
                            {getStatusBadge(adminUser.kyc_status)}
                          </div>
                        </td>
                        <td className="py-4 text-slate-300 text-sm">
                          {new Date(adminUser.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex gap-2 justify-end">
                            {adminUser.kyc_status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => updateKYCStatus(adminUser.user_id, 'approved', {})}
                                  className="bg-green-600/20 hover:bg-green-600/40 text-green-400 px-3 py-1 rounded text-sm transition-colors"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateKYCStatus(adminUser.user_id, 'rejected', {})}
                                  className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1 rounded text-sm transition-colors"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button type="button" className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1 rounded text-sm transition-colors">
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Users Found</h3>
                  <p className="text-slate-400">Try adjusting your search filters.</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div className="space-y-6">
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <Coins className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold text-white">Admin Marketplace</h2>
              </div>
              
              <p className="text-slate-300 mb-8">
                Manage market instruments and investment products. Add new stocks, IPOs, and other financial assets to the platform.
              </p>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <button 
                  onClick={() => setActiveTab('stocks')}
                  className="group p-6 bg-gradient-to-br from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 border border-green-500/30 hover:border-green-400/50 rounded-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <BarChart3 className="w-8 h-8 text-green-400 group-hover:text-green-300 transition-colors" />
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-white group-hover:text-green-100 transition-colors">Add Stock</h3>
                      <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Add new stocks</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
                    Add publicly traded companies and their stock information to the marketplace.
                  </p>
                </button>

                <button 
                  onClick={() => setActiveTab('ipo')}
                  className="group p-6 bg-gradient-to-br from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 border border-purple-500/30 hover:border-purple-400/50 rounded-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Icons.TrendingUp className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-white group-hover:text-purple-100 transition-colors">Add IPO</h3>
                      <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Add new IPOs</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
                    Add upcoming and active Initial Public Offerings for client investment.
                  </p>
                </button>

                <button 
                  onClick={() => setActiveTab('forex')}
                  className="group p-6 bg-gradient-to-br from-blue-600/20 to-cyan-600/20 hover:from-blue-600/30 hover:to-cyan-600/30 border border-blue-500/30 hover:border-blue-400/50 rounded-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Icons.DollarSign className="w-8 h-8 text-blue-400 group-hover:text-blue-300 transition-colors" />
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-white group-hover:text-blue-100 transition-colors">Add Forex</h3>
                      <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Add currency pairs</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
                    Add foreign exchange currency pairs for forex trading.
                  </p>
                </button>

                <button 
                  onClick={() => setActiveTab('commodities')}
                  className="group p-6 bg-gradient-to-br from-amber-600/20 to-yellow-600/20 hover:from-amber-600/30 hover:to-yellow-600/30 border border-amber-500/30 hover:border-amber-400/50 rounded-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Icons.Package className="w-8 h-8 text-amber-400 group-hover:text-amber-300 transition-colors" />
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-white group-hover:text-amber-100 transition-colors">Add Commodities</h3>
                      <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Add raw materials</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 group-hover:text-slate-200 transition-colors">
                    Add precious metals, energy, and agricultural commodities.
                  </p>
                </button>
              </div>

              {/* Market Statistics */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-black/25 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-slate-400">Total Stocks</span>
                  </div>
                  <div className="text-xl font-bold text-white">{systemStats?.totalStocks || 0}</div>
                </div>

                <div className="bg-black/25 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Icons.TrendingUp className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-slate-400">Active IPOs</span>
                  </div>
                  <div className="text-xl font-bold text-white">5</div>
                </div>

                <div className="bg-black/25 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Icons.DollarSign className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-slate-400">Forex Pairs</span>
                  </div>
                  <div className="text-xl font-bold text-white">12</div>
                </div>

                <div className="bg-black/25 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Icons.Package className="w-4 h-4 text-amber-400" />
                    <span className="text-sm text-slate-400">Commodities</span>
                  </div>
                  <div className="text-xl font-bold text-white">8</div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="mt-8 bg-black/25 rounded-xl p-6 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-4">Recent Marketplace Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                    <div className="w-8 h-8 bg-green-600/30 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-green-400" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-white">Apple Inc. (AAPL) added</div>
                      <div className="text-sm text-slate-400">2 hours ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                    <div className="w-8 h-8 bg-purple-600/30 rounded-lg flex items-center justify-center">
                      <Icons.TrendingUp className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-white">TechCorp IPO listed</div>
                      <div className="text-sm text-slate-400">5 hours ago</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                    <div className="w-8 h-8 bg-blue-600/30 rounded-lg flex items-center justify-center">
                      <Icons.DollarSign className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-white">EUR/USD pair updated</div>
                      <div className="text-sm text-slate-400">1 day ago</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All other tab contents */}
        {activeTab === 'companies' && <CompanyManagement />}
        {activeTab === 'stocks' && <StockManagement />}
        {activeTab === 'forex' && <ForexManagement />}
        {activeTab === 'ipo' && <IPOManagement />}
        {activeTab === 'commodities' && <CommoditiesManagement />}
        {activeTab === 'digital-assets' && <DigitalAssetsManagement />}
        {activeTab === 'deposits' && <DepositManagement />}
        {activeTab === 'investors' && <InvestorManagement />}
        {activeTab === 'investments' && <InvestmentManagement />}
        {activeTab === 'transactions' && <TransactionsManagement />}
        {activeTab === 'fundraising' && <FundraisingManagement />}
        {activeTab === 'leads' && <LeadsManagement />}
        {activeTab === 'kyc' && <KYCManagement />}
        {activeTab === 'compliance' && <ComplianceManagement />}
        {activeTab === 'analytics' && <SystemAnalytics />}
      </div>
    </Layout>
  );
}
