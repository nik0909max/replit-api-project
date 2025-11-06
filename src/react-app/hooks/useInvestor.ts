import { useState, useEffect } from 'react';

export interface InvestorProfile {
  id: number;
  user_id: string;
  investor_type: 'retail' | 'accredited' | 'institutional' | 'qualified';
  accredited_status: boolean;
  investment_limit?: number;
  risk_tolerance: 'conservative' | 'medium' | 'aggressive';
  investment_preferences: string;
  aml_status: string;
  tax_jurisdiction: string;
  portfolio_value: number;
  created_at: string;
  updated_at: string;
}

export interface Holding {
  id: number;
  investor_id: number;
  asset_id: number;
  quantity: number;
  purchase_price: number;
  purchase_date: string;
  status: string;
  asset_name: string;
  asset_symbol: string;
  current_price: number;
}

export function useInvestor() {
  const [profile, setProfile] = useState<InvestorProfile | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/investor-profile', {
        credentials: 'include' // Include cookies for session management
      });
      if (!response.ok) {
        throw new Error('Failed to fetch investor profile');
      }
      const data = await response.json();
      setProfile(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch investor profile');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHoldings = async () => {
    try {
      const response = await fetch('/api/holdings', {
        credentials: 'include' // Include cookies for session management
      });
      if (!response.ok) {
        throw new Error('Failed to fetch holdings');
      }
      const data = await response.json();
      setHoldings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch holdings');
    }
  };

  const createOrUpdateProfile = async (profileData: Partial<InvestorProfile>) => {
    try {
      const response = await fetch('/api/investor-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        throw new Error('Failed to update investor profile');
      }

      await fetchProfile();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update investor profile');
      return false;
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchHoldings();
  }, []);

  const totalPortfolioValue = holdings.reduce((total, holding) => {
    return total + (holding.quantity * holding.current_price);
  }, 0);

  const totalGainLoss = holdings.reduce((total, holding) => {
    const currentValue = holding.quantity * holding.current_price;
    const purchaseValue = holding.quantity * holding.purchase_price;
    return total + (currentValue - purchaseValue);
  }, 0);

  return {
    profile,
    holdings,
    isLoading,
    error,
    totalPortfolioValue,
    totalGainLoss,
    createOrUpdateProfile,
    refetch: () => {
      fetchProfile();
      fetchHoldings();
    }
  };
}
