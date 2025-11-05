import { useState, useEffect, useMemo } from 'react';
import { 
  DollarSign, Trash2, Edit, Plus, TrendingUp, TrendingDown, 
  AlertCircle, Search, Eye, Activity 
} from 'lucide-react';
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

interface ForexPair {
  id: number;
  pair_symbol: string;
  pair_name: string;
  base_currency: string;
  quote_currency: string;
  current_rate: number;
  bid_price?: number;
  ask_price?: number;
  spread: number;
  spread_percentage?: number;
  minimum_trade_size?: number;
  maximum_leverage?: number;
  trading_hours?: string;
  description?: string;
  is_active: boolean;
  daily_change?: number;
  daily_change_percent?: number;
  created_at?: string;
  updated_at?: string;
}

export default function ForexManagement() {
  const { toasts, success, error: showError, closeToast } = useToast();
  const [forexPairs, setForexPairs] = useState<ForexPair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [pairToDelete, setPairToDelete] = useState<ForexPair | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedPair, setSelectedPair] = useState<ForexPair | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    pair_symbol: '',
    pair_name: '',
    base_currency: '',
    quote_currency: '',
    current_rate: '',
    bid_price: '',
    ask_price: '',
    spread: '',
    minimum_trade_size: '',
    maximum_leverage: '100',
    trading_hours: '24/5',
    description: '',
    is_active: true,
  });
  
  const [editingPair, setEditingPair] = useState<ForexPair | null>(null);

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD', 'CNY', 'KRW', 'SGD', 'HKD'];

  const debouncedSearch = useMemo(
    () => debounce((value: string) => setDebouncedSearchTerm(value), 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    fetchForexPairs();
  }, []);

  useEffect(() => {
    if (formData.bid_price && formData.ask_price) {
      const bid = parseFloat(formData.bid_price);
      const ask = parseFloat(formData.ask_price);
      if (!isNaN(bid) && !isNaN(ask) && ask > bid) {
        const calculatedSpread = ask - bid;
        setFormData(prev => ({ ...prev, spread: calculatedSpread.toFixed(5) }));
      }
    }
  }, [formData.bid_price, formData.ask_price]);

  const fetchForexPairs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/forex');
      if (response.ok) {
        const data = await response.json();
        setForexPairs(data);
      } else {
        showError('Failed to fetch forex pairs');
      }
    } catch (error) {
      console.error('Error fetching forex pairs:', error);
      showError('Error fetching forex pairs. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const validateCurrencyPair = (base: string, quote: string): boolean => {
    if (base === quote) {
      setFormErrors(prev => ({
        ...prev,
        quote_currency: 'Quote currency must be different from base currency'
      }));
      return false;
    }
    return true;
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.pair_symbol.trim()) {
      errors.pair_symbol = 'Pair symbol is required';
    } else if (formData.pair_symbol.length > 10) {
      errors.pair_symbol = 'Pair symbol must be 10 characters or less';
    }

    if (!formData.pair_name.trim()) {
      errors.pair_name = 'Pair name is required';
    }

    if (!formData.base_currency) {
      errors.base_currency = 'Base currency is required';
    }

    if (!formData.quote_currency) {
      errors.quote_currency = 'Quote currency is required';
    } else if (formData.base_currency === formData.quote_currency) {
      errors.quote_currency = 'Quote currency must be different from base currency';
    }

    const rate = parseFloat(formData.current_rate);
    if (!formData.current_rate || rate <= 0) {
      errors.current_rate = 'Current rate must be greater than 0';
    }

    if (formData.bid_price && formData.ask_price) {
      const bid = parseFloat(formData.bid_price);
      const ask = parseFloat(formData.ask_price);
      if (bid >= ask) {
        errors.ask_price = 'Ask price must be greater than bid price';
      }
    }

    const spread = parseFloat(formData.spread);
    if (!formData.spread || spread < 0) {
      errors.spread = 'Spread must be 0 or greater';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
      pair_symbol: '',
      pair_name: '',
      base_currency: '',
      quote_currency: '',
      current_rate: '',
      bid_price: '',
      ask_price: '',
      spread: '',
      minimum_trade_size: '',
      maximum_leverage: '100',
      trading_hours: '24/5',
      description: '',
      is_active: true,
    });
    setEditingPair(null);
    setFormErrors({});
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError('Please fix the form errors before submitting');
      return;
    }

    if (!validateCurrencyPair(formData.base_currency, formData.quote_currency)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        current_rate: parseFloat(formData.current_rate),
        bid_price: formData.bid_price ? parseFloat(formData.bid_price) : null,
        ask_price: formData.ask_price ? parseFloat(formData.ask_price) : null,
        spread: parseFloat(formData.spread),
        minimum_trade_size: formData.minimum_trade_size ? parseFloat(formData.minimum_trade_size) : null,
        maximum_leverage: formData.maximum_leverage ? parseInt(formData.maximum_leverage) : null,
      };

      if (editingPair) {
        const response = await fetch(`/api/forex/${editingPair.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to update forex pair');
        
        const updatedPair = await response.json();
        setForexPairs(prev => prev.map(pair => 
          pair.id === editingPair.id ? updatedPair : pair
        ));
        success('Forex pair updated successfully!');
      } else {
        const response = await fetch('/api/forex', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create forex pair');
        
        const newPair = await response.json();
        setForexPairs(prev => [...prev, newPair]);
        success('Forex pair created successfully!');
      }
      
      resetForm();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (pair: ForexPair) => {
    setEditingPair(pair);
    setFormData({
      pair_symbol: pair.pair_symbol,
      pair_name: pair.pair_name,
      base_currency: pair.base_currency,
      quote_currency: pair.quote_currency,
      current_rate: pair.current_rate.toString(),
      bid_price: pair.bid_price?.toString() || '',
      ask_price: pair.ask_price?.toString() || '',
      spread: pair.spread.toString(),
      minimum_trade_size: pair.minimum_trade_size?.toString() || '',
      maximum_leverage: pair.maximum_leverage?.toString() || '100',
      trading_hours: pair.trading_hours || '24/5',
      description: pair.description || '',
      is_active: pair.is_active,
    });
    setFormErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!pairToDelete) return;

    try {
      const response = await fetch(`/api/forex/${pairToDelete.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete forex pair');
      
      setForexPairs(prev => prev.filter(pair => pair.id !== pairToDelete.id));
      
      if (editingPair && editingPair.id === pairToDelete.id) {
        resetForm();
      }
      
      setShowDeleteDialog(false);
      setPairToDelete(null);
      success('Forex pair deleted successfully!');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to delete forex pair');
    }
  };

  const calculateSpreadPercentage = (spread: number, rate: number): number => {
    return (spread / rate) * 100;
  };

  const calculatePipValue = (pair: ForexPair, lotSize: number = 1): number => {
    const pipDecimal = pair.quote_currency === 'JPY' ? 0.01 : 0.0001;
    return pipDecimal * lotSize * 100000;
  };

  const getPriceChangeIndicator = (change: number | null | undefined, changePercent: number | null | undefined) => {
    if (change === null || change === undefined) return null;

    const isPositive = change >= 0;

    return (
      <div className={`flex items-center gap-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        <span className="font-medium">
          {isPositive ? '+' : ''}{change.toFixed(5)} ({changePercent?.toFixed(2)}%)
        </span>
      </div>
    );
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
        Active
      </span>
    ) : (
      <span className="px-2 py-1 text-xs font-medium rounded-full border bg-gray-500/20 text-gray-400 border-gray-500/30">
        Inactive
      </span>
    );
  };

  const filteredPairs = useMemo(() => {
    let filtered = filterData(forexPairs, {
      searchTerm: debouncedSearchTerm,
      searchFields: ['pair_symbol', 'pair_name', 'base_currency', 'quote_currency']
    });

    if (statusFilter !== 'all') {
      filtered = filtered.filter(pair => 
        statusFilter === 'active' ? pair.is_active : !pair.is_active
      );
    }

    return filtered;
  }, [forexPairs, debouncedSearchTerm, statusFilter]);

  const { paginatedData, totalPages } = useMemo(() => {
    return paginateData(filteredPairs, {
      currentPage,
      itemsPerPage,
      totalItems: filteredPairs.length
    });
  }, [filteredPairs, currentPage, itemsPerPage]);

  const exportHeaders = [
    { key: 'pair_symbol' as keyof ForexPair, label: 'Symbol' },
    { key: 'pair_name' as keyof ForexPair, label: 'Name' },
    { key: 'base_currency' as keyof ForexPair, label: 'Base Currency' },
    { key: 'quote_currency' as keyof ForexPair, label: 'Quote Currency' },
    { key: 'current_rate' as keyof ForexPair, label: 'Current Rate' },
    { key: 'spread' as keyof ForexPair, label: 'Spread' },
    { key: 'is_active' as keyof ForexPair, label: 'Status' }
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

      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <DollarSign className="w-6 h-6 text-teal-400" />
            <div>
              <h2 className="text-2xl font-bold text-white">Forex Management</h2>
              <p className="text-slate-300 text-sm">Manage foreign exchange currency pairs</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white rounded-lg font-medium transition-colors"
            aria-label={showForm ? 'Hide form' : 'Add forex pair'}
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Hide Form' : 'Add Forex Pair'}
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-teal-500/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-teal-400" />
              <h3 className="text-xl font-semibold text-white">
                {editingPair ? 'Edit Forex Pair' : 'Add New Forex Pair'}
              </h3>
            </div>
            {editingPair && (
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pair_symbol" className="block text-sm font-medium text-slate-300 mb-1">
                  Pair Symbol *
                </label>
                <input
                  type="text"
                  id="pair_symbol"
                  name="pair_symbol"
                  value={formData.pair_symbol}
                  onChange={(e) => {
                    e.target.value = e.target.value.toUpperCase();
                    handleInputChange(e);
                  }}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.pair_symbol ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  placeholder="e.g., EURUSD"
                  required
                  aria-required="true"
                  aria-invalid={!!formErrors.pair_symbol}
                />
                {formErrors.pair_symbol && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.pair_symbol}</p>
                )}
              </div>

              <div>
                <label htmlFor="pair_name" className="block text-sm font-medium text-slate-300 mb-1">
                  Pair Name *
                </label>
                <input
                  type="text"
                  id="pair_name"
                  name="pair_name"
                  value={formData.pair_name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.pair_name ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  placeholder="e.g., Euro / US Dollar"
                  required
                  aria-required="true"
                />
                {formErrors.pair_name && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.pair_name}</p>
                )}
              </div>

              <div>
                <label htmlFor="base_currency" className="block text-sm font-medium text-slate-300 mb-1">
                  Base Currency *
                </label>
                <select
                  id="base_currency"
                  name="base_currency"
                  value={formData.base_currency}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.base_currency ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  required
                  aria-required="true"
                >
                  <option value="">Select base currency</option>
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
                {formErrors.base_currency && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.base_currency}</p>
                )}
              </div>

              <div>
                <label htmlFor="quote_currency" className="block text-sm font-medium text-slate-300 mb-1">
                  Quote Currency *
                </label>
                <select
                  id="quote_currency"
                  name="quote_currency"
                  value={formData.quote_currency}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.quote_currency ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  required
                  aria-required="true"
                >
                  <option value="">Select quote currency</option>
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
                {formErrors.quote_currency && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.quote_currency}</p>
                )}
              </div>

              <div>
                <label htmlFor="current_rate" className="block text-sm font-medium text-slate-300 mb-1">
                  Current Exchange Rate *
                </label>
                <input
                  type="number"
                  id="current_rate"
                  name="current_rate"
                  value={formData.current_rate}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.current_rate ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  placeholder="e.g., 1.08500"
                  step="0.00001"
                  min="0"
                  required
                  aria-required="true"
                />
                {formErrors.current_rate && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.current_rate}</p>
                )}
              </div>

              <div>
                <label htmlFor="bid_price" className="block text-sm font-medium text-slate-300 mb-1">
                  Bid Price
                </label>
                <input
                  type="number"
                  id="bid_price"
                  name="bid_price"
                  value={formData.bid_price}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black/25 border border-teal-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 1.08495"
                  step="0.00001"
                  min="0"
                />
              </div>

              <div>
                <label htmlFor="ask_price" className="block text-sm font-medium text-slate-300 mb-1">
                  Ask Price
                </label>
                <input
                  type="number"
                  id="ask_price"
                  name="ask_price"
                  value={formData.ask_price}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.ask_price ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  placeholder="e.g., 1.08505"
                  step="0.00001"
                  min="0"
                />
                {formErrors.ask_price && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.ask_price}</p>
                )}
              </div>

              <div>
                <label htmlFor="spread" className="block text-sm font-medium text-slate-300 mb-1">
                  Spread (pips) *
                  {formData.bid_price && formData.ask_price && (
                    <span className="ml-2 text-xs text-teal-400">(Auto-calculated)</span>
                  )}
                </label>
                <input
                  type="number"
                  id="spread"
                  name="spread"
                  value={formData.spread}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-black/25 border ${formErrors.spread ? 'border-red-400' : 'border-teal-500/30'} rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500`}
                  placeholder="e.g., 1.5"
                  step="0.1"
                  min="0"
                  required
                  aria-required="true"
                  readOnly={!!(formData.bid_price && formData.ask_price)}
                />
                {formErrors.spread && (
                  <p className="mt-1 text-sm text-red-400">{formErrors.spread}</p>
                )}
              </div>

              <div>
                <label htmlFor="minimum_trade_size" className="block text-sm font-medium text-slate-300 mb-1">
                  Minimum Trade Size
                </label>
                <input
                  type="number"
                  id="minimum_trade_size"
                  name="minimum_trade_size"
                  value={formData.minimum_trade_size}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black/25 border border-teal-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 0.01"
                  step="0.01"
                  min="0"
                />
              </div>

              <div>
                <label htmlFor="maximum_leverage" className="block text-sm font-medium text-slate-300 mb-1">
                  Maximum Leverage
                </label>
                <input
                  type="number"
                  id="maximum_leverage"
                  name="maximum_leverage"
                  value={formData.maximum_leverage}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black/25 border border-teal-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 100"
                  min="1"
                />
              </div>

              <div>
                <label htmlFor="trading_hours" className="block text-sm font-medium text-slate-300 mb-1">
                  Trading Hours
                </label>
                <input
                  type="text"
                  id="trading_hours"
                  name="trading_hours"
                  value={formData.trading_hours}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-black/25 border border-teal-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., 24/5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-black/25 border border-teal-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Brief description of the forex pair..."
                rows={3}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
                className="rounded border-teal-300 text-teal-600 focus:ring-teal-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-slate-300">
                Active for trading
              </label>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-busy={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {editingPair ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    {editingPair ? 'Update Forex Pair' : 'Create Forex Pair'}
                  </>
                )}
              </button>
              
              {editingPair && (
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
      )}

      {/* Filters and Search */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Forex Pairs</h3>
          <ExportButton 
            data={filteredPairs} 
            filename="forex-pairs" 
            headers={exportHeaders}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search forex pairs by symbol or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
              aria-label="Search forex pairs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Forex Pairs Table */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {filteredPairs.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No Forex Pairs Found"
            description={searchTerm || statusFilter !== 'all'
              ? "No forex pairs match your current filters. Try adjusting your search criteria."
              : "No forex pairs available. Create your first forex pair above."}
            action={!searchTerm && statusFilter === 'all' ? {
              label: "Add Forex Pair",
              onClick: () => setShowForm(true)
            } : undefined}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Pair</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Name</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Current Rate</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Daily Change</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Spread</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Pip Value</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(pair => (
                    <tr key={pair.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4">
                        <span className="text-teal-400 font-mono font-medium">{pair.pair_symbol}</span>
                      </td>
                      <td className="py-4 px-4 text-white">{pair.pair_name}</td>
                      <td className="py-4 px-4 text-green-400 font-medium">{pair.current_rate.toFixed(5)}</td>
                      <td className="py-4 px-4">
                        {getPriceChangeIndicator(pair.daily_change, pair.daily_change_percent) || (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-slate-300">{pair.spread} pips</div>
                        {pair.spread_percentage && (
                          <div className="text-xs text-slate-400">({pair.spread_percentage.toFixed(3)}%)</div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-300">
                        <div className="flex items-center gap-1">
                          <Activity className="w-3 h-3 text-teal-400" />
                          ${calculatePipValue(pair).toFixed(2)}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {getStatusBadge(pair.is_active)}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => {
                              setSelectedPair(pair);
                              setShowDetailsModal(true);
                            }}
                            className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                            title="View Details"
                            aria-label={`View details for ${pair.pair_symbol}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(pair)}
                            className="p-1 text-yellow-400 hover:text-yellow-300 transition-colors"
                            title="Edit Forex Pair"
                            aria-label={`Edit ${pair.pair_symbol}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setPairToDelete(pair);
                              setShowDeleteDialog(true);
                            }}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                            title="Delete Forex Pair"
                            aria-label={`Delete ${pair.pair_symbol}`}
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
                  totalItems={filteredPairs.length}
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
        title={`Forex Pair Details - ${selectedPair?.pair_symbol}`}
      >
        {selectedPair && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Pair Symbol</label>
                <div className="text-white dark:text-gray-900 font-mono font-medium">{selectedPair.pair_symbol}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Pair Name</label>
                <div className="text-white dark:text-gray-900">{selectedPair.pair_name}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Base Currency</label>
                <div className="text-white dark:text-gray-900">{selectedPair.base_currency}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Quote Currency</label>
                <div className="text-white dark:text-gray-900">{selectedPair.quote_currency}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Current Rate</label>
                <div className="text-green-400 dark:text-green-600 font-bold text-lg">
                  {selectedPair.current_rate.toFixed(5)}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Daily Change</label>
                <div>
                  {getPriceChangeIndicator(selectedPair.daily_change, selectedPair.daily_change_percent) || (
                    <span className="text-slate-400 dark:text-slate-500">No data</span>
                  )}
                </div>
              </div>
              {selectedPair.bid_price && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Bid Price</label>
                  <div className="text-white dark:text-gray-900">{selectedPair.bid_price.toFixed(5)}</div>
                </div>
              )}
              {selectedPair.ask_price && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Ask Price</label>
                  <div className="text-white dark:text-gray-900">{selectedPair.ask_price.toFixed(5)}</div>
                </div>
              )}
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Spread</label>
                <div className="text-white dark:text-gray-900">
                  {selectedPair.spread} pips
                  {selectedPair.spread_percentage && ` (${selectedPair.spread_percentage.toFixed(3)}%)`}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Pip Value (1 lot)</label>
                <div className="text-white dark:text-gray-900">${calculatePipValue(selectedPair).toFixed(2)}</div>
              </div>
              {selectedPair.minimum_trade_size && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Minimum Trade Size</label>
                  <div className="text-white dark:text-gray-900">{selectedPair.minimum_trade_size}</div>
                </div>
              )}
              {selectedPair.maximum_leverage && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Maximum Leverage</label>
                  <div className="text-white dark:text-gray-900">1:{selectedPair.maximum_leverage}</div>
                </div>
              )}
              {selectedPair.trading_hours && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Trading Hours</label>
                  <div className="text-white dark:text-gray-900">{selectedPair.trading_hours}</div>
                </div>
              )}
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Status</label>
                <div>{getStatusBadge(selectedPair.is_active)}</div>
              </div>
            </div>
            {selectedPair.description && (
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Description</label>
                <div className="text-white dark:text-gray-900 bg-black/25 dark:bg-gray-100 p-3 rounded-lg mt-1">
                  {selectedPair.description}
                </div>
              </div>
            )}
          </div>
        )}
      </ViewDetailsModal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setPairToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete Forex Pair"
        message={pairToDelete ? `Are you sure you want to delete ${pairToDelete.pair_symbol} (${pairToDelete.pair_name})? This action cannot be undone.` : ''}
        confirmText="Delete Forex Pair"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
}
