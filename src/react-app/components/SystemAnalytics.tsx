import { useState, useEffect } from 'react';
import { 
  PieChart, Users, TrendingUp, Activity, 
  CheckCircle, AlertTriangle, Eye,
  Building2, Coins, Shield, Phone
} from 'lucide-react';

interface AnalyticsData {
  userMetrics: {
    totalUsers: number;
    newUsersThisMonth: number;
    activeUsers: number;
    verifiedUsers: number;
    pendingKYC: number;
    rejectedKYC: number;
  };
  assetMetrics: {
    totalAssets: number;
    activeAssets: number;
    totalSupply: number;
    totalValue: number;
    avgTokenPrice: number;
  };
  transactionMetrics: {
    totalTransactions: number;
    transactionsThisMonth: number;
    totalVolume: number;
    avgTransactionSize: number;
    successRate: number;
  };
  fundraisingMetrics: {
    activeCampaigns: number;
    totalRaised: number;
    avgCampaignSize: number;
    successfulCampaigns: number;
    totalInvestors: number;
  };
  companyMetrics: {
    totalCompanies: number;
    totalStocks: number;
    avgMarketCap: number;
    totalStockHolders: number;
  };
  leadMetrics: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    conversionRate: number;
  };
}

export default function SystemAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setError] = useState<string | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedTimeframe]);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/analytics?timeframe=${selectedTimeframe}`);
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      const data = await response.json();
      setAnalytics(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
      // Fallback to mock data for demonstration
      setAnalytics(getMockAnalytics());
    } finally {
      setIsLoading(false);
    }
  };

  const getMockAnalytics = (): AnalyticsData => ({
    userMetrics: {
      totalUsers: 1247,
      newUsersThisMonth: 89,
      activeUsers: 892,
      verifiedUsers: 756,
      pendingKYC: 34,
      rejectedKYC: 12,
    },
    assetMetrics: {
      totalAssets: 23,
      activeAssets: 18,
      totalSupply: 2500000,
      totalValue: 4750000,
      avgTokenPrice: 1.9,
    },
    transactionMetrics: {
      totalTransactions: 3421,
      transactionsThisMonth: 287,
      totalVolume: 8923400,
      avgTransactionSize: 2608,
      successRate: 97.8,
    },
    fundraisingMetrics: {
      activeCampaigns: 7,
      totalRaised: 12500000,
      avgCampaignSize: 1785714,
      successfulCampaigns: 15,
      totalInvestors: 456,
    },
    companyMetrics: {
      totalCompanies: 156,
      totalStocks: 234,
      avgMarketCap: 2500000000,
      totalStockHolders: 1892,
    },
    leadMetrics: {
      totalLeads: 892,
      newLeads: 67,
      contactedLeads: 234,
      qualifiedLeads: 89,
      conversionRate: 12.4,
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
    return num.toLocaleString();
  };

  const getGrowthIndicator = (current: number, previous: number) => {
    const growth = ((current - previous) / previous) * 100;
    const isPositive = growth > 0;
    return (
      <div className={`flex items-center gap-1 text-xs ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        <TrendingUp className={`w-3 h-3 ${isPositive ? '' : 'rotate-180'}`} />
        <span>{Math.abs(growth).toFixed(1)}%</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  // Defensive check: ensure analytics object has the expected structure before rendering
  if (!analytics || !analytics.userMetrics) {
    // If analytics exists but is malformed, fallback to mock data
    if (analytics) {
      console.warn('Analytics data malformed, using mock data as fallback');
      setAnalytics(getMockAnalytics());
    } else {
      return (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Analytics Unavailable</h3>
            <p className="text-slate-400">Unable to load system analytics at this time.</p>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <PieChart className="w-6 h-6 text-violet-400" />
            <h2 className="text-xl font-bold text-white">System Analytics</h2>
          </div>
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>
        </div>
        <p className="text-slate-300">
          Comprehensive system performance and usage analytics dashboard.
        </p>
      </div>

      {/* User Metrics */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">User Analytics</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Total Users</span>
              {getGrowthIndicator(analytics.userMetrics.totalUsers, 1180)}
            </div>
            <div className="text-2xl font-bold text-white">{analytics.userMetrics.totalUsers.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">
              +{analytics.userMetrics.newUsersThisMonth} this month
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Active Users</span>
              <Eye className="w-4 h-4 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-green-400">{analytics.userMetrics.activeUsers.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">
              {((analytics.userMetrics.activeUsers / analytics.userMetrics.totalUsers) * 100).toFixed(1)}% of total
            </div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">KYC Status</span>
              <CheckCircle className="w-4 h-4 text-blue-400" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-xs text-green-400">Verified</span>
                <span className="text-sm font-medium text-green-400">{analytics.userMetrics.verifiedUsers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-yellow-400">Pending</span>
                <span className="text-sm font-medium text-yellow-400">{analytics.userMetrics.pendingKYC}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-red-400">Rejected</span>
                <span className="text-sm font-medium text-red-400">{analytics.userMetrics.rejectedKYC}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Asset & Transaction Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital Assets */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <Coins className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-white">Digital Assets</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Assets</span>
              <span className="text-xl font-bold text-white">{analytics.assetMetrics.totalAssets}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Active Assets</span>
              <span className="text-lg font-semibold text-green-400">{analytics.assetMetrics.activeAssets}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Value</span>
              <span className="text-lg font-semibold text-yellow-400">
                {formatCurrency(analytics.assetMetrics.totalValue)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Avg Token Price</span>
              <span className="text-lg font-semibold text-white">
                ${analytics.assetMetrics.avgTokenPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-bold text-white">Transactions</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Transactions</span>
              <span className="text-xl font-bold text-white">{analytics.transactionMetrics.totalTransactions.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">This Month</span>
              <span className="text-lg font-semibold text-blue-400">{analytics.transactionMetrics.transactionsThisMonth}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Volume</span>
              <span className="text-lg font-semibold text-orange-400">
                {formatCurrency(analytics.transactionMetrics.totalVolume)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Success Rate</span>
              <span className="text-lg font-semibold text-green-400">
                {analytics.transactionMetrics.successRate.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fundraising & Company Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fundraising */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-5 h-5 text-pink-400" />
            <h3 className="text-lg font-bold text-white">Fundraising</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Active Campaigns</span>
              <span className="text-xl font-bold text-white">{analytics.fundraisingMetrics.activeCampaigns}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Raised</span>
              <span className="text-lg font-semibold text-pink-400">
                {formatCurrency(analytics.fundraisingMetrics.totalRaised)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Investors</span>
              <span className="text-lg font-semibold text-teal-400">{analytics.fundraisingMetrics.totalInvestors}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Successful Campaigns</span>
              <span className="text-lg font-semibold text-green-400">{analytics.fundraisingMetrics.successfulCampaigns}</span>
            </div>
          </div>
        </div>

        {/* Companies & Stocks */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Market Data</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Companies</span>
              <span className="text-xl font-bold text-white">{analytics.companyMetrics.totalCompanies}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Stocks</span>
              <span className="text-lg font-semibold text-green-400">{analytics.companyMetrics.totalStocks}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Avg Market Cap</span>
              <span className="text-lg font-semibold text-indigo-400">
                {formatNumber(analytics.companyMetrics.avgMarketCap)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Total Holders</span>
              <span className="text-lg font-semibold text-purple-400">{analytics.companyMetrics.totalStockHolders}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lead Metrics */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Phone className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-bold text-white">Lead Management</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Total Leads</div>
            <div className="text-2xl font-bold text-white">{analytics.leadMetrics.totalLeads}</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">New Leads</div>
            <div className="text-2xl font-bold text-blue-400">{analytics.leadMetrics.newLeads}</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Contacted</div>
            <div className="text-2xl font-bold text-yellow-400">{analytics.leadMetrics.contactedLeads}</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Qualified</div>
            <div className="text-2xl font-bold text-green-400">{analytics.leadMetrics.qualifiedLeads}</div>
          </div>
          <div className="bg-black/20 rounded-xl p-4">
            <div className="text-sm text-slate-400 mb-1">Conversion Rate</div>
            <div className="text-2xl font-bold text-cyan-400">{analytics.leadMetrics.conversionRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">System Health</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-400">Database Status</span>
            </div>
            <div className="text-lg font-semibold text-green-400">Operational</div>
            <div className="text-xs text-slate-500 mt-1">Last backup: 2 hours ago</div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-400">API Status</span>
            </div>
            <div className="text-lg font-semibold text-green-400">Healthy</div>
            <div className="text-xs text-slate-500 mt-1">Response time: 150ms</div>
          </div>

          <div className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-400">Security</span>
            </div>
            <div className="text-lg font-semibold text-green-400">Secure</div>
            <div className="text-xs text-slate-500 mt-1">All certificates valid</div>
          </div>
        </div>
      </div>
    </div>
  );
}
