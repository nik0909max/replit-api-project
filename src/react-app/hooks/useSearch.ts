import { useState, useEffect } from 'react';
import { useApiClient } from './useApiClient';

export interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'stock' | 'crypto' | 'forex' | 'commodity' | 'company' | 'client' | 'page' | 'ipo';
  path?: string;
  data?: unknown;
  price?: number;
  change?: number;
  changePercent?: number;
  symbol?: string;
}

export interface SearchFilters {
  types?: string[];
  priceRange?: [number, number];
  changeRange?: [number, number];
  exchanges?: string[];
  sectors?: string[];
}

export function useSearch() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const apiClient = useApiClient();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading recent searches:', e);
      }
    }
  }, []);

  const saveRecentSearch = (query: string) => {
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const searchStocks = async (query: string): Promise<SearchResult[]> => {
    try {
      const response = await apiClient.get(`/api/stocks/search?q=${encodeURIComponent(query)}`);
      if (!response.success || !response.data) return [];
      type BasicStock = { id: string | number; stock_name: string; stock_symbol: string; current_price: number; daily_change_percent: number; daily_change: number };
      return response.data.map((stock: unknown) => {
        const s = stock as BasicStock;
        return ({
          id: s.id,
          title: s.stock_name,
          subtitle: `${s.stock_symbol} • $${s.current_price} (${s.daily_change_percent > 0 ? '+' : ''}${s.daily_change_percent}%)`,
          type: 'stock' as const,
          path: `/stocks/${s.stock_symbol}`,
          data: s,
          price: s.current_price,
          change: s.daily_change,
          changePercent: s.daily_change_percent,
          symbol: s.stock_symbol
        });
      });
    } catch (error) {
      console.error('Error searching stocks:', error);
      return [];
    }
  };

  const searchCompanies = async (query: string): Promise<SearchResult[]> => {
    try {
      const response = await apiClient.get(`/api/companies/search?q=${encodeURIComponent(query)}`);
      if (!response.success || !response.data) return [];
      type BasicCompany = { id: string | number; company_name: string; company_symbol: string; industry: string; headquarters: string };
      return response.data.map((company: unknown) => {
        const c = company as BasicCompany;
        return ({
          id: c.id,
          title: c.company_name,
          subtitle: `${c.company_symbol} • ${c.industry} • ${c.headquarters}`,
          type: 'company' as const,
          path: `/companies/${c.id}`,
          data: c,
          symbol: c.company_symbol
        });
      });
    } catch (error) {
      console.error('Error searching companies:', error);
      return [];
    }
  };

  const searchCrypto = async (query: string): Promise<SearchResult[]> => {
    // Mock crypto data - replace with actual API call
    const cryptoData = [
      { symbol: 'BTC', name: 'Bitcoin', price: 43256, change: 3.4 },
      { symbol: 'ETH', name: 'Ethereum', price: 2634, change: 2.8 },
      { symbol: 'ADA', name: 'Cardano', price: 0.45, change: -1.2 },
      { symbol: 'SOL', name: 'Solana', price: 98.7, change: 5.6 },
      { symbol: 'DOT', name: 'Polkadot', price: 6.8, change: -0.8 }
    ];

    return cryptoData
      .filter(crypto => 
        crypto.name.toLowerCase().includes(query.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(query.toLowerCase())
      )
      .map(crypto => ({
        id: crypto.symbol,
        title: crypto.name,
        subtitle: `${crypto.symbol} • $${crypto.price.toLocaleString()} (${crypto.change > 0 ? '+' : ''}${crypto.change}%)`,
        type: 'crypto' as const,
        path: `/crypto/${crypto.symbol}`,
        data: crypto,
        price: crypto.price,
        changePercent: crypto.change,
        symbol: crypto.symbol
      }));
  };

  const searchForex = async (query: string): Promise<SearchResult[]> => {
    // Mock forex data - replace with actual API call
    const forexData = [
      { pair: 'EUR/USD', name: 'Euro / US Dollar', rate: 1.0854, change: 0.12 },
      { pair: 'GBP/USD', name: 'British Pound / US Dollar', rate: 1.2697, change: -0.08 },
      { pair: 'USD/JPY', name: 'US Dollar / Japanese Yen', rate: 149.85, change: 0.34 },
      { pair: 'USD/CHF', name: 'US Dollar / Swiss Franc', rate: 0.8876, change: 0.21 },
      { pair: 'AUD/USD', name: 'Australian Dollar / US Dollar', rate: 0.6634, change: -0.15 }
    ];

    return forexData
      .filter(forex => 
        forex.name.toLowerCase().includes(query.toLowerCase()) ||
        forex.pair.toLowerCase().includes(query.toLowerCase())
      )
      .map(forex => ({
        id: forex.pair,
        title: forex.name,
        subtitle: `${forex.pair} • ${forex.rate} (${forex.change > 0 ? '+' : ''}${forex.change}%)`,
        type: 'forex' as const,
        path: `/forex/${forex.pair}`,
        data: forex,
        price: forex.rate,
        changePercent: forex.change,
        symbol: forex.pair
      }));
  };

  const searchPages = async (query: string): Promise<SearchResult[]> => {
    const pages = [
      { id: 'portfolio', title: 'Portfolio Management', path: '/portfolio', description: 'View and manage your investments' },
      { id: 'markets', title: 'Market Overview', path: '/markets', description: 'Global market data and analysis' },
      { id: 'trading', title: 'Trading Interface', path: '/trading', description: 'Execute trades and manage orders' },
      { id: 'research', title: 'Research & Analysis', path: '/research', description: 'Market research and insights' },
      { id: 'screener', title: 'Stock Screener', path: '/screener', description: 'Filter and find stocks' },
      { id: 'ipo-market', title: 'IPO Market', path: '/ipo-market', description: 'Initial public offerings' },
      { id: 'digital-assets', title: 'Digital Assets', path: '/digital-assets', description: 'Tokenized securities and assets' },
      { id: 'investor-portal', title: 'Investor Portal', path: '/investor-portal', description: 'Investor relations and documentation' }
    ];

    return pages
      .filter(page => 
        page.title.toLowerCase().includes(query.toLowerCase()) ||
        page.description.toLowerCase().includes(query.toLowerCase())
      )
      .map(page => ({
        id: page.id,
        title: page.title,
        subtitle: page.description,
        type: 'page' as const,
        path: page.path,
        data: page
      }));
  };

  const search = async (query: string, filters?: SearchFilters) => {
    if (!query.trim()) {
      setResults([]);
      return [];
    }

    setIsLoading(true);
    setError(null);

    try {
      // Save search to recent searches
      saveRecentSearch(query);

      // Perform parallel searches across different data types
      const [stockResults, companyResults, cryptoResults, forexResults, pageResults] = await Promise.all([
        searchStocks(query),
        searchCompanies(query),
        searchCrypto(query),
        searchForex(query),
        searchPages(query)
      ]);

      // Combine and filter results
      let allResults: SearchResult[] = [
        ...stockResults,
        ...companyResults,
        ...cryptoResults,
        ...forexResults,
        ...pageResults
      ];

      // Apply filters if provided
      if (filters?.types && filters.types.length > 0) {
        allResults = allResults.filter(result => filters.types!.includes(result.type));
      }

      if (filters?.priceRange) {
        allResults = allResults.filter(result => {
          if (!result.price) return true;
          return result.price >= filters.priceRange![0] && result.price <= filters.priceRange![1];
        });
      }

      if (filters?.changeRange) {
        allResults = allResults.filter(result => {
          if (!result.changePercent) return true;
          return result.changePercent >= filters.changeRange![0] && result.changePercent <= filters.changeRange![1];
        });
      }

      // Sort by relevance (exact matches first, then partial matches)
      allResults.sort((a, b) => {
        const aExact = a.title.toLowerCase() === query.toLowerCase() ? 1 : 0;
        const bExact = b.title.toLowerCase() === query.toLowerCase() ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        
        const aStarts = a.title.toLowerCase().startsWith(query.toLowerCase()) ? 1 : 0;
        const bStarts = b.title.toLowerCase().startsWith(query.toLowerCase()) ? 1 : 0;
        if (aStarts !== bStarts) return bStarts - aStarts;
        
        return a.title.localeCompare(b.title);
      });

      // Limit results to 20
      allResults = allResults.slice(0, 20);

      setResults(allResults);
      return allResults;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed';
      setError(errorMessage);
      setResults([]);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return {
    search,
    results,
    isLoading,
    error,
    clearResults,
    recentSearches,
    clearRecentSearches
  };
}
