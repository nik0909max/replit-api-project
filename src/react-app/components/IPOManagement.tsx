import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, Trash2, Edit, Plus, AlertCircle, Search, Eye, Calendar, DollarSign } from 'lucide-react';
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

interface IPO {
  id: number;
  ticker: string;
  name: string;
  offeringPrice: number;
  sharesOffered: number;
  listingDate: string;
  openDate?: string;
  closeDate?: string;
  targetAmount?: number;
  raisedAmount?: number;
  minInvestment?: number;
  maxInvestment?: number;
  status?: 'upcoming' | 'open' | 'closed' | 'listed';
  subscriptionMultiplier?: number;
  sector?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export default function IPOManagement() {
  const { toasts, success, error: showError, closeToast } = useToast();
  const [ipos, setIpos] = useState<IPO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [ipoToDelete, setIpoToDelete] = useState<IPO | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedIPO, setSelectedIPO] = useState<IPO | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    ticker: '',
    name: '',
    offeringPrice: '',
    sharesOffered: '',
    listingDate: '',
    openDate: '',
    closeDate: '',
    targetAmount: '',
    raisedAmount: '',
    minInvestment: '',
    maxInvestment: '',
    status: 'upcoming' as 'upcoming' | 'open' | 'closed' | 'listed',
    sector: '',
    description: '',
  });
  
  const [editingIpo, setEditingIpo] = useState<IPO | null>(null);

  const debouncedSearch = useMemo(
    () => debounce((value: string) => setDebouncedSearchTerm(value), 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    fetchIPOs();
  }, []);

  const fetchIPOs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/ipos');
      if (!response.ok) throw new Error('Failed to fetch IPOs');
      
      const data = await response.json();
      setIpos(data);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to fetch IPOs');
    } finally {
      setIsLoading(false);
    }
  };

  const validateDateRange = (openDate: string, closeDate: string, listingDate: string): boolean => {
    if (openDate && closeDate && openDate >= closeDate) {
      setFormErrors(prev => ({
        ...prev,
        closeDate: 'Close date must be after open date'
      }));
      return false;
    }

    if (closeDate && listingDate && closeDate >= listingDate) {
      setFormErrors(prev => ({
        ...prev,
        listingDate: 'Listing date must be after close date'
      }));
      return false;
    }

    if (openDate && listingDate && openDate >= listingDate) {
      setFormErrors(prev => ({
        ...prev,
        listingDate: 'Listing date must be after open date'
      }));
      return false;
    }

    return true;
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.ticker.trim()) {
      errors.ticker = 'Ticker symbol is required';
    } else if (formData.ticker.length > 10) {
      errors.ticker = 'Ticker symbol must be 10 characters or less';
    }

    if (!formData.name.trim()) {
      errors.name = 'Company name is required';
    }

    const price = parseFloat(formData.offeringPrice);
    if (!formData.offeringPrice || price <= 0) {
      errors.offeringPrice = 'Offering price must be greater than 0';
    }

    const shares = parseInt(formData.sharesOffered);
    if (!formData.sharesOffered || shares <= 0) {
      errors.sharesOffered = 'Shares offered must be greater than 0';
    }

    if (!formData.listingDate) {
      errors.listingDate = 'Listing date is required';
    }

    if (formData.openDate && formData.closeDate && formData.openDate >= formData.closeDate) {
      errors.closeDate = 'Close date must be after open date';
    }

    if (formData.closeDate && formData.listingDate && formData.closeDate >= formData.listingDate) {
      errors.listingDate = 'Listing date must be after close date';
    }

    if (formData.minInvestment && formData.maxInvestment) {
      const min = parseFloat(formData.minInvestment);
      const max = parseFloat(formData.maxInvestment);
      if (min >= max) {
        errors.maxInvestment = 'Maximum investment must be greater than minimum investment';
      }
    }

    if (formData.raisedAmount && formData.targetAmount) {
      const raised = parseFloat(formData.raisedAmount);
      const target = parseFloat(formData.targetAmount);
      if (raised > target) {
        errors.raisedAmount = 'Raised amount cannot exceed target amount';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const resetForm = () => {
    setFormData({
      ticker: '',
      name: '',
      offeringPrice: '',
      sharesOffered: '',
      listingDate: '',
      openDate: '',
      closeDate: '',
      targetAmount: '',
      raisedAmount: '',
      minInvestment: '',
      maxInvestment: '',
      status: 'upcoming',
      sector: '',
      description: '',
    });
    setEditingIpo(null);
    setFormErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError('Please fix the form errors before submitting');
      return;
    }

    if (formData.openDate && formData.closeDate && formData.listingDate) {
      if (!validateDateRange(formData.openDate, formData.closeDate, formData.listingDate)) {
        showError('Please check the date ranges');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ticker: formData.ticker,
        name: formData.name,
        offeringPrice: parseFloat(formData.offeringPrice),
        sharesOffered: parseInt(formData.sharesOffered),
        listingDate: formData.listingDate,
        openDate: formData.openDate || null,
        closeDate: formData.closeDate || null,
        targetAmount: formData.targetAmount ? parseFloat(formData.targetAmount) : null,
        raisedAmount: formData.raisedAmount ? parseFloat(formData.raisedAmount) : null,
        minInvestment: formData.minInvestment ? parseFloat(formData.minInvestment) : null,
        maxInvestment: formData.maxInvestment ? parseFloat(formData.maxInvestment) : null,
        status: formData.status,
        sector: formData.sector || null,
        description: formData.description || null,
      };

      if (editingIpo) {
        const response = await fetch(`/api/ipos/${editingIpo.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to update IPO');
        
        const updatedIPO = await response.json();
        setIpos(prev => prev.map(ipo => 
          ipo.id === editingIpo.id ? updatedIPO : ipo
        ));
        success('IPO updated successfully!');
      } else {
        const response = await fetch('/api/ipos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create IPO');
        
        const newIPO = await response.json();
        setIpos(prev => [...prev, newIPO]);
        success('IPO created successfully!');
      }
      
      resetForm();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (ipo: IPO) => {
    setEditingIpo(ipo);
    setFormData({
      ticker: ipo.ticker,
      name: ipo.name,
      offeringPrice: ipo.offeringPrice.toString(),
      sharesOffered: ipo.sharesOffered.toString(),
      listingDate: ipo.listingDate ? ipo.listingDate.split('T')[0] : '',
      openDate: ipo.openDate ? ipo.openDate.split('T')[0] : '',
      closeDate: ipo.closeDate ? ipo.closeDate.split('T')[0] : '',
      targetAmount: ipo.targetAmount?.toString() || '',
      raisedAmount: ipo.raisedAmount?.toString() || '',
      minInvestment: ipo.minInvestment?.toString() || '',
      maxInvestment: ipo.maxInvestment?.toString() || '',
      status: ipo.status || 'upcoming',
      sector: ipo.sector || '',
      description: ipo.description || '',
    });
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!ipoToDelete) return;

    try {
      const response = await fetch(`/api/ipos/${ipoToDelete.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete IPO');
      
      setIpos(prev => prev.filter(ipo => ipo.id !== ipoToDelete.id));
      
      if (editingIpo && editingIpo.id === ipoToDelete.id) {
        resetForm();
      }
      
      setShowDeleteDialog(false);
      setIpoToDelete(null);
      success('IPO deleted successfully!');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to delete IPO');
    }
  };

  const calculateProgress = (raised: number | undefined, target: number | undefined): number => {
    if (!raised || !target || target === 0) return 0;
    return Math.min((raised / target) * 100, 100);
  };

  const getStatusBadge = (status: string = 'upcoming') => {
    const styles = {
      upcoming: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      open: 'bg-green-500/20 text-green-400 border-green-500/30',
      closed: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      listed: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles] || styles.upcoming}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getSubscriptionIndicator = (multiplier: number | undefined) => {
    if (!multiplier) return null;

    let color = 'text-slate-400';
    let label = 'Normal';

    if (multiplier >= 10) {
      color = 'text-red-400';
      label = 'Extremely Oversubscribed';
    } else if (multiplier >= 5) {
      color = 'text-orange-400';
      label = 'Highly Oversubscribed';
    } else if (multiplier >= 2) {
      color = 'text-yellow-400';
      label = 'Oversubscribed';
    } else if (multiplier >= 1) {
      color = 'text-green-400';
      label = 'Fully Subscribed';
    } else {
      color = 'text-blue-400';
      label = 'Undersubscribed';
    }

    return (
      <div className={`flex items-center gap-1 ${color}`}>
        <TrendingUp className="w-3 h-3" />
        <span className="text-xs font-medium">{label} ({multiplier.toFixed(2)}x)</span>
      </div>
    );
  };

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number | undefined) => {
    if (value === undefined) return '-';
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const filteredIPOs = useMemo(() => {
    let filtered = filterData(ipos, {
      searchTerm: debouncedSearchTerm,
      searchFields: ['ticker', 'name', 'sector']
    });

    if (statusFilter !== 'all') {
      filtered = filtered.filter(ipo => ipo.status === statusFilter);
    }

    return filtered;
  }, [ipos, debouncedSearchTerm, statusFilter]);

  const { paginatedData, totalPages } = useMemo(() => {
    return paginateData(filteredIPOs, {
      currentPage,
      itemsPerPage,
      totalItems: filteredIPOs.length
    });
  }, [filteredIPOs, currentPage, itemsPerPage]);

  const exportHeaders = [
    { key: 'ticker' as keyof IPO, label: 'Ticker' },
    { key: 'name' as keyof IPO, label: 'Company Name' },
    { key: 'offeringPrice' as keyof IPO, label: 'Offering Price' },
    { key: 'sharesOffered' as keyof IPO, label: 'Shares Offered' },
    { key: 'listingDate' as keyof IPO, label: 'Listing Date' },
    { key: 'status' as keyof IPO, label: 'Status' },
    { key: 'sector' as keyof IPO, label: 'Sector' }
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

      {/* Add/Edit IPO Form */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-semibold text-white">
              {editingIpo ? 'Edit IPO' : 'Add IPO'}
            </h2>
          </div>
          {editingIpo && (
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
              <label htmlFor="ticker" className="block text-sm font-medium text-slate-300 mb-1">
                Ticker Symbol *
              </label>
              <input
                type="text"
                id="ticker"
                name="ticker"
                value={formData.ticker}
                onChange={(e) => {
                  e.target.value = e.target.value.toUpperCase();
                  handleInputChange(e);
                }}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.ticker ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="e.g., GOOGL"
                required
                aria-required="true"
                aria-invalid={!!formErrors.ticker}
              />
              {formErrors.ticker && (
                <p className="mt-1 text-sm text-red-400">{formErrors.ticker}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.name ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="e.g., Alphabet Inc."
                required
                aria-required="true"
              />
              {formErrors.name && (
                <p className="mt-1 text-sm text-red-400">{formErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="offeringPrice" className="block text-sm font-medium text-slate-300 mb-1">
                Offering Price ($) *
              </label>
              <input
                type="number"
                id="offeringPrice"
                name="offeringPrice"
                value={formData.offeringPrice}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.offeringPrice ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="100.00"
                step="0.01"
                min="0"
                required
                aria-required="true"
              />
              {formErrors.offeringPrice && (
                <p className="mt-1 text-sm text-red-400">{formErrors.offeringPrice}</p>
              )}
            </div>

            <div>
              <label htmlFor="sharesOffered" className="block text-sm font-medium text-slate-300 mb-1">
                Shares Offered *
              </label>
              <input
                type="number"
                id="sharesOffered"
                name="sharesOffered"
                value={formData.sharesOffered}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.sharesOffered ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="1000000"
                min="1"
                required
                aria-required="true"
              />
              {formErrors.sharesOffered && (
                <p className="mt-1 text-sm text-red-400">{formErrors.sharesOffered}</p>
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
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="e.g., Technology"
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
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                <option value="upcoming">Upcoming</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="listed">Listed</option>
              </select>
            </div>

            <div>
              <label htmlFor="openDate" className="block text-sm font-medium text-slate-300 mb-1">
                Open Date
              </label>
              <input
                type="date"
                id="openDate"
                name="openDate"
                value={formData.openDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label htmlFor="closeDate" className="block text-sm font-medium text-slate-300 mb-1">
                Close Date
              </label>
              <input
                type="date"
                id="closeDate"
                name="closeDate"
                value={formData.closeDate}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.closeDate ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
              />
              {formErrors.closeDate && (
                <p className="mt-1 text-sm text-red-400">{formErrors.closeDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="listingDate" className="block text-sm font-medium text-slate-300 mb-1">
                Listing Date *
              </label>
              <input
                type="date"
                id="listingDate"
                name="listingDate"
                value={formData.listingDate}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.listingDate ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                required
                aria-required="true"
              />
              {formErrors.listingDate && (
                <p className="mt-1 text-sm text-red-400">{formErrors.listingDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="targetAmount" className="block text-sm font-medium text-slate-300 mb-1">
                Target Amount ($)
              </label>
              <input
                type="number"
                id="targetAmount"
                name="targetAmount"
                value={formData.targetAmount}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="10000000"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label htmlFor="raisedAmount" className="block text-sm font-medium text-slate-300 mb-1">
                Raised Amount ($)
              </label>
              <input
                type="number"
                id="raisedAmount"
                name="raisedAmount"
                value={formData.raisedAmount}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.raisedAmount ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="5000000"
                min="0"
                step="0.01"
              />
              {formErrors.raisedAmount && (
                <p className="mt-1 text-sm text-red-400">{formErrors.raisedAmount}</p>
              )}
            </div>

            <div>
              <label htmlFor="minInvestment" className="block text-sm font-medium text-slate-300 mb-1">
                Min Investment ($)
              </label>
              <input
                type="number"
                id="minInvestment"
                name="minInvestment"
                value={formData.minInvestment}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="1000"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label htmlFor="maxInvestment" className="block text-sm font-medium text-slate-300 mb-1">
                Max Investment ($)
              </label>
              <input
                type="number"
                id="maxInvestment"
                name="maxInvestment"
                value={formData.maxInvestment}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-white/5 text-white rounded-lg border ${formErrors.maxInvestment ? 'border-red-400' : 'border-white/10'} focus:outline-none focus:ring-2 focus:ring-purple-600`}
                placeholder="100000"
                min="0"
                step="0.01"
              />
              {formErrors.maxInvestment && (
                <p className="mt-1 text-sm text-red-400">{formErrors.maxInvestment}</p>
              )}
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
              className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="Brief description of the IPO..."
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {editingIpo ? 'Updating IPO...' : 'Adding IPO...'}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {editingIpo ? 'Update IPO' : 'Add IPO'}
                </>
              )}
            </button>
            
            {editingIpo && (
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
          <h3 className="text-lg font-semibold text-white">IPO List</h3>
          <ExportButton 
            data={filteredIPOs} 
            filename="ipos" 
            headers={exportHeaders}
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search IPOs by ticker, company name, or sector..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              aria-label="Search IPOs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="listed">Listed</option>
          </select>
        </div>
      </div>

      {/* IPO List */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        {filteredIPOs.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="No IPOs Found"
            description={searchTerm || statusFilter !== 'all'
              ? "No IPOs match your current filters. Try adjusting your search criteria."
              : "No IPOs available. Add your first IPO above."}
            action={!searchTerm && statusFilter === 'all' ? {
              label: "Add IPO",
              onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
            } : undefined}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="py-3 px-4 text-slate-300">Ticker</th>
                    <th className="py-3 px-4 text-slate-300">Company Name</th>
                    <th className="py-3 px-4 text-slate-300">Offering Price</th>
                    <th className="py-3 px-4 text-slate-300">Shares</th>
                    <th className="py-3 px-4 text-slate-300">Progress</th>
                    <th className="py-3 px-4 text-slate-300">Listing Date</th>
                    <th className="py-3 px-4 text-slate-300">Status</th>
                    <th className="py-3 px-4 text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(ipo => {
                    const progress = calculateProgress(ipo.raisedAmount, ipo.targetAmount);
                    return (
                      <tr key={ipo.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono text-purple-300 font-medium">{ipo.ticker}</span>
                          {ipo.sector && <div className="text-xs text-slate-400">{ipo.sector}</div>}
                        </td>
                        <td className="py-3 px-4 text-white font-medium">
                          {ipo.name}
                        </td>
                        <td className="py-3 px-4 text-green-400 font-medium">
                          {formatCurrency(ipo.offeringPrice)}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {formatNumber(ipo.sharesOffered)}
                        </td>
                        <td className="py-3 px-4">
                          {ipo.targetAmount && ipo.raisedAmount !== undefined ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-400">
                                  {formatCurrency(ipo.raisedAmount)} / {formatCurrency(ipo.targetAmount)}
                                </span>
                                <span className="text-purple-400 font-medium">{progress.toFixed(0)}%</span>
                              </div>
                              <div className="w-full bg-slate-700/50 rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${progress}%` }}
                                  role="progressbar"
                                  aria-valuenow={progress}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                />
                              </div>
                              {getSubscriptionIndicator(ipo.subscriptionMultiplier)}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-slate-300">
                            <Calendar className="w-3 h-3" />
                            {formatDate(ipo.listingDate)}
                          </div>
                          {ipo.openDate && (
                            <div className="text-xs text-slate-400">Opens: {formatDate(ipo.openDate)}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {getStatusBadge(ipo.status)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedIPO(ipo);
                                setShowDetailsModal(true);
                              }}
                              className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                              title="View Details"
                              aria-label={`View details for ${ipo.ticker}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(ipo)}
                              className="p-1 text-yellow-400 hover:text-yellow-300 transition-colors"
                              title="Edit IPO"
                              aria-label={`Edit ${ipo.ticker}`}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setIpoToDelete(ipo);
                                setShowDeleteDialog(true);
                              }}
                              className="p-1 text-red-400 hover:text-red-300 transition-colors"
                              title="Delete IPO"
                              aria-label={`Delete ${ipo.ticker}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
                  totalItems={filteredIPOs.length}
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
        title={`IPO Details - ${selectedIPO?.ticker}`}
      >
        {selectedIPO && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Ticker Symbol</label>
                <div className="text-white dark:text-gray-900 font-mono font-medium">{selectedIPO.ticker}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Company Name</label>
                <div className="text-white dark:text-gray-900">{selectedIPO.name}</div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Offering Price</label>
                <div className="text-green-400 dark:text-green-600 font-bold text-lg">
                  {formatCurrency(selectedIPO.offeringPrice)}
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Shares Offered</label>
                <div className="text-white dark:text-gray-900">{formatNumber(selectedIPO.sharesOffered)}</div>
              </div>
              {selectedIPO.sector && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Sector</label>
                  <div className="text-white dark:text-gray-900">{selectedIPO.sector}</div>
                </div>
              )}
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Status</label>
                <div>{getStatusBadge(selectedIPO.status)}</div>
              </div>
              {selectedIPO.openDate && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Open Date</label>
                  <div className="text-white dark:text-gray-900">{formatDate(selectedIPO.openDate)}</div>
                </div>
              )}
              {selectedIPO.closeDate && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Close Date</label>
                  <div className="text-white dark:text-gray-900">{formatDate(selectedIPO.closeDate)}</div>
                </div>
              )}
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Listing Date</label>
                <div className="text-white dark:text-gray-900">{formatDate(selectedIPO.listingDate)}</div>
              </div>
              {selectedIPO.targetAmount !== undefined && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Target Amount</label>
                  <div className="text-white dark:text-gray-900">{formatCurrency(selectedIPO.targetAmount)}</div>
                </div>
              )}
              {selectedIPO.raisedAmount !== undefined && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Raised Amount</label>
                  <div className="text-white dark:text-gray-900">{formatCurrency(selectedIPO.raisedAmount)}</div>
                </div>
              )}
              {selectedIPO.minInvestment !== undefined && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Minimum Investment</label>
                  <div className="text-white dark:text-gray-900">{formatCurrency(selectedIPO.minInvestment)}</div>
                </div>
              )}
              {selectedIPO.maxInvestment !== undefined && (
                <div>
                  <label className="text-sm text-slate-400 dark:text-slate-500">Maximum Investment</label>
                  <div className="text-white dark:text-gray-900">{formatCurrency(selectedIPO.maxInvestment)}</div>
                </div>
              )}
            </div>

            {selectedIPO.targetAmount !== undefined && selectedIPO.raisedAmount !== undefined && (
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500 mb-2 block">Fundraising Progress</label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white dark:text-gray-900">
                      {formatCurrency(selectedIPO.raisedAmount)} / {formatCurrency(selectedIPO.targetAmount)}
                    </span>
                    <span className="text-purple-400 dark:text-purple-600 font-medium">
                      {calculateProgress(selectedIPO.raisedAmount, selectedIPO.targetAmount).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700/50 dark:bg-gray-300 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${calculateProgress(selectedIPO.raisedAmount, selectedIPO.targetAmount)}%` }}
                    />
                  </div>
                  {selectedIPO.subscriptionMultiplier && (
                    <div>{getSubscriptionIndicator(selectedIPO.subscriptionMultiplier)}</div>
                  )}
                </div>
              </div>
            )}

            {selectedIPO.description && (
              <div>
                <label className="text-sm text-slate-400 dark:text-slate-500">Description</label>
                <div className="text-white dark:text-gray-900 bg-black/25 dark:bg-gray-100 p-3 rounded-lg mt-1">
                  {selectedIPO.description}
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
          setIpoToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete IPO"
        message={ipoToDelete ? `Are you sure you want to delete ${ipoToDelete.ticker} (${ipoToDelete.name})? This action cannot be undone.` : ''}
        confirmText="Delete IPO"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
}
