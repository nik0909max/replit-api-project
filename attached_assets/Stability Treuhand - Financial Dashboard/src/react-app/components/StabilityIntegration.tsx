import React, { useState, useEffect } from 'react';
import { useApiClient } from '../hooks/useApiClient';
import { useAuthToken } from '../hooks/useAuth';
import { 
  ExternalLink, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  DollarSign, 
  BarChart3,
  Users,
  Settings,
  RotateCcw,
  Globe,
  Shield
} from 'lucide-react';

interface StabilityHealth {
  integration_status: string;
  stability_health: {
    status: string;
    message?: string;
  };
  sync_statistics: {
    total_syncs: number;
  };
  last_check: string;
}

interface SyncStatus {
  user_id: string;
  last_sync: {
    status: string;
    timestamp: string;
  } | null;
  is_synced: boolean;
}

interface LocalPosition {
  [key: string]: unknown;
}

interface LocalBalance {
  portfolio_value?: number;
  cash_balance?: number;
  [key: string]: unknown;
}

interface Recommendation {
  title: string;
  description?: string;
  risk_level?: string;
  expected_return?: number;
  [key: string]: unknown;
}

interface RecommendationsResponse {
  recommendations?: Recommendation[];
}

interface PortfolioData {
  stability_portfolio: {
    total_value: number;
    investments: Array<{
      symbol: string;
      name: string;
      quantity: number;
      current_price: number;
      market_value: number;
      asset_type: string;
    }>;
    performance: {
      total_return: number;
      day_change: number;
      ytd_return: number;
    };
  } | null;
  local_portfolio: {
    positions: LocalPosition[];
    balance: LocalBalance | null;
  };
  combined_value: number;
}

const StabilityIntegration: React.FC = () => {
  const { get, post } = useApiClient();
  const { user } = useAuthToken();
  
  const [health, setHealth] = useState<StabilityHealth | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [connectionTesting, setConnectionTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const loadHealthStatus = React.useCallback(async () => {
    try {
      const response = await get<StabilityHealth>('/api/stability/health');
      if (response.success && response.data) {
        setHealth(response.data);
      }
    } catch (error) {
      console.error('Failed to load health status:', error);
    }
  }, [get]);

  const loadSyncStatus = React.useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await get<SyncStatus>(`/api/stability/sync-status/${user.id}`);
      if (response.success && response.data) {
        setSyncStatus(response.data);
      }
    } catch (error) {
      console.error('Failed to load sync status:', error);
    }
  }, [get, user?.id]);

  const loadPortfolioData = React.useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await get<PortfolioData>(`/api/stability/portfolio/${user.id}`);
      if (response.success && response.data) {
        setPortfolioData(response.data);
      }
    } catch (error) {
      console.error('Failed to load portfolio data:', error);
    }
  }, [get, user?.id]);

  const loadRecommendations = React.useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await get<RecommendationsResponse>(`/api/stability/recommendations/${user.id}`);
      if (response.success && response.data) {
        setRecommendations(response.data);
      }
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    }
  }, [get, user?.id]);

  // Load initial data after functions are declared
  useEffect(() => {
    loadHealthStatus();
    if (user?.id) {
      loadSyncStatus();
      loadPortfolioData();
    }
  }, [user, loadHealthStatus, loadSyncStatus, loadPortfolioData]);

  const testConnection = async () => {
    setConnectionTesting(true);
    try {
      const response = await get('/api/stability/test-connection');
      if (response.success) {
        await loadHealthStatus(); // Refresh health status
      }
    } catch (error) {
      console.error('Connection test failed:', error);
    } finally {
      setConnectionTesting(false);
    }
  };

  const syncUser = async () => {
    if (!user) return;
    
    setSyncing(true);
    try {
      const response = await post('/api/stability/sync-user', {
        user_id: user.id,
        email: user.email,
        first_name: user.profile?.first_name || '',
        last_name: user.profile?.last_name || '',
      });
      
      if (response.success) {
        await loadSyncStatus(); // Refresh sync status
        await loadPortfolioData(); // Refresh portfolio data
      }
    } catch (error) {
      console.error('User sync failed:', error);
    } finally {
      setSyncing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <Globe className="h-10 w-10 text-blue-400" />
            Stability Treuhand Integration
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Connect your wealth management platform with our trading system for unified portfolio management
          </p>
        </div>

        {/* Connection Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-400" />
                Connection Status
              </h3>
              <button
                onClick={testConnection}
                disabled={connectionTesting}
                className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${connectionTesting ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            {health ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {health.stability_health.status === 'ok' ? (
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  )}
                  <span className="text-gray-300">
                    {health.stability_health.status === 'ok' ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                <p className="text-sm text-gray-400">
                  Last check: {new Date(health.last_check).toLocaleString()}
                </p>
              </div>
            ) : (
              <div className="animate-pulse">
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-purple-400" />
                Sync Status
              </h3>
              <button
                onClick={syncUser}
                disabled={syncing || !user}
                className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            {syncStatus ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {syncStatus.is_synced ? (
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-400" />
                  )}
                  <span className="text-gray-300">
                    {syncStatus.is_synced ? 'Synced' : 'Not Synced'}
                  </span>
                </div>
                {syncStatus.last_sync && (
                  <p className="text-sm text-gray-400">
                    Last sync: {new Date(syncStatus.last_sync.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            ) : (
              <div className="animate-pulse">
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-400" />
              Integration Stats
            </h3>
            
            {health ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Syncs:</span>
                  <span className="text-white font-medium">{health.sync_statistics.total_syncs}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Status:</span>
                  <span className="text-green-400 font-medium capitalize">{health.integration_status}</span>
                </div>
              </div>
            ) : (
              <div className="animate-pulse">
                <div className="h-4 bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            )}
          </div>
        </div>

        {/* Portfolio Overview */}
        {portfolioData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-blue-400" />
                Stability Treuhand Portfolio
              </h3>
              
              {portfolioData.stability_portfolio ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-white">
                      {formatCurrency(portfolioData.stability_portfolio.total_value)}
                    </p>
                    <p className="text-gray-400">Total Portfolio Value</p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-sm text-gray-400">Total Return</p>
                      <p className={`font-semibold ${portfolioData.stability_portfolio.performance.total_return >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {formatPercentage(portfolioData.stability_portfolio.performance.total_return)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Day Change</p>
                      <p className={`font-semibold ${portfolioData.stability_portfolio.performance.day_change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {formatPercentage(portfolioData.stability_portfolio.performance.day_change)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">YTD Return</p>
                      <p className={`font-semibold ${portfolioData.stability_portfolio.performance.ytd_return >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {formatPercentage(portfolioData.stability_portfolio.performance.ytd_return)}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-medium text-white mb-3">Top Holdings</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {portfolioData.stability_portfolio.investments.slice(0, 5).map((investment, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                          <div>
                            <p className="text-white font-medium">{investment.symbol}</p>
                            <p className="text-gray-400 text-sm">{investment.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white">{formatCurrency(investment.market_value)}</p>
                            <p className="text-gray-400 text-sm">{investment.quantity} shares</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No Stability portfolio data available</p>
                  <button
                    onClick={syncUser}
                    className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    Sync Now
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-purple-400" />
                Local Trading Portfolio
              </h3>
              
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-white">
                    {formatCurrency(portfolioData.local_portfolio.balance?.portfolio_value || 0)}
                  </p>
                  <p className="text-gray-400">Trading Portfolio Value</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-400">Cash Balance</p>
                    <p className="text-white font-semibold">
                      {formatCurrency(portfolioData.local_portfolio.balance?.cash_balance || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Open Positions</p>
                    <p className="text-white font-semibold">
                      {portfolioData.local_portfolio.positions.length}
                    </p>
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg">
                  <p className="text-2xl font-bold text-white">
                    {formatCurrency(portfolioData.combined_value)}
                  </p>
                  <p className="text-gray-300">Combined Portfolio Value</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10 mb-8">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Settings className="h-6 w-6 text-gray-400" />
            Quick Actions
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={syncUser}
              disabled={syncing}
              className="p-4 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg text-center transition-colors disabled:opacity-50"
            >
              <RotateCcw className="h-6 w-6 text-blue-400 mx-auto mb-2" />
              <p className="text-white font-medium">Sync Profile</p>
              <p className="text-gray-400 text-sm">Update Stability data</p>
            </button>
            
            <button
              onClick={loadPortfolioData}
              className="p-4 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 rounded-lg text-center transition-colors"
            >
              <TrendingUp className="h-6 w-6 text-purple-400 mx-auto mb-2" />
              <p className="text-white font-medium">Refresh Portfolio</p>
              <p className="text-gray-400 text-sm">Update portfolio data</p>
            </button>
            
            <button
              onClick={loadRecommendations}
              className="p-4 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-center transition-colors"
            >
              <BarChart3 className="h-6 w-6 text-green-400 mx-auto mb-2" />
              <p className="text-white font-medium">Get Recommendations</p>
              <p className="text-gray-400 text-sm">Wealth management tips</p>
            </button>
            
            <a
              href="https://cncnqwtvqvh5c.mocha.app"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 rounded-lg text-center transition-colors block"
            >
              <ExternalLink className="h-6 w-6 text-orange-400 mx-auto mb-2" />
              <p className="text-white font-medium">Visit Stability Site</p>
              <p className="text-gray-400 text-sm">Open wealth platform</p>
            </a>
          </div>
        </div>

        {/* Recommendations */}
        {recommendations && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/10">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-green-400" />
              Wealth Management Recommendations
            </h3>
            
            <div className="space-y-4">
              {recommendations.recommendations?.map((rec: Recommendation, index: number) => (
                <div key={index} className="p-4 bg-white/5 rounded-lg">
                  <h4 className="text-white font-medium mb-2">{rec.title}</h4>
                  <p className="text-gray-300 mb-2">{String(rec.description || '')}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400">Risk Level: {String(rec.risk_level || 'N/A')}</span>
                    <span className="text-gray-400">Expected Return: {typeof rec.expected_return === 'number' ? rec.expected_return : 'N/A'}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StabilityIntegration;