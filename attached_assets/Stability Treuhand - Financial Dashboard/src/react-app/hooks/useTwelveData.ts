import { useState, useCallback } from 'react';
import { useApiClient } from './useApiClient';

export interface TwelveDataQuote {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  datetime: string;
  timestamp: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  previous_close: string;
  change: string;
  percent_change: string;
  average_volume: string;
  is_market_open: boolean;
  fifty_two_week?: {
    low: string;
    high: string;
    low_change: string;
    high_change: string;
    low_change_percent: string;
    high_change_percent: string;
    range: string;
  };
  market_cap?: string;
}

export interface TwelveDataTimeSeries {
  meta: {
    symbol: string;
    interval: string;
    currency: string;
    exchange_timezone: string;
    exchange: string;
    mic_code: string;
    type: string;
  };
  values: Array<{
    datetime: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
  }>;
  status: string;
}

export interface MarketMover {
  symbol: string;
  name: string;
  exchange: string;
  price: string;
  change: string;
  percent_change: string;
  volume: string;
}

export interface EarningsData {
  symbol: string;
  name: string;
  currency: string;
  exchange: string;
  mic_code: string;
  country: string;
  type: string;
  date: string;
  time: string;
  eps_estimate: string;
  eps_actual: string;
  difference: string;
  surprise_prc: string;
}

export function useTwelveData() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiClient = useApiClient();

  const fetchQuote = useCallback(async (symbol: string): Promise<TwelveDataQuote | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get(`/api/market/twelve-data/quote/${symbol}`);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch quote');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch quote';
      setError(errorMessage);
      console.error('TwelveData quote fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const fetchTimeSeries = useCallback(async (
    symbol: string, 
    interval: string = '1day', 
    outputsize: number = 30
  ): Promise<TwelveDataTimeSeries | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get(
        `/api/market/twelve-data/time-series/${symbol}?interval=${interval}&outputsize=${outputsize}`
      );
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch time series');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch time series';
      setError(errorMessage);
      console.error('TwelveData time series fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const fetchCrypto = useCallback(async (symbol: string): Promise<TwelveDataQuote | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get(`/api/market/twelve-data/crypto/${symbol}`);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch crypto quote');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch crypto quote';
      setError(errorMessage);
      console.error('TwelveData crypto fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const searchSymbols = useCallback(async (query: string): Promise<Array<Record<string, unknown>>> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get(`/api/market/twelve-data/search?q=${encodeURIComponent(query)}`);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to search symbols');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search symbols';
      setError(errorMessage);
      console.error('TwelveData search error:', err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const fetchMarketMovers = useCallback(async (): Promise<MarketMover[] | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get('/api/market/twelve-data/movers');
      
      if (response.success && response.data) {
        return response.data.values || response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch market movers');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch market movers';
      setError(errorMessage);
      console.error('TwelveData market movers fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const fetchEarningsCalendar = useCallback(async (): Promise<EarningsData[] | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get('/api/market/twelve-data/earnings');
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch earnings calendar');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch earnings calendar';
      setError(errorMessage);
      console.error('TwelveData earnings fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const fetchEnhancedOverview = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get('/api/market/enhanced-overview');
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch enhanced market overview');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch enhanced market overview';
      setError(errorMessage);
      console.error('TwelveData enhanced overview fetch error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    isLoading,
    error,
    
    // Actions
    fetchQuote,
    fetchTimeSeries,
    fetchCrypto,
    searchSymbols,
    fetchMarketMovers,
    fetchEarningsCalendar,
    fetchEnhancedOverview,
    
    // Utilities
    clearError,
  };
}

export default useTwelveData;
