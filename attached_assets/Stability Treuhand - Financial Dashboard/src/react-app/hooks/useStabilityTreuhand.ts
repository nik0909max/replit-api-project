import { useState } from 'react';
import { useApiClient } from './useApiClient';

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  volume: number;
  timestamp: string;
}

export interface PortfolioData {
  user_id: string;
  total_value: number;
  total_gain_loss: number;
  total_gain_loss_percent: number;
  positions: Array<{
    symbol: string;
    quantity: number;
    avg_cost: number;
    current_price: number;
    market_value: number;
    gain_loss: number;
    gain_loss_percent: number;
  }>;
}

export interface TradeOrder {
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  order_type: 'market' | 'limit';
  price?: number;
  client_order_id?: string;
}

export interface TradingAlgorithm {
  id: string;
  name: string;
  description: string;
  strategy_type: string;
  risk_level: 'low' | 'medium' | 'high';
  performance: {
    total_return: number;
    annualized_return: number;
    max_drawdown: number;
    sharpe_ratio: number;
  };
  is_active: boolean;
  min_investment: number;
}

export function useStabilityTreuhand() {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [algorithms, setAlgorithms] = useState<TradingAlgorithm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'failed'>('unknown');
  
  const apiClient = useApiClient();

  // Test API connection
  const testConnection = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/api/stability/test-connection');
      
      if (response.success && response.data?.status === 'connected') {
        setConnectionStatus('connected');
        setError(null);
        return true;
      } else {
        setConnectionStatus('failed');
        setError(response.error || 'Connection test failed');
        return false;
      }
    } catch (err) {
      setConnectionStatus('failed');
      setError(err instanceof Error ? err.message : 'Connection test failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch market data
  const fetchMarketData = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/api/stability/market-data');
      
      if (response.success && response.data) {
        setMarketData(Array.isArray(response.data) ? response.data : []);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch market data');
        // Fallback to mock data
        setMarketData([
          {
            symbol: 'AAPL',
            price: 175.23,
            change: 2.45,
            change_percent: 1.42,
            volume: 45678900,
            timestamp: new Date().toISOString()
          },
          {
            symbol: 'GOOGL',
            price: 2845.67,
            change: -15.32,
            change_percent: -0.54,
            volume: 1234567,
            timestamp: new Date().toISOString()
          },
          {
            symbol: 'MSFT',
            price: 378.91,
            change: 5.67,
            change_percent: 1.52,
            volume: 23456789,
            timestamp: new Date().toISOString()
          }
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data');
      // Fallback to mock data on error
      setMarketData([
        {
          symbol: 'AAPL',
          price: 175.23,
          change: 2.45,
          change_percent: 1.42,
          volume: 45678900,
          timestamp: new Date().toISOString()
        },
        {
          symbol: 'GOOGL',
          price: 2845.67,
          change: -15.32,
          change_percent: -0.54,
          volume: 1234567,
          timestamp: new Date().toISOString()
        },
        {
          symbol: 'MSFT',
          price: 378.91,
          change: 5.67,
          change_percent: 1.52,
          volume: 23456789,
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch portfolio data
  const fetchPortfolioData = async (userId: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.get(`/api/stability/portfolio/${userId}`);
      
      if (response.success && response.data) {
        setPortfolioData(response.data);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch portfolio data');
        // Fallback to mock data
        setPortfolioData({
          user_id: userId,
          total_value: 125000.50,
          total_gain_loss: 15750.25,
          total_gain_loss_percent: 14.4,
          positions: [
            {
              symbol: 'AAPL',
              quantity: 100,
              avg_cost: 150.00,
              current_price: 175.23,
              market_value: 17523.00,
              gain_loss: 2523.00,
              gain_loss_percent: 16.82
            },
            {
              symbol: 'GOOGL',
              quantity: 25,
              avg_cost: 2800.00,
              current_price: 2845.67,
              market_value: 71141.75,
              gain_loss: 1141.75,
              gain_loss_percent: 1.63
            }
          ]
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolio data');
      // Fallback to mock data on error
      setPortfolioData({
        user_id: userId,
        total_value: 125000.50,
        total_gain_loss: 15750.25,
        total_gain_loss_percent: 14.4,
        positions: [
          {
            symbol: 'AAPL',
            quantity: 100,
            avg_cost: 150.00,
            current_price: 175.23,
            market_value: 17523.00,
            gain_loss: 2523.00,
            gain_loss_percent: 16.82
          },
          {
            symbol: 'GOOGL',
            quantity: 25,
            avg_cost: 2800.00,
            current_price: 2845.67,
            market_value: 71141.75,
            gain_loss: 1141.75,
            gain_loss_percent: 1.63
          }
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Submit trade order
  const submitTradeOrder = async (orderData: TradeOrder) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/api/stability/trade-orders', orderData);

      if (response.success && response.data) {
        setError(null);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to submit trade order');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit trade order');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch trading algorithms
  const fetchAlgorithms = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/api/stability/algorithms');
      
      if (response.success && response.data) {
        setAlgorithms(Array.isArray(response.data) ? response.data : []);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch algorithms');
        // Fallback to mock data
        setAlgorithms([
          {
            id: 'momentum-1',
            name: 'Momentum Growth Strategy',
            description: 'Identifies stocks with strong upward momentum and growth potential',
            strategy_type: 'momentum',
            risk_level: 'medium',
            performance: {
              total_return: 18.5,
              annualized_return: 12.3,
              max_drawdown: -8.2,
              sharpe_ratio: 1.45
            },
            is_active: true,
            min_investment: 10000
          },
          {
            id: 'value-1',
            name: 'Deep Value Investing',
            description: 'Focuses on undervalued companies with strong fundamentals',
            strategy_type: 'value',
            risk_level: 'low',
            performance: {
              total_return: 14.2,
              annualized_return: 9.8,
              max_drawdown: -5.1,
              sharpe_ratio: 1.12
            },
            is_active: true,
            min_investment: 25000
          },
          {
            id: 'growth-1',
            name: 'High Growth Technology',
            description: 'Invests in high-growth technology companies',
            strategy_type: 'growth',
            risk_level: 'high',
            performance: {
              total_return: 28.7,
              annualized_return: 19.2,
              max_drawdown: -15.6,
              sharpe_ratio: 1.68
            },
            is_active: true,
            min_investment: 5000
          }
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch algorithms');
      // Fallback to mock data on error
      setAlgorithms([
        {
          id: 'momentum-1',
          name: 'Momentum Growth Strategy',
          description: 'Identifies stocks with strong upward momentum and growth potential',
          strategy_type: 'momentum',
          risk_level: 'medium',
          performance: {
            total_return: 18.5,
            annualized_return: 12.3,
            max_drawdown: -8.2,
            sharpe_ratio: 1.45
          },
          is_active: true,
          min_investment: 10000
        },
        {
          id: 'value-1',
          name: 'Deep Value Investing',
          description: 'Focuses on undervalued companies with strong fundamentals',
          strategy_type: 'value',
          risk_level: 'low',
          performance: {
            total_return: 14.2,
            annualized_return: 9.8,
            max_drawdown: -5.1,
            sharpe_ratio: 1.12
          },
          is_active: true,
          min_investment: 25000
        },
        {
          id: 'growth-1',
          name: 'High Growth Technology',
          description: 'Invests in high-growth technology companies',
          strategy_type: 'growth',
          risk_level: 'high',
          performance: {
            total_return: 28.7,
            annualized_return: 19.2,
            max_drawdown: -15.6,
            sharpe_ratio: 1.68
          },
          is_active: true,
          min_investment: 5000
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync user profile
  const syncProfile = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/api/stability/sync-profile');

      if (response.success && response.data) {
        setError(null);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to sync profile');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync profile');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    // Data
    marketData,
    portfolioData,
    algorithms,
    connectionStatus,
    
    // State
    isLoading,
    error,
    
    // Actions
    testConnection,
    fetchMarketData,
    fetchPortfolioData,
    submitTradeOrder,
    fetchAlgorithms,
    syncProfile,
    
    // Utilities
    clearError: () => setError(null),
  };
}
