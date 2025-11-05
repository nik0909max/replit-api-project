import { useState, useEffect } from 'react';
import { Package, Trash2, Edit, Plus, TrendingUp, AlertCircle } from 'lucide-react';

interface Stock {
  id: number;
  stock_symbol: string;
  stock_name: string;
  current_price: number;
  company_id: number;
  company_name?: string;
  sector?: string;
  exchange?: string;
  currency?: string;
  previous_close?: number;
  daily_change?: number;
  daily_change_percent?: number;
  volume?: number;
  market_cap?: number;
  pe_ratio?: number;
  dividend_yield?: number;
  fifty_two_week_high?: number;
  fifty_two_week_low?: number;
  is_hidden_from_clients?: boolean;
}

interface Company {
  id: number;
  company_name: string;
  company_symbol: string;
  industry?: string;
}

export default function StockManagement() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    stock_symbol: '',
    stock_name: '',
    current_price: '',
    company_id: '',
    sector: '',
    exchange: 'NYSE',
    currency: 'USD',
    previous_close: '',
    volume: '',
    market_cap: '',
    pe_ratio: '',
    dividend_yield: '',
    fifty_two_week_high: '',
    fifty_two_week_low: '',
    is_hidden_from_clients: false,
  });
  
  const [editingStock, setEditingStock] = useState<Stock | null>(null);

  // Fetch stocks and companies on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [stocksResponse, companiesResponse] = await Promise.all([
        fetch('/api/stocks'),
        fetch('/api/companies')
      ]);
      
      if (!stocksResponse.ok || !companiesResponse.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const stocksData = await stocksResponse.json();
      const companiesData = await companiesResponse.json();
      
      setStocks(stocksData);
      setCompanies(companiesData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const resetForm = () => {
    setFormData({
      stock_symbol: '',
      stock_name: '',
      current_price: '',
      company_id: '',
      sector: '',
      exchange: 'NYSE',
      currency: 'USD',
      previous_close: '',
      volume: '',
      market_cap: '',
      pe_ratio: '',
      dividend_yield: '',
      fifty_two_week_high: '',
      fifty_two_week_low: '',
      is_hidden_from_clients: false,
    });
    setEditingStock(null);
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
        current_price: parseFloat(formData.current_price),
        company_id: parseInt(formData.company_id),
        previous_close: formData.previous_close ? parseFloat(formData.previous_close) : null,
        volume: formData.volume ? parseInt(formData.volume) : null,
        market_cap: formData.market_cap ? parseFloat(formData.market_cap) : null,
        pe_ratio: formData.pe_ratio ? parseFloat(formData.pe_ratio) : null,
        dividend_yield: formData.dividend_yield ? parseFloat(formData.dividend_yield) : null,
        fifty_two_week_high: formData.fifty_two_week_high ? parseFloat(formData.fifty_two_week_high) : null,
        fifty_two_week_low: formData.fifty_two_week_low ? parseFloat(formData.fifty_two_week_low) : null,
      };

      if (editingStock) {
        const response = await fetch(`/api/stocks/${editingStock.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to update stock');
        
        const updatedStock = await response.json();
        setStocks(prev => prev.map(stock => 
          stock.id === editingStock.id ? updatedStock : stock
        ));
        showSuccess('Stock updated successfully!');
      } else {
        const response = await fetch('/api/stocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create stock');
        
        const newStock = await response.json();
        setStocks(prev => [...prev, newStock]);
        showSuccess('Stock created successfully!');
      }
      
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (stock: Stock) => {
    setEditingStock(stock);
    setFormData({
      stock_symbol: stock.stock_symbol,
      stock_name: stock.stock_name,
      current_price: stock.current_price.toString(),
      company_id: stock.company_id.toString(),
      sector: stock.sector || '',
      exchange: stock.exchange || 'NYSE',
      currency: stock.currency || 'USD',
      previous_close: stock.previous_close?.toString() || '',
      volume: stock.volume?.toString() || '',
      market_cap: stock.market_cap?.toString() || '',
      pe_ratio: stock.pe_ratio?.toString() || '',
      dividend_yield: stock.dividend_yield?.toString() || '',
      fifty_two_week_high: stock.fifty_two_week_high?.toString() || '',
      fifty_two_week_low: stock.fifty_two_week_low?.toString() || '',
      is_hidden_from_clients: stock.is_hidden_from_clients || false,
    });
    setError(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this stock? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/stocks/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete stock');
      
      setStocks(prev => prev.filter(stock => stock.id !== id));
      
      if (editingStock && editingStock.id === id) {
        resetForm();
      }
      
      showSuccess('Stock deleted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete stock');
    }
  };

  const formatCurrency = (value: number | null | undefined) => {
    if (value == null) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number | null | undefined) => {
    if (value == null) return '-';
    return new Intl.NumberFormat('en-US').format(value);
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading stocks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-900/50 border border-green-400/30 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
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

      {/* Add/Edit Stock Form */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-semibold text-white">
              {editingStock ? 'Edit Stock' : 'Add New Stock'}
            </h2>
          </div>
          {editingStock && (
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
              <label htmlFor="stock_symbol" className="block text-sm font-medium text-slate-300 mb-1">
                Stock Symbol *
              </label>
              <input
                type="text"
                id="stock_symbol"
                name="stock_symbol"
                value={formData.stock_symbol}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="e.g., AAPL"
                required
              />
            </div>

            <div>
              <label htmlFor="stock_name" className="block text-sm font-medium text-slate-300 mb-1">
                Stock Name *
              </label>
              <input
                type="text"
                id="stock_name"
                name="stock_name"
                value={formData.stock_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="e.g., Apple Inc."
                required
              />
            </div>

            <div>
              <label htmlFor="company_id" className="block text-sm font-medium text-slate-300 mb-1">
                Company *
              </label>
              <select
                id="company_id"
                name="company_id"
                value={formData.company_id}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                required
              >
                <option value="">Select Company</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.company_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="current_price" className="block text-sm font-medium text-slate-300 mb-1">
                Current Price ($) *
              </label>
              <input
                type="number"
                id="current_price"
                name="current_price"
                value={formData.current_price}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="150.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            <div>
              <label htmlFor="previous_close" className="block text-sm font-medium text-slate-300 mb-1">
                Previous Close ($)
              </label>
              <input
                type="number"
                id="previous_close"
                name="previous_close"
                value={formData.previous_close}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="148.50"
                step="0.01"
                min="0"
              />
            </div>

            <div>
              <label htmlFor="sector" className="block text-sm font-medium text-slate-300 mb-1">
                Sector
              </label>
              <input
                type="text"
                id="sector"
                name="sector"
                value={formData.sector}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="Technology"
              />
            </div>

            <div>
              <label htmlFor="exchange" className="block text-sm font-medium text-slate-300 mb-1">
                Exchange
              </label>
              <select
                id="exchange"
                name="exchange"
                value={formData.exchange}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="NYSE">NYSE</option>
                <option value="NASDAQ">NASDAQ</option>
                <option value="AMEX">AMEX</option>
                <option value="LSE">LSE</option>
                <option value="TSX">TSX</option>
              </select>
            </div>

            <div>
              <label htmlFor="currency" className="block text-sm font-medium text-slate-300 mb-1">
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
                <option value="JPY">JPY</option>
              </select>
            </div>

            <div>
              <label htmlFor="volume" className="block text-sm font-medium text-slate-300 mb-1">
                Volume
              </label>
              <input
                type="number"
                id="volume"
                name="volume"
                value={formData.volume}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="1000000"
                min="0"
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
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="2500000000"
                min="0"
              />
            </div>

            <div>
              <label htmlFor="pe_ratio" className="block text-sm font-medium text-slate-300 mb-1">
                P/E Ratio
              </label>
              <input
                type="number"
                id="pe_ratio"
                name="pe_ratio"
                value={formData.pe_ratio}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="25.5"
                step="0.01"
                min="0"
              />
            </div>

            <div>
              <label htmlFor="dividend_yield" className="block text-sm font-medium text-slate-300 mb-1">
                Dividend Yield (%)
              </label>
              <input
                type="number"
                id="dividend_yield"
                name="dividend_yield"
                value={formData.dividend_yield}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="2.5"
                step="0.01"
                min="0"
                max="100"
              />
            </div>

            <div>
              <label htmlFor="fifty_two_week_high" className="block text-sm font-medium text-slate-300 mb-1">
                52-Week High ($)
              </label>
              <input
                type="number"
                id="fifty_two_week_high"
                name="fifty_two_week_high"
                value={formData.fifty_two_week_high}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="175.00"
                step="0.01"
                min="0"
              />
            </div>

            <div>
              <label htmlFor="fifty_two_week_low" className="block text-sm font-medium text-slate-300 mb-1">
                52-Week Low ($)
              </label>
              <input
                type="number"
                id="fifty_two_week_low"
                name="fifty_two_week_low"
                value={formData.fifty_two_week_low}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="125.00"
                step="0.01"
                min="0"
              />
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_hidden_from_clients"
              name="is_hidden_from_clients"
              checked={formData.is_hidden_from_clients}
              onChange={handleInputChange}
              className="rounded border-white/10 bg-white/5 text-green-600 focus:ring-green-600"
            />
            <label htmlFor="is_hidden_from_clients" className="text-sm text-slate-300">
              Hide from clients
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {editingStock ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {editingStock ? 'Update Stock' : 'Create Stock'}
                </>
              )}
            </button>
            
            {editingStock && (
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

      {/* Stock List */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Stock Inventory</h2>
          <span className="text-sm text-slate-400">{stocks.length} stocks</span>
        </div>

        {stocks.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">No stocks available. Create your first stock above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-3 px-4 text-slate-300">Symbol</th>
                  <th className="py-3 px-4 text-slate-300">Name</th>
                  <th className="py-3 px-4 text-slate-300">Price</th>
                  <th className="py-3 px-4 text-slate-300">Change</th>
                  <th className="py-3 px-4 text-slate-300">Volume</th>
                  <th className="py-3 px-4 text-slate-300">Market Cap</th>
                  <th className="py-3 px-4 text-slate-300">P/E</th>
                  <th className="py-3 px-4 text-slate-300">Exchange</th>
                  <th className="py-3 px-4 text-slate-300">Status</th>
                  <th className="py-3 px-4 text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stocks.map(stock => (
                  <tr key={stock.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono text-white">{stock.stock_symbol}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                      {stock.stock_name}
                    </td>
                    <td className="py-3 px-4 text-white font-medium">
                      {formatCurrency(stock.current_price)}
                    </td>
                    <td className="py-3 px-4">
                      {stock.daily_change && stock.daily_change_percent ? (
                        <span className={`${stock.daily_change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {stock.daily_change >= 0 ? '+' : ''}{stock.daily_change_percent.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatNumber(stock.volume)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatCurrency(stock.market_cap)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {stock.pe_ratio ? stock.pe_ratio.toFixed(2) : '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {stock.exchange || '-'}
                    </td>
                    <td className="py-3 px-4">
                      {stock.is_hidden_from_clients ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-900/50 text-red-300">
                          Hidden
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-900/50 text-green-300">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(stock)}
                          className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                          title="Edit Stock"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(stock.id)}
                          className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete Stock"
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
