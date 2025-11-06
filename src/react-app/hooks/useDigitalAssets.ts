import { useState, useEffect } from 'react';

export interface DigitalAsset {
  id: number;
  asset_name: string;
  asset_symbol: string;
  asset_type: string;
  description: string;
  total_supply: number;
  current_supply: number;
  price_per_token: number;
  minimum_investment: number;
  status: 'draft' | 'active' | 'completed' | 'paused';
  compliance_framework: string;
  jurisdiction: string;
  asset_backing: string;
  risk_rating: string;
  launch_date: string;
  maturity_date?: string;
  issuer_id: string;
  campaign_name?: string;
  raised_amount?: number;
  target_amount?: number;
  investor_count?: number;
  created_at: string;
  updated_at: string;
}

export function useDigitalAssets() {
  const [assets, setAssets] = useState<DigitalAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssets = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/digital-assets', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });
      
      if (!response.ok) {
        console.warn('Digital assets fetch failed, using empty array');
        setAssets([]);
        setError(null);
        return;
      }
      
      const data = await response.json();
      
      if (data.error) {
        console.warn('Digital assets error:', data.error);
        setAssets([]);
        setError(null);
        return;
      }
      
      setAssets(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.warn('Digital assets fetch error:', err);
      setAssets([]);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  };

  const createAsset = async (assetData: Partial<DigitalAsset>) => {
    try {
      const response = await fetch('/api/digital-assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(assetData),
      });

      if (!response.ok) {
        throw new Error('Failed to create digital asset');
      }

      await fetchAssets();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create digital asset');
      return false;
    }
  };

  const investInAsset = async (assetId: number, quantity: number, pricePerToken: number) => {
    try {
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify({
          asset_id: assetId,
          quantity,
          price_per_token: pricePerToken,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process investment');
      }

      await fetchAssets();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process investment');
      return false;
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return {
    assets,
    isLoading,
    error,
    createAsset,
    investInAsset,
    refetch: fetchAssets
  };
}
