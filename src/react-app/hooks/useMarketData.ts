import { useState, useEffect, useCallback } from 'react';
import { useApiClient } from './useApiClient';
import { useTwelveData } from './useTwelveData';

export interface MarketIndex {
  stock: string;
  name: string;
  price: number;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
  link?: string;
}

export interface CryptoAsset {
  stock: string;
  name: string;
  price: number;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
}

export interface CurrencyPair {
  stock: string;
  name: string;
  price: number;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
}

export interface Commodity {
  stock: string;
  name: string;
  price: number;
  currency: string;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
}

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  currency: string;
  price_movement: {
    percentage: number;
    value: number;
    movement: 'Up' | 'Down';
  };
  market_cap?: string;
  volume?: number;
  day_range?: string;
  year_range?: string;
  pe_ratio?: string;
  dividend_yield?: string;
}

export interface MarketNews {
  title: string;
  snippet: string;
  source: string;
  date: string;
  link: string;
  thumbnail?: string;
}

export interface MarketOverview {
  us_markets: MarketIndex[];
  european_markets: MarketIndex[];
  asian_markets: MarketIndex[];
  crypto: CryptoAsset[];
  currencies: CurrencyPair[];
  commodities: Commodity[];
  news: MarketNews[];
}

export function useMarketData() {
  const [marketOverview, setMarketOverview] = useState<MarketOverview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [useEnhancedData, setUseEnhancedData] = useState(false);
  
  // Circuit breaker state to prevent repeated failed requests
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const [isCircuitOpen, setIsCircuitOpen] = useState(false);
  const [nextRetryTime, setNextRetryTime] = useState<Date | null>(null);
  const [lastErrorLogged, setLastErrorLogged] = useState<Date | null>(null);
  
  const apiClient = useApiClient();
  const twelveData = useTwelveData();

  // Circuit breaker configuration
  const MAX_CONSECUTIVE_FAILURES = 3;
  const CIRCUIT_RESET_TIMEOUT = 60000; // 1 minute
  const ERROR_LOG_THROTTLE = 10000; // 10 seconds between error logs

  const logErrorThrottled = useCallback((error: unknown) => {
    const now = new Date();
    if (!lastErrorLogged || now.getTime() - lastErrorLogged.getTime() > ERROR_LOG_THROTTLE) {
      console.error('Market data fetch error:', error);
      setLastErrorLogged(now);
    }
  }, [lastErrorLogged]);

  const handleSuccess = useCallback(() => {
    setConsecutiveFailures(0);
    setIsCircuitOpen(false);
    setNextRetryTime(null);
    setError(null);
  }, []);

  const handleFailure = useCallback((err: unknown) => {
    const newFailureCount = consecutiveFailures + 1;
    setConsecutiveFailures(newFailureCount);
    
    if (newFailureCount >= MAX_CONSECUTIVE_FAILURES) {
      setIsCircuitOpen(true);
      const retryDelay = Math.min(CIRCUIT_RESET_TIMEOUT * Math.pow(2, newFailureCount - MAX_CONSECUTIVE_FAILURES), 300000); // Max 5 minutes
      setNextRetryTime(new Date(Date.now() + retryDelay));
    }
    
    const errorMessage = err instanceof Error ? err.message : 'Failed to fetch market data';
    setError(errorMessage);
    logErrorThrottled(err);
  }, [consecutiveFailures, logErrorThrottled]);

  const unwrap = <T,>(payload: unknown): T | null => {
    if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
      const inner = (payload as Record<string, unknown>).data as T;
      return inner as T;
    }
    return payload as T;
  };

  const fetchMarketOverview = useCallback(async () => {
    // Check circuit breaker
    if (isCircuitOpen && nextRetryTime && new Date() < nextRetryTime) {
      return; // Skip request if circuit is open and retry time not reached
    }

    try {
      setIsLoading(true);
      
      let response;
      if (useEnhancedData) {
        // Try TwelveData first for enhanced data
        response = await apiClient.get('/api/market/enhanced-overview');
      } else {
        // Fallback to SerpAPI
        response = await apiClient.get('/api/market/overview');
      }
      
      if (response.success && response.data) {
        const payload = unwrap<MarketOverview>(response.data);
        if (!payload) throw new Error('Invalid market data payload');
        setMarketOverview(payload);
        setLastUpdate(new Date());
        handleSuccess();
      } else {
        throw new Error(response.error || 'Failed to fetch market overview');
      }
    } catch (err) {
      // If enhanced data fails, try fallback (but only if circuit isn't open)
      if (useEnhancedData && !isCircuitOpen) {
        try {
          const fallbackResponse = await apiClient.get('/api/market/overview');
          if (fallbackResponse.success && fallbackResponse.data) {
            const payload = unwrap<MarketOverview>(fallbackResponse.data);
            if (!payload) throw new Error('Invalid market data payload');
            setMarketOverview(payload);
            setLastUpdate(new Date());
            handleSuccess();
            return;
          }
        } catch (fallbackErr) {
          // Log fallback error only if throttled logging allows
          logErrorThrottled(fallbackErr);
        }
      }
      
      handleFailure(err);
    } finally {
      setIsLoading(false);
    }
  }, [apiClient, useEnhancedData, isCircuitOpen, nextRetryTime, handleSuccess, handleFailure]);

  const fetchStockQuote = useCallback(async (symbol: string): Promise<StockQuote | null> => {
    try {
      const response = await apiClient.get(`/api/market/stock/${symbol}`);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch stock quote');
      }
    } catch (err) {
      console.error('Stock quote fetch error:', err);
      return null;
    }
  }, [apiClient]);

  const fetchCryptoData = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/market/crypto');
      
      if (response.success && response.data) {
        return unwrap(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch crypto data');
      }
    } catch (err) {
      console.error('Crypto data fetch error:', err);
      return null;
    }
  }, [apiClient]);

  const fetchForexData = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/market/forex');
      
      if (response.success && response.data) {
        return unwrap(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch forex data');
      }
    } catch (err) {
      console.error('Forex data fetch error:', err);
      return null;
    }
  }, [apiClient]);

  const fetchCommoditiesData = useCallback(async () => {
    try {
      const response = await apiClient.get('/api/market/commodities');
      
      if (response.success && response.data) {
        return unwrap(response.data);
      } else {
        throw new Error(response.error || 'Failed to fetch commodities data');
      }
    } catch (err) {
      console.error('Commodities data fetch error:', err);
      return null;
    }
  }, [apiClient]);

  const searchStocks = useCallback(async (query: string): Promise<StockQuote[]> => {
    try {
      const response = await apiClient.get(`/api/market/search?q=${encodeURIComponent(query)}`);
      
      if (response.success && response.data) {
        return unwrap<StockQuote[]>(response.data) || [];
      } else {
        throw new Error(response.error || 'Failed to search stocks');
      }
    } catch (err) {
      console.error('Stock search error:', err);
      return [];
    }
  }, [apiClient]);

  // Auto-refresh market data with exponential backoff on failures
  useEffect(() => {
    fetchMarketOverview();
    
    const scheduleNextRefresh = () => {
      let refreshInterval = 30000; // 30 seconds default
      
      // Use exponential backoff if there are consecutive failures
      if (consecutiveFailures > 0) {
        refreshInterval = Math.min(
          30000 * Math.pow(2, consecutiveFailures),
          300000 // Max 5 minutes
        );
      }
      
      // If circuit is open, wait until retry time
      if (isCircuitOpen && nextRetryTime) {
        const timeUntilRetry = nextRetryTime.getTime() - Date.now();
        if (timeUntilRetry > 0) {
          refreshInterval = timeUntilRetry;
        }
      }
      
      return setTimeout(() => {
        fetchMarketOverview();
        scheduleNextRefresh();
      }, refreshInterval);
    };
    
    const timeoutId = scheduleNextRefresh();
    
    return () => clearTimeout(timeoutId);
  }, [fetchMarketOverview, consecutiveFailures, isCircuitOpen, nextRetryTime]);

  return {
    // Data
    marketOverview,
    lastUpdate,
    
    // State
    isLoading,
    error,
    useEnhancedData,
    consecutiveFailures,
    isCircuitOpen,
    nextRetryTime,
    
    // Actions
    fetchMarketOverview,
    fetchStockQuote,
    fetchCryptoData,
    fetchForexData,
    fetchCommoditiesData,
    searchStocks,
    setUseEnhancedData,
    
    // TwelveData integration
    twelveData,
    
    // Utilities
    clearError: () => {
      setError(null);
      setConsecutiveFailures(0);
      setIsCircuitOpen(false);
      setNextRetryTime(null);
    },
    resetCircuitBreaker: () => {
      setConsecutiveFailures(0);
      setIsCircuitOpen(false);
      setNextRetryTime(null);
      setError(null);
    },
  };
}
