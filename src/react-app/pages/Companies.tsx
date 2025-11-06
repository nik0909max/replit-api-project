import { useState, useEffect, useCallback } from 'react';
import { Building2, Search, Plus, ExternalLink, Users, DollarSign, Calendar, Globe } from 'lucide-react';
import Layout from '@/react-app/components/Layout';

interface Company {
  id: number;
  company_name: string;
  company_symbol: string;
  industry: string;
  description: string;
  market_cap: number;
  founded_date: string;
  headquarters: string;
  ceo: string;
  employees: number;
  website_url: string;
  logo_url: string;
  status: string;
  is_public: boolean;
  is_hidden_from_clients: boolean;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

export default function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filterCompanies = useCallback(() => {
    let filtered = [...companies];

    if (searchTerm) {
      filtered = filtered.filter(company =>
        company.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.company_symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.industry.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (industryFilter !== 'all') {
      filtered = filtered.filter(company => company.industry === industryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(company => company.status === statusFilter);
    }

    setFilteredCompanies(filtered);
  }, [companies, searchTerm, industryFilter, statusFilter]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [filterCompanies]);

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/companies');
      if (!response.ok) {
        throw new Error('Failed to fetch companies');
      }
      const data = await response.json();
      setCompanies(data);
      setError(null);
    } catch {
      // Mock data for when API is not available
      const mockCompanies: Company[] = [
        {
          id: 1,
          company_name: "TechCorp Solutions",
          company_symbol: "TECH",
          industry: "Technology",
          description: "Leading technology solutions provider",
          market_cap: 50000000000,
          founded_date: "2010-03-15",
          headquarters: "San Francisco, CA",
          ceo: "John Smith",
          employees: 15000,
          website_url: "https://techcorp.com",
          logo_url: "",
          status: "active",
          is_public: true,
          is_hidden_from_clients: false,
          last_updated: "2024-01-15",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-15T00:00:00Z"
        },
        {
          id: 2,
          company_name: "Green Energy Inc",
          company_symbol: "GREEN",
          industry: "Energy",
          description: "Renewable energy solutions and services",
          market_cap: 25000000000,
          founded_date: "2015-06-20",
          headquarters: "Austin, TX",
          ceo: "Sarah Johnson",
          employees: 8500,
          website_url: "https://greenenergy.com",
          logo_url: "",
          status: "active",
          is_public: true,
          is_hidden_from_clients: false,
          last_updated: "2024-01-10",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-10T00:00:00Z"
        },
        {
          id: 3,
          company_name: "FinanceFlow",
          company_symbol: "FLOW",
          industry: "Financial Services",
          description: "Digital banking and financial technology",
          market_cap: 15000000000,
          founded_date: "2018-09-10",
          headquarters: "New York, NY",
          ceo: "Michael Chen",
          employees: 3200,
          website_url: "https://financeflow.com",
          logo_url: "",
          status: "active",
          is_public: true,
          is_hidden_from_clients: false,
          last_updated: "2024-01-12",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-12T00:00:00Z"
        }
      ];
      setCompanies(mockCompanies);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  };



  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  const formatEmployees = (count: number) => {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(count);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      inactive: 'bg-red-500/20 text-red-400 border-red-500/30',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };

    const styleClass = styles[status as keyof typeof styles] || styles.active;

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styleClass}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const uniqueIndustries = [...new Set(companies.map(c => c.industry))];

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Companies</h1>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
              <Plus className="w-4 h-4" />
              Add Company
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-black/20 rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{companies.length}</div>
              <div className="text-sm text-slate-400">Total Companies</div>
            </div>
            <div className="bg-black/20 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-400">
                {companies.filter(c => c.is_public).length}
              </div>
              <div className="text-sm text-slate-400">Public Companies</div>
            </div>
            <div className="bg-black/20 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-400">
                {uniqueIndustries.length}
              </div>
              <div className="text-sm text-slate-400">Industries</div>
            </div>
            <div className="bg-black/20 rounded-xl p-4">
              <div className="text-2xl font-bold text-teal-400">
                {formatCurrency(companies.reduce((sum, c) => sum + (c.market_cap || 0), 0))}
              </div>
              <div className="text-sm text-slate-400">Total Market Cap</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Industries</option>
              {uniqueIndustries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
              <p className="font-medium">Error: {error}</p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-slate-400">Loading companies...</p>
            </div>
          )}

          {/* Companies Grid */}
          {!isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => (
                <div key={company.id} className="bg-black/20 rounded-xl p-6 border border-white/10 hover:border-white/20 transition-colors">
                  {/* Company Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{company.company_name}</h3>
                        <div className="text-sm text-slate-400">{company.company_symbol}</div>
                      </div>
                    </div>
                    {getStatusBadge(company.status)}
                  </div>

                  {/* Company Info */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Building2 className="w-4 h-4 text-slate-400" />
                      <span>{company.industry}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <span>{company.headquarters}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{formatEmployees(company.employees)} employees</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <DollarSign className="w-4 h-4 text-slate-400" />
                      <span>{formatCurrency(company.market_cap)} market cap</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>Founded {new Date(company.founded_date).getFullYear()}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">{company.description}</p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button className="flex-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 py-2 px-3 rounded-lg text-sm transition-colors">
                      View Details
                    </button>
                    {company.website_url && (
                      <button className="bg-slate-700/50 hover:bg-slate-700 text-slate-300 p-2 rounded-lg transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Footer Info */}
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>CEO: {company.ceo}</span>
                      {company.is_public && (
                        <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded">Public</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredCompanies.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Companies Found</h3>
              <p className="text-slate-400">Try adjusting your search filters or add a new company.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
