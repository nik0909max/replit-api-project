import { useState, useEffect } from 'react';
import { TrendingUp, Trash2, Edit, Plus, AlertCircle } from 'lucide-react';

interface IPO {
  id: number;
  ticker: string;
  name: string;
  offeringPrice: number;
  sharesOffered: number;
  listingDate: string;
}

export default function IPOManagement() {
  const [ipos, setIpos] = useState<IPO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    ticker: '',
    name: '',
    offeringPrice: '',
    sharesOffered: '',
    listingDate: '',
  });
  
  const [editingIpo, setEditingIpo] = useState<IPO | null>(null);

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
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch IPOs');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      ticker: '',
      name: '',
      offeringPrice: '',
      sharesOffered: '',
      listingDate: '',
    });
    setEditingIpo(null);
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
        ticker: formData.ticker,
        name: formData.name,
        offeringPrice: parseFloat(formData.offeringPrice),
        sharesOffered: parseInt(formData.sharesOffered),
        listingDate: formData.listingDate,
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
        showSuccess('IPO updated successfully!');
      } else {
        const response = await fetch('/api/ipos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) throw new Error('Failed to create IPO');
        
        const newIPO = await response.json();
        setIpos(prev => [...prev, newIPO]);
        showSuccess('IPO created successfully!');
      }
      
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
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
    });
    setError(null);
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this IPO? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/ipos/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete IPO');
      
      setIpos(prev => prev.filter(ipo => ipo.id !== id));
      
      // Clear edit mode if the deleted IPO was being edited
      if (editingIpo && editingIpo.id === id) {
        handleCancelEdit();
      }
      
      showSuccess('IPO deleted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete IPO');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading IPOs...</p>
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
            <p className="text-red-400">{error}</p>
          </div>
        </div>
      )}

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
              onClick={handleCancelEdit}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ticker" className="block text-sm font-medium text-slate-300 mb-1">
                Ticker Symbol *
              </label>
              <input
                type="text"
                id="ticker"
                name="ticker"
                value={formData.ticker}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="e.g., GOOGL"
                required
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="e.g., Alphabet Inc."
                required
              />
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
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="100.00"
                step="0.01"
                min="0"
                required
              />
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
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="1000000"
                min="1"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="listingDate" className="block text-sm font-medium text-slate-300 mb-1">
                Listing Date *
              </label>
              <input
                type="date"
                id="listingDate"
                name="listingDate"
                value={formData.listingDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-white/5 text-white rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                onClick={handleCancelEdit}
                className="px-6 py-2 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* IPO List */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">IPO List</h2>
          <span className="text-sm text-slate-400">{ipos.length} IPOs</span>
        </div>

        {ipos.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">No IPOs available. Add your first IPO above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-3 px-4 text-slate-300">Ticker</th>
                  <th className="py-3 px-4 text-slate-300">Company Name</th>
                  <th className="py-3 px-4 text-slate-300">Offering Price</th>
                  <th className="py-3 px-4 text-slate-300">Shares Offered</th>
                  <th className="py-3 px-4 text-slate-300">Listing Date</th>
                  <th className="py-3 px-4 text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {ipos.map(ipo => (
                  <tr key={ipo.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono text-purple-300 font-medium">{ipo.ticker}</span>
                    </td>
                    <td className="py-3 px-4 text-white font-medium">
                      {ipo.name}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatCurrency(ipo.offeringPrice)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatNumber(ipo.sharesOffered)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {formatDate(ipo.listingDate)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(ipo)}
                          className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
                          title="Edit IPO"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ipo.id)}
                          className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          title="Delete IPO"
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
