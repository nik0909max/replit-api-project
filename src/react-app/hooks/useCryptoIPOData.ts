import { useState, useEffect, useCallback } from 'react';

export interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  last_updated: string;
  image: string;
}

export interface IPOShares {
  id: string;
  company_name: string;
  symbol: string;
  exchange: string;
  offering_price: number;
  current_price?: number;
  offering_date: string;
  status: 'upcoming' | 'priced' | 'withdrawn' | 'filed';
  shares_offered: number;
  price_range_low?: number;
  price_range_high?: number;
  market_cap?: number;
  industry: string;
  headquarters: string;
  founded_year?: number;
  employees?: number;
  description?: string;
  website?: string;
  logo_url?: string;
}

interface CryptoIPOResponse {
  cryptocurrencies: CryptoCurrency[];
  ipos: IPOShares[];
  timestamp: string;
  success: boolean;
}

export function useCryptoIPOData() {
  const [cryptocurrencies, setCryptocurrencies] = useState<CryptoCurrency[]>([]);
  const [ipos, setIpos] = useState<IPOShares[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/crypto-ipo-data', {
        credentials: 'include' // Include cookies for session management
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CryptoIPOResponse = await response.json();
      
      if (!data.success) {
        throw new Error('Failed to fetch market data');
      }

      setCryptocurrencies(data.cryptocurrencies);
      setIpos(data.ipos);
      setLastUpdated(data.timestamp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data');
      console.error('Error fetching crypto/IPO data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchCryptocurrencies = useCallback((query: string): CryptoCurrency[] => {
    if (!query.trim()) return cryptocurrencies;
    
    const searchTerm = query.toLowerCase();
    return cryptocurrencies.filter(crypto =>
      crypto.name.toLowerCase().includes(searchTerm) ||
      crypto.symbol.toLowerCase().includes(searchTerm)
    );
  }, [cryptocurrencies]);

  const searchIPOs = useCallback((query: string): IPOShares[] => {
    if (!query.trim()) return ipos;
    
    const searchTerm = query.toLowerCase();
    return ipos.filter(ipo =>
      ipo.company_name.toLowerCase().includes(searchTerm) ||
      ipo.symbol.toLowerCase().includes(searchTerm) ||
      ipo.industry.toLowerCase().includes(searchTerm)
    );
  }, [ipos]);

  const getCryptoBySymbol = useCallback((symbol: string): CryptoCurrency | undefined => {
    return cryptocurrencies.find(crypto => crypto.symbol.toLowerCase() === symbol.toLowerCase());
  }, [cryptocurrencies]);

  const getIPOBySymbol = useCallback((symbol: string): IPOShares | undefined => {
    return ipos.find(ipo => ipo.symbol.toLowerCase() === symbol.toLowerCase());
  }, [ipos]);

  const filterIPOsByStatus = useCallback((status: IPOShares['status']): IPOShares[] => {
    return ipos.filter(ipo => ipo.status === status);
  }, [ipos]);

  const getTopGainers = useCallback((count: number = 10): CryptoCurrency[] => {
    return [...cryptocurrencies]
      .sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0))
      .slice(0, count);
  }, [cryptocurrencies]);

  const getTopLosers = useCallback((count: number = 10): CryptoCurrency[] => {
    return [...cryptocurrencies]
      .sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0))
      .slice(0, count);
  }, [cryptocurrencies]);

  useEffect(() => {
    fetchData();
    
    // Auto-refresh svakih 5 minuta
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return {
    // Podaci
    cryptocurrencies,
    ipos,
    
    // Stanje
    isLoading,
    error,
    lastUpdated,
    
    // Akcije
    refetch: fetchData,
    
    // Search i filter funkcije
    searchCryptocurrencies,
    searchIPOs,
    getCryptoBySymbol,
    getIPOBySymbol,
    filterIPOsByStatus,
    getTopGainers,
    getTopLosers,
    
    // Statistike
    totalCryptocurrencies: cryptocurrencies.length,
    totalIPOs: ipos.length,
    upcomingIPOs: ipos.filter(ipo => ipo.status === 'upcoming').length,
    pricedIPOs: ipos.filter(ipo => ipo.status === 'priced').length
  };
}
