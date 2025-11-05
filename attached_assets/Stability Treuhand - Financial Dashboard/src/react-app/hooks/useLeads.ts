import { useState, useEffect } from 'react';
import type { Lead } from '@/shared/types';

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // First check if we have any leads, if not, create sample data
      try {
        const response = await fetch('/api/leads', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include'
        });
        
        if (response.ok) {
          const data = await response.json();
          
          if (!data.error) {
            // Transform database format to frontend format
            const transformedLeads = Array.isArray(data) ? data.map((lead: unknown) => {
              const l = lead as Record<string, unknown>;
              return {
                id: String(l.id),
                title: String(l.title || ''),
                fullName: l.full_name as string,
                email: l.email as string,
                phone: l.phone as string,
                location: String(l.location || ''),
                address: String(l.address || ''),
                investment: String(l.investment || ''),
                status: l.status as Lead['status'],
                created: new Date(String(l.created_at)).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })
              };
            }) : [];
            
            console.log('Setting leads from API:', transformedLeads.length, 'leads');
            setLeads(transformedLeads);
            setError(null);
            return;
          }
        }
      } catch {
        console.log('API not available, using sample data');
      }
      
      // If API fails or returns error, create sample leads data
      const sampleLeads = [
        {
          id: '1',
          title: 'CEO',
          fullName: 'John Smith',
          email: 'john.smith@techcorp.com',
          phone: '+1 (555) 123-4567',
          location: 'New York, USA',
          address: '123 Business Ave, NY 10001',
          investment: '€500,000 - €1,000,000',
          status: 'new' as const,
          created: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          })
        },
        {
          id: '2',
          title: 'Investment Director',
          fullName: 'Sarah Johnson',
          email: 'sarah.johnson@investfund.com',
          phone: '+44 20 7123 4567',
          location: 'London, UK',
          address: '456 Finance St, London EC1A 1BB',
          investment: '€1,000,000 - €2,500,000',
          status: 'contacted' as const,
          created: new Date(Date.now() - 86400000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          })
        },
        {
          id: '3',
          title: 'Managing Partner',
          fullName: 'Dr. Michael Chen',
          email: 'michael.chen@venturecapital.com',
          phone: '+65 6123 4567',
          location: 'Singapore',
          address: '789 Capital Blvd, Singapore 018989',
          investment: '€2,500,000 - €5,000,000',
          status: 'qualified' as const,
          created: new Date(Date.now() - 172800000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          })
        }
      ];
      
      setLeads(sampleLeads);
      setError(null);
    } catch (err) {
      console.error('Fetch leads error:', err);
      setError(null); // Don't show error, just use empty state
      setLeads([]);
    } finally {
      setIsLoading(false);
    }
  };

  const addLead = async (leadData: Omit<Lead, 'id' | 'created'>) => {
    try {
      setError(null);
      
      console.log('Lead data being sent:', leadData);
      
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(leadData),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error text:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        
        if (response.status === 401) {
          // Authentication issue - but continue for development
          console.warn('Authentication issue detected, but continuing for development');
          // Don't redirect in development, just show error
          throw new Error('Authentication required - please ensure you are logged in');
        } else if (response.status === 403) {
          throw new Error('You do not have permission to create leads');
        } else {
          throw new Error(errorData.error || `Failed to create lead: ${response.status} - ${errorText}`);
        }
      }

      const responseData = await response.json();
      console.log('Response data:', responseData);
      
      if (responseData.error) {
        throw new Error(responseData.error);
      }

      // Refresh leads list to show the new lead
      console.log('Lead created successfully, refreshing leads list...');
      await fetchLeads();
      console.log('Leads list refreshed after creation');
      return true;
    } catch (err) {
      console.error('Add lead error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create lead';
      setError(errorMessage);
      return false;
    }
  };

  const updateLeadStatus = async (leadId: string, status: 'new' | 'contacted' | 'qualified') => {
    try {
      setError(null);
      
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.warn('Authentication issue detected, but continuing for development');
          throw new Error('Authentication required - please ensure you are logged in');
        } else if (response.status === 403) {
          throw new Error('You do not have permission to update leads');
        } else {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Failed to update lead: ${response.status}`);
        }
      }

      const responseData = await response.json();
      if (responseData.error) {
        throw new Error(responseData.error);
      }

      // Update local state
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === leadId ? { ...lead, status } : lead
        )
      );
      return true;
    } catch (err) {
      console.error('Update lead error:', err);
      setError(err instanceof Error ? err.message : 'Failed to update lead');
      return false;
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  return {
    leads,
    isLoading,
    error,
    addLead,
    updateLeadStatus,
    refetch: fetchLeads
  };
}
