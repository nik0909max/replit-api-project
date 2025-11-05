import { useState, useEffect } from 'react';
import { Building, Trash2, Edit, Plus, Globe, AlertCircle, CheckCircle } from 'lucide-react';

interface Company {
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
}

export default function CompanyManagement() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    company_name: '',
    company_symbol: '',
    industry: '',
    description: '',
    market_cap: '',
    founded_date: '',
    headquarters: '',
    ceo: '',
    employees: '',
    website_url: '',
    logo_url: '',
    status: 'active',
    is_public: true,
    is_hidden_from_clients: false,
  });
  
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/companies');
      if (!response.ok) throw new Error('Failed to fetch companies');
      
      const data = await response.json();
      setCompanies(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch companies');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const resetForm = () => {
    setFormData({
      company_name: '',
      company_symbol: '',
      industry: '',
      description: '',
      market_cap: '',
      founded_date: '',
      headquarters: '',
      ceo: '',
      employees: '',
      website_url: '',
      logo_url: '',
      status: 'active',
      is_public: true,
      is_hidden_from_clients: false,
    });
    setEditingCompany(null);
    setError(null);
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        market_cap: formData.market_cap ? parseFloat(formData.market_cap) : null,
        employees: formData.employees ? parseInt(formData.employees) : null,
        founded_date: formData.founded_date || null,
      };

      if (editingCompany) {
        const response = await fetch(`/api/companies/${editingCompany.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to update company');
        
        const updatedCompany = await response.json();
        setCompanies(prev => prev.map(company => 
          company.id === editingCompany.id ? updatedCompany : company
        ));
        showSuccess('Company updated successfully!');
      } else {
        const response = await fetch('/api/companies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create company');
        
        const newCompany = await response.json();
        setCompanies(prev => [...prev, newCompany]);
        showSuccess('Company created successfully!');
      }
      
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setFormData({
      company_name: company.company_name,
      company_symbol: company.company_symbol,
      industry: company.industry || '',
      description: company.description || '',
      market_cap: company.market_cap?.toString() || '',
      founded_date: company.founded_date ? company.founded_date.split('T')[0] : '',
      headquarters: company.headquarters || '',
      ceo: company.ceo || '',
      employees: company.employees?.toString() || '',
      website_url: company.website_url || '',
      logo_url: company.logo_url || '',
      status: company.status,
      is_public: company.is_public,
      is_hidden_from_clients: company.is_hidden_from_clients,
    });
    setError(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this company? This action cannot be undone and may affect related stocks.')) {
      return;
    }

    try {
      const response = await fetch(`/api/companies/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete company');
      
      setCompanies(prev => prev.filter(company => company.id !== id));
      
      if (editingCompany && editingCompany.id === id) {
        resetForm();
      }
      
      showSuccess('Company deleted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete company');
    }
  };

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  };

  const formatNumber = (value: number | null | undefined) => {
    if (value == null) return '-';
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).getFullYear().toString();
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading companies...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-900/50 border border-green-400/30 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <p className="text-green-300">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-400/30 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      )}

      {/* Add/Edit Company Form */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Building className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-semibold text-white">
              {editingCompany ? 'Edit Company' : 'Add New Company'}
            </h2>
          </div>
          {editingCompany && (
            <button
              onClick={resetForm}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="company_name" className="block text-sm font-medium text-slate-300 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                id="company_name"
                name="company_name"
                value={formData.company_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Apple Inc."
                required
              />
            </div>

            <div>
              <label htmlFor="company_symbol" className="block text-sm font-medium text-slate-300 mb-1">
                Company Symbol *
              </label>
              <input
                type="text"
                id="company_symbol"
                name="company_symbol"
                value={formData.company_symbol}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., AAPL"
                required
              />
            </div>

            <div>
              <label htmlFor="industry" className="block text-sm font-medium text-slate-300 mb-1">
                Industry
              </label>
              <input
                type="text"
                id="industry"
                name="industry"
                value={formData.industry}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Technology"
              />
            </div>

            <div>
              <label htmlFor="headquarters" className="block text-sm font-medium text-slate-300 mb-1">
                Headquarters
              </label>
              <input
                type="text"
                id="headquarters"
                name="headquarters"
                value={formData.headquarters}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Cupertino, CA"
              />
            </div>

            <div>
              <label htmlFor="ceo" className="block text-sm font-medium text-slate-300 mb-1">
                CEO
              </label>
              <input
                type="text"
                id="ceo"
                name="ceo"
                value={formData.ceo}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="e.g., Tim Cook"
              />
            </div>

            <div>
              <label htmlFor="founded_date" className="block text-sm font-medium text-slate-300 mb-1">
                Founded Date
              </label>
              <input
                type="date"
                id="founded_date"
                name="founded_date"
                value={formData.founded_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="employees" className="block text-sm font-medium text-slate-300 mb-1">
                Number of Employees
              </label>
              <input
                type="number"
                id="employees"
                name="employees"
                value={formData.employees}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="150000"
                min="1"
              />
            </div>

            <div>
              <label htmlFor="market_cap" className="block text-sm font-medium text-slate-300 mb-1">
                Market Cap ($)
              </label>
              <input
                type="number"
                id="market_cap"
                name="market_cap"
                value={formData.market_cap}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="2500000000000"
                min="0"
              />
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-300 mb-1">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
                <option value="delisted">Delisted</option>
              </select>
            </div>
          </div>

          {/* URLs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="website_url" className="block text-sm font-medium text-slate-300 mb-1">
                Website URL
              </label>
              <input
                type="url"
                id="website_url"
                name="website_url"
                value={formData.website_url}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="https://www.apple.com"
              />
            </div>

            <div>
              <label htmlFor="logo_url" className="block text-sm font-medium text-slate-300 mb-1">
                Logo URL
              </label>
              <input
                type="url"
                id="logo_url"
                name="logo_url"
                value={formData.logo_url}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="https://example.com/logo.png"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Company description..."
            />
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_public"
                name="is_public"
                checked={formData.is_public}
                onChange={handleInputChange}
                className="rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-600"
              />
              <label htmlFor="is_public" className="text-sm text-slate-300">
                Public company
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_hidden_from_clients"
                name="is_hidden_from_clients"
                checked={formData.is_hidden_from_clients}
                onChange={handleInputChange}
                className="rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-600"
              />
              <label htmlFor="is_hidden_from_clients" className="text-sm text-slate-300">
                Hide from clients
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {editingCompany ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {editingCompany ? 'Update Company' : 'Create Company'}
                </>
              )}
            </button>
            
            {editingCompany && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Company List */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Company Directory</h2>
          <span className="text-sm text-slate-400">{companies.length} companies</span>
        </div>

        {companies.length === 0 ? (
          <div className="text-center py-12">
            <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">No companies available. Create your first company above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-3 px-4 text-slate-300">Name</th>
                  <th className="py-3 px-4 text-slate-300">Symbol</th>
                  <th className="py-3 px-4 text-slate-300">Industry</th>
                  <th className="py-3 px-4 text-slate-300">Market Cap</th>
                  <th className="py-3 px-4 text-slate-300">Employees</th>
                  <th className="py-3 px-4 text-slate-300">Founded</th>
                  <th className="py-3 px-4 text-slate-300">Status</th>
                  <th className="py-3 px-4 text-slate-300">Type</th>
                  <th className="py-3 px-4 text-slate-300">Visibility</th>
                  <th className="py-3 px-4 text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map(company => (
                  <tr key={company.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {company.logo_url && (
                          <img
                            src={company.logo_url}
                            alt={`${company.company_name} logo`}
                            className="w-8 h-8 rounded object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        )}
                        <div>
                          <div className="text-white font-medium">{company.company_name}</div>
                          {company.website_url && (
                            <a
                              href={company.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1"
                            >
                              <Globe className="w-3 h-3" />
                              Website
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-slate-300">{company.company_symbol}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {company.industry || '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatCurrency(company.market_cap)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatNumber(company.employees)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatDate(company.founded_date)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        company.status === 'active' ? 'bg-green-900/50 text-green-300' :
                        company.status === 'inactive' ? 'bg-red-900/50 text-red-300' :
                        company.status === 'pending' ? 'bg-yellow-900/50 text-yellow-300' :
                        'bg-gray-900/50 text-gray-300'
                      }`}>
                        {company.status.charAt(0).toUpperCase() + company.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        company.is_public ? 'bg-blue-900/50 text-blue-300' : 'bg-purple-900/50 text-purple-300'
                      }`}>
                        {company.is_public ? 'Public' : 'Private'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {company.is_hidden_from_clients ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-900/50 text-red-300">
                          Hidden
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-900/50 text-green-300">
                          Visible
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(company)}
                          className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                          title="Edit Company"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(company.id)}
                          className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete Company"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
