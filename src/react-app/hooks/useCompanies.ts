import { useState, useEffect } from 'react';

export interface Company {
  id: number;
  company_name: string;
  company_symbol: string;
  industry?: string;
  description?: string;
  market_cap?: number;
  founded_date?: string;
  headquarters?: string;
  ceo?: string;
  employees?: number;
  website_url?: string;
  logo_url?: string;
  status: string;
  is_public: boolean;
  is_hidden_from_clients: boolean;
  last_updated?: string;
  created_at: string;
  updated_at: string;
}

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/companies', {
        credentials: 'include' // Include cookies for session management
      });
      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }
      const data = await response.json();
      setCompanies(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch companies');
    } finally {
      setIsLoading(false);
    }
  };

  const createCompany = async (companyData: Partial<Company>) => {
    try {
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session management
        body: JSON.stringify(companyData),
      });

      if (!response.ok) {
        throw new Error('Failed to create company');
      }

      await fetchCompanies();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create company');
      return false;
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return {
    companies,
    isLoading,
    error,
    createCompany,
    refetch: fetchCompanies
  };
}
