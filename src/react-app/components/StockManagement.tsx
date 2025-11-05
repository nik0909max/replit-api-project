import { useState, useEffect, useMemo } from 'react';
import { Package, Trash2, Edit, Plus, TrendingUp, TrendingDown, AlertCircle, Search, Eye } from 'lucide-react';
import LoadingSkeleton from './LoadingSkeleton';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from './Toast';
import ConfirmDialog from './ConfirmDialog';
import EmptyState from './EmptyState';
import Pagination from './Pagination';
import ExportButton from './ExportButton';
import ViewDetailsModal from './ViewDetailsModal';
import { debounce } from '../utils/debounce';
import { paginateData } from '../utils/pagination';
import { filterData } from '../utils/filters';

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
  const { toasts, success, error: showError, closeToast } = useToast();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [exchangeFilter, setExchangeFilter] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [stockToDelete, setStockToDelete] = useState<Stock | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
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

  const debouncedSearch = useMemo(
    () => debounce((value: string) => setDebouncedSearchTerm(value), 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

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
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.stock_symbol.trim()) {
      errors.stock_symbol = 'Stock symbol is required';
    } else if (formData.stock_symbol.length > 10) {
      errors.stock_symbol = 'Stock symbol must be 10 characters or less';
    }

    if (!formData.stock_name.trim()) {
      errors.stock_name = 'Stock name is required';
    }

    const price = parseFloat(formData.current_price);
    if (!formData.current_price || price <= 0) {
      errors.current_price = 'Current price must be greater than 0';
    }

    if (!formData.company_id) {
      errors.company_id = 'Company selection is required';
    }

    if (formData.previous_close) {
      const prevClose = parseFloat(formData.previous_close);
      if (prevClose <= 0) {
        errors.previous_close = 'Previous close must be greater than 0';
      }
    }

    if (formData.fifty_two_week_high && formData.fifty_two_week_low) {
      const high = parseFloat(formData.fifty_two_week_high);
      const low = parseFloat(formData.fifty_two_week_low);
      if (high <= low) {
        errors.fifty_two_week_high = '52-week high must be greater than 52-week low';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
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
    setFormErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError('Please fix the form errors before submitting');
      return;
    }

    setIsSubmitting(true);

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
        success('Stock updated successfully!');
      } else {
        const response = await fetch('/api/stocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create stock');
        
        const newStock = await response.json();
        setStocks(prev => [...prev, newStock]);
        success('Stock created successfully!');
      }
      
      resetForm();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Operation failed');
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
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!stockToDelete) return;

    try {
      const response = await fetch(`/api/stocks/${stockToDelete.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete stock');
      
      setStocks(prev => prev.filter(stock => stock.id !== stockToDelete.id));
      
      if (editingStock && editingStock.id === stockToDelete.id) {
        resetForm();
      }
      
      setShowDeleteDialog(false);
      setStockToDelete(null);
      success('Stock deleted successfully!');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to delete stock');
    }
  };

  const calculateChange = (currentPrice: number, previousClose: number | null | undefined) => {
    if (!previousClose) return null;
    const change = currentPrice - previousClose;
    const changePercent = (change / previousClose) * 100;
    return { change, changePercent };
  };

  const getPriceChangeIndicator = (currentPrice: number, previousClose: number | null | undefined) => {
    const result = calculateChange(currentPrice, previousClose);
    if (!result) return null;

    const { change, changePercent } = result;
    const isPositive = change >= 0;

    return (
      <div className={`flex items-center gap-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        <span className="font-medium">
          {isPositive ? '+' : ''}{change.toFixed(2)} ({changePercent.toFixed(2)}%)
        </span>
      </div>
    );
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

  const filteredStocks = useMemo(() => {
    let filtered = filterData(stocks, {
      searchTerm: debouncedSearchTerm,
      searchFields: ['stock_symbol', 'stock_name', 'company_name']
    });

    if (sectorFilter !== 'all') {
      filtered = filtered.filter(stock => stock.sector === sectorFilter);
    }

    if (exchangeFilter !== 'all') {
      filtered = filtered.filter(stock => stock.exchange === exchangeFilter);
    }

    return filtered;
  }, [stocks, debouncedSearchTerm, sectorFilter, exchangeFilter]);

  const { paginatedData, totalPages } = useMemo(() => {
    return paginateData(filteredStocks, {
      currentPage,
      itemsPerPage,
      totalItems: filteredStocks.length
    });
  }, [filteredStocks, currentPage, itemsPerPage]);

  const uniqueSectors = useMemo(() => {
    return Array.from(new Set(stocks.map(s => s.sector).filter(Boolean)));
  }, [stocks]);

  const uniqueExchanges = useMemo(() => {
    return Array.from(new Set(stocks.map(s => s.exchange).filter(Boolean)));
  }, [stocks]);

  const exportHeaders = [
    { key: 'stock_symbol' as keyof Stock, label: 'Symbol' },
    { key: 'stock_name' as keyof Stock, label: 'Name' },
    { key: 'current_price' as keyof Stock, label: 'Price' },
    { key: 'previous_close' as keyof Stock, label: 'Previous Close' },
    { key: 'sector' as keyof Stock, label: 'Sector' },
    { key: 'exchange' as keyof Stock, label: 'Exchange' },
    { key: 'volume' as keyof Stock, label: 'Volume' },
    { key: 'market_cap' as keyof Stock, label: 'Market Cap' },
    { key: 'pe_ratio' as keyof Stock, label: 'P/E Ratio' }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton variant="card" count={1} />
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onClose={closeToast} />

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
              aria-label="Cancel editing"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.stock_symbol ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                placeholder="e.g., AAPL"
                required
                aria-required="true"
                aria-invalid={!!formErrors.stock_symbol}
                aria-describedby={formErrors.stock_symbol ? 'stock_symbol-error' : undefined}
              />
              {formErrors.stock_symbol && (
                <p id="stock_symbol-error" className="mt-1 text-sm text-red-400">{formErrors.stock_symbol}</p>
              )}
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.stock_name ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                placeholder="e.g., Apple Inc."
                required
                aria-required="true"
                aria-invalid={!!formErrors.stock_name}
              />
              {formErrors.stock_name && (
                <p className="mt-1 text-sm text-red-400">{formErrors.stock_name}</p>
              )}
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.company_id ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                required
                aria-required="true"
              >
                <option value="">Select Company</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.company_name}
                  </option>
                ))}
              </select>
              {formErrors.company_id && (
                <p className="mt-1 text-sm text-red-400">{formErrors.company_id}</p>
              )}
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.current_price ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                placeholder="150.00"
                step="0.01"
                min="0"
                required
                aria-required="true"
              />
              {formErrors.current_price && (
                <p className="mt-1 text-sm text-red-400">{formErrors.current_price}</p>
              )}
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.previous_close ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                placeholder="148.50"
                step="0.01"
                min="0"
              />
              {formErrors.previous_close && (
                <p className="mt-1 text-sm text-red-400">{formErrors.previous_close}</p>
              )}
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
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.fifty_two_week_high ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-green-600`}
                placeholder="175.00"
                step="0.01"
                min="0"
              />
              {formErrors.fifty_two_week_high && (
                <p className="mt-1 text-sm text-red-400">{formErrors.fifty_two_week_high}</p>
              )}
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

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-busy={isSubmitting}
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

      {/* Filters and Search */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Stock Inventory</h3>
          <ExportButton 
            data={filteredStocks} 
            filename="stocks" 
            headers={exportHeaders}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search stocks by symbol or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              aria-label="Search stocks"
            />
          </div>

          <select
            value={sectorFilter}
            onChange={(e) => {
              setSectorFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            aria-label="Filter by sector"
          >
            <option value="all">All Sectors</option>
            {uniqueSectors.map(sector => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>

          <select
            value={exchangeFilter}
            onChange={(e) => {
              setExchangeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            aria-label="Filter by exchange"
          >
            <option value="all">All Exchanges</option>
            {uniqueExchanges.map(exchange => (
              <option key={exchange} value={exchange}>{exchange}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stock List */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {filteredStocks.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Stocks Found"
            description={searchTerm || sectorFilter !== 'all' || exchangeFilter !== 'all'
              ? "No stocks match your current filters. Try adjusting your search criteria."
              : "No stocks available. Create your first stock above."}
            action={!searchTerm && sectorFilter === 'all' && exchangeFilter === 'all' ? {
              label: "Add Stock",
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
            } : undefined}
          />
        ) : (
          <>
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
                    <th className="py-3 px-4 text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(stock => (
                    <tr key={stock.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono text-white font-medium">{stock.stock_symbol}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                        {stock.stock_name}
                        {stock.sector && <div className="text-xs text-slate-400">{stock.sector}</div>}
                      </td>
                      <td className="py-3 px-4 text-white font-medium">
                        {formatCurrency(stock.current_price)}
                      </td>
                      <td className="py-3 px-4">
                        {getPriceChangeIndicator(stock.current_price, stock.previous_close) || (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {formatNumber(stock.volume)}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {stock.market_cap ? formatCurrency(stock.market_cap) : '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {stock.pe_ratio?.toFixed(2) || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs font-medium rounded-full border bg-blue-500/20 text-blue-400 border-blue-500/30">
                          {stock.exchange || 'N/A'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedStock(stock);
                              setShowDetailsModal(true);
                            }}
                            className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                            title="View Details"
                            aria-label={`View details for ${stock.stock_symbol}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(stock)}
                            className="p-1 text-yellow-400 hover:text-yellow-300 transition-colors"
                            title="Edit Stock"
                            aria-label={`Edit ${stock.stock_symbol}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setStockToDelete(stock);
                              setShowDeleteDialog(true);
                            }}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                            title="Delete Stock"
                            aria-label={`Delete ${stock.stock_symbol}`}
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

            {totalPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  itemsPerPage={itemsPerPage}
                  totalItems={filteredStocks.length}
                  onItemsPerPageChange={setItemsPerPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* View Details Modal */}
      <ViewDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title={`Stock Details - ${selectedStock?.stock_symbol}`}
      >
        {selectedStock && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Symbol</label>
                <div className="text-white dark:text-gray-900 font-mono font-medium">{selectedStock.stock_symbol}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Name</label>
                <div className="text-white dark:text-gray-900">{selectedStock.stock_name}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Current Price</label>
                <div className="text-green-400 dark:text-green-600 font-bold text-lg">
                  {formatCurrency(selectedStock.current_price)}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Price Change</label>
                <div>
                  {getPriceChangeIndicator(selectedStock.current_price, selectedStock.previous_close) || (
                    <span className="text-slate-400 dark:text-slate-500">No data</span>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Sector</label>
                <div className="text-white dark:text-gray-900">{selectedStock.sector || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Exchange</label>
                <div className="text-white dark:text-gray-900">{selectedStock.exchange || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Volume</label>
                <div className="text-white dark:text-gray-900">{formatNumber(selectedStock.volume)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Market Cap</label>
                <div className="text-white dark:text-gray-900">{formatCurrency(selectedStock.market_cap)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">P/E Ratio</label>
                <div className="text-white dark:text-gray-900">{selectedStock.pe_ratio?.toFixed(2) || 'N/A'}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Dividend Yield</label>
                <div className="text-white dark:text-gray-900">
                  {selectedStock.dividend_yield ? `${selectedStock.dividend_yield.toFixed(2)}%` : 'N/A'}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">52-Week High</label>
                <div className="text-white dark:text-gray-900">{formatCurrency(selectedStock.fifty_two_week_high)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">52-Week Low</label>
                <div className="text-white dark:text-gray-900">{formatCurrency(selectedStock.fifty_two_week_low)}</div>
              </div>
            </div>
          </div>
        )}
      </ViewDetailsModal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setStockToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete Stock"
        message={stockToDelete ? `Are you sure you want to delete ${stockToDelete.stock_symbol} (${stockToDelete.stock_name})? This action cannot be undone.` : ''}
        confirmText="Delete Stock"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
}
