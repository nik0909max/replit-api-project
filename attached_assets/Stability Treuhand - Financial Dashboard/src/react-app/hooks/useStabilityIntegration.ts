import { useState, useEffect, useCallback } from 'react';
import { useApiClient } from './useApiClient';
import { useAuthToken } from './useAuth';

export interface StabilityHealth {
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

export interface SyncStatus {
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

export interface StabilityPortfolio {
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

export interface TradeOrder {
  user_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  order_type: 'market' | 'limit' | 'stop_loss';
  price?: number;
  time_in_force?: 'day' | 'gtc' | 'ioc';
}

export interface MarketDataRequest {
  symbols: string[];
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

export const useStabilityIntegration = () => {
  const { get, post } = useApiClient();
  const { user } = useAuthToken();
  
  const [health, setHealth] = useState<StabilityHealth | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [portfolio, setPortfolio] = useState<StabilityPortfolio | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Test connection to Stability Treuhand
  const testConnection = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await get<{ success: boolean; message: string; stability_status: unknown }>('/api/stability/test-connection');
      
      if (response.success) {
        return {
          success: true,
          data: response.data,
        };
      } else {
        throw new Error(response.error || 'Connection test failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Connection test failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [get]);

  // Get integration health status
  const getHealth = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await get<StabilityHealth>('/api/stability/health');
      
      if (response.success && response.data) {
        setHealth(response.data);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to get health status');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get health status';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [get]);

  // Sync user profile with Stability Treuhand
  const getSyncStatus = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) {
      setError('User ID required for sync status');
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await get<SyncStatus>(`/api/stability/sync-status/${targetUserId}`);
      
      if (response.success && response.data) {
        setSyncStatus(response.data);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to get sync status');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get sync status';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [get, user]);

  const syncUser = useCallback(async (userData?: {
    user_id?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    country?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      
      const syncData = userData || {
        user_id: user?.id,
        email: user?.email,
        first_name: user?.profile?.first_name || '',
        last_name: user?.profile?.last_name || '',
      };

      if (!syncData.user_id || !syncData.email) {
        throw new Error('User ID and email are required for sync');
      }

      const response = await post('/api/stability/sync-user', syncData);
      
      if (response.success) {
        // Refresh sync status after successful sync
        if (getSyncStatus) {
          await getSyncStatus();
        }
        return {
          success: true,
          data: response.data,
        };
      } else {
        throw new Error(response.error || 'User sync failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'User sync failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [post, user, getSyncStatus]);


  // Get portfolio data from both platforms
  const getPortfolio = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) {
      setError('User ID required for portfolio data');
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await get<StabilityPortfolio>(`/api/stability/portfolio/${targetUserId}`);
      
      if (response.success && response.data) {
        setPortfolio(response.data);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to get portfolio data');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get portfolio data';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [get, user]);

  // Sync portfolio data to Stability Treuhand
  const syncPortfolio = useCallback(async (portfolioData: {
    user_id: string;
    portfolio_data: {
      total_value: number;
      cash_balance: number;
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
    };
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await post('/api/stability/sync-portfolio', portfolioData);
      
      if (response.success) {
        return {
          success: true,
          data: response.data,
        };
      } else {
        throw new Error(response.error || 'Portfolio sync failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Portfolio sync failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [post]);

  // Submit trade order to Stability Treuhand
  const submitTradeOrder = useCallback(async (orderData: TradeOrder) => {
    try {
      setLoading(true);
      setError(null);
      const response = await post('/api/stability/submit-trade', orderData);
      
      if (response.success) {
        return {
          success: true,
          data: response.data,
        };
      } else {
        throw new Error(response.error || 'Trade order failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Trade order failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [post]);

  // Get market data from Stability Treuhand
  const getMarketData = useCallback(async (request: MarketDataRequest) => {
    try {
      setLoading(true);
      setError(null);
      const response = await post('/api/stability/market-data', request);
      
      if (response.success) {
        return {
          success: true,
          data: response.data,
        };
      } else {
        throw new Error(response.error || 'Failed to get market data');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get market data';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  }, [post]);

  // Get wealth management recommendations
  const getRecommendations = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) {
      setError('User ID required for recommendations');
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await get<RecommendationsResponse>(`/api/stability/recommendations/${targetUserId}`);
      
      if (response.success && response.data) {
        setRecommendations(response.data);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to get recommendations');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get recommendations';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [get, user]);

  // Load initial data on mount
  useEffect(() => {
    getHealth();
    if (user?.id) {
      getSyncStatus();
      getPortfolio();
    }
  }, [user, getHealth, getSyncStatus, getPortfolio]);

  return {
    // State
    health,
    syncStatus,
    portfolio,
    recommendations,
    loading,
    error,

    // Actions
    testConnection,
    getHealth,
    syncUser,
    getSyncStatus,
    getPortfolio,
    syncPortfolio,
    submitTradeOrder,
    getMarketData,
    getRecommendations,

    // Utilities
    clearError: () => setError(null),
    isConnected: health?.stability_health?.status === 'ok',
    isSynced: syncStatus?.is_synced || false,
    combinedPortfolioValue: portfolio?.combined_value || 0,
  };
};

export default useStabilityIntegration;