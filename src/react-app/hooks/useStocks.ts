import { useState, useEffect } from 'react';

export interface Stock {
  id: number;
  company_id: number;
  stock_symbol: string;
  stock_name: string;
  current_price: number;
  previous_close?: number;
  daily_change?: number;
  daily_change_percent?: number;
  volume?: number;
  market_cap?: number;
  pe_ratio?: number;
  dividend_yield?: number;
  fifty_two_week_high?: number;
  fifty_two_week_low?: number;
  sector?: string;
  exchange?: string;
  currency: string;
  is_outdated: boolean;
  is_hidden_from_clients: boolean;
  last_price_update?: string;
  company_name?: string;
  created_at: string;
  updated_at: string;
}

export interface StockHolder {
  id: number;
  holder_name: string;
  holder_type: string;
  stock_id: number;
  shares_owned: number;
  ownership_percentage?: number;
  holder_status: 'active' | 'contacted' | 'ignore' | 'include' | 'exclude' | 'forbidden' | 'invalid' | 'in_progress';
  contact_status: 'not_contacted' | 'contacted' | 'responded' | 'no_response';
  contact_email?: string;
  contact_phone?: string;
  last_contact_date?: string;
  notes?: string;
  is_restricted: boolean;
  acquisition_date?: string;
  cost_basis?: number;
  stock_symbol?: string;
  stock_name?: string;
  created_at: string;
  updated_at: string;
}

export function useStocks() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStocks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/stocks', {
        credentials: 'include' // Include cookies for session management
      });
      if (!response.ok) {
        throw new Error('Failed to fetch stocks');
      }
      const data = await response.json();
      setStocks(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stocks');
    } finally {
      setIsLoading(false);
    }
  };

  const createStock = async (stockData: Partial<Stock>) => {
    try {
      const response = await fetch('/api/stocks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(stockData),
      });

      if (!response.ok) {
        throw new Error('Failed to create stock');
      }

      await fetchStocks();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create stock');
      return false;
    }
  };

  const updateStock = async (stockId: number, updateData: Partial<Stock>) => {
    try {
      const response = await fetch(`/api/stocks/${stockId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update stock');
      }

      await fetchStocks();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update stock');
      return false;
    }
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  return {
    stocks,
    isLoading,
    error,
    createStock,
    updateStock,
    refetch: fetchStocks
  };
}

export function useStockHolders(stockId?: number) {
  const [holders, setHolders] = useState<StockHolder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHolders = async () => {
    if (!stockId) {
      setHolders([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`/api/stock-holders/${stockId}`, {
        credentials: 'include' // Include cookies for session management
      });
      if (!response.ok) {
        throw new Error('Failed to fetch stock holders');
      }
      const data = await response.json();
      setHolders(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stock holders');
    } finally {
      setIsLoading(false);
    }
  };

  const createHolder = async (holderData: Partial<StockHolder>) => {
    try {
      const response = await fetch('/api/stock-holders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(holderData),
      });

      if (!response.ok) {
        throw new Error('Failed to create stock holder');
      }

      await fetchHolders();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create stock holder');
      return false;
    }
  };

  const updateHolder = async (holderId: number, updateData: Partial<StockHolder>) => {
    try {
      const response = await fetch(`/api/stock-holders/${holderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update stock holder');
      }

      await fetchHolders();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update stock holder');
      return false;
    }
  };

  useEffect(() => {
    fetchHolders();
  }, [stockId]);

  return {
    holders,
    isLoading,
    error,
    createHolder,
    updateHolder,
    refetch: fetchHolders
  };
}
