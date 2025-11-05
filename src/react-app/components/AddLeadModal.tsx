import { useState } from 'react';
import { X, User, Mail, Phone, MapPin, DollarSign, Building2 } from 'lucide-react';
import type { Lead } from '@/shared/types';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (leadData: Omit<Lead, 'id' | 'created'>) => Promise<boolean>;
}

export default function AddLeadModal({ isOpen, onClose, onAddLead }: AddLeadModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [leadData, setLeadData] = useState({
    title: '',
    fullName: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    investment: '',
    status: 'new' as const
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Basic validation
    if (!leadData.fullName.trim() || !leadData.email.trim() || !leadData.phone.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(leadData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const success = await onAddLead(leadData);
      if (success) {
        // Reset form
        setLeadData({
          title: '',
          fullName: '',
          email: '',
          phone: '',
          location: '',
          address: '',
          investment: '',
          status: 'new'
        });
        onClose();
      } else {
        setError('Failed to create lead. Please try again.');
      }
    } catch (err) {
      setError('An error occurred while creating the lead');
      console.error('Lead creation error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setLeadData(prev => ({ ...prev, [field]: value }));
    if (error) setError(null); // Clear error when user starts typing
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-lg flex items-center justify-center z-[9999] p-4">
      <div className="bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-slate-900/95 backdrop-blur-xl rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden border border-white/20 shadow-3xl shadow-black/80 transform transition-all duration-500 ease-out scale-100 hover:scale-[1.02] relative">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-teal-500/20 via-blue-500/10 to-transparent blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-500/20 via-pink-500/10 to-transparent blur-2xl"></div>
        
        {/* Header */}
        <div className="relative flex items-center justify-between p-6 border-b border-white/20 bg-gradient-to-r from-white/5 to-white/10">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 bg-gradient-to-br from-teal-500/30 to-teal-600/30 rounded-xl flex items-center justify-center border border-white/20 shadow-lg shadow-teal-500/25">
              <User className="w-5 h-5 text-teal-300 drop-shadow-lg" />
              <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-teal-600/20 blur-lg rounded-xl"></div>
            </div>
            <div>
              <h3 className="text-lg font-bold bg-gradient-to-r from-white via-teal-100 to-blue-200 bg-clip-text text-transparent drop-shadow-lg">
                Add New Lead
              </h3>
              <p className="text-sm text-slate-300 opacity-80">Create new client lead</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="relative p-2 hover:bg-white/10 rounded-xl transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group"
          >
            <X className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto max-h-[calc(85vh-120px)]">
          <div className="p-3">
            {/* Error Display */}
            {error && (
              <div className="mb-3 p-2 bg-red-500/20 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-xs font-medium">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Basic Information */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <User className="w-3 h-3 text-teal-400" />
                  Basic Information
                </h4>
                
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Title/Position
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 w-3 h-3" />
                      <input
                        type="text"
                        value={leadData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="w-full pl-7 pr-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                        placeholder="e.g., CEO, Investor"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={leadData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className="w-full px-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-teal-400" />
                  Contact Information
                </h4>
                
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Email <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 w-3 h-3" />
                      <input
                        type="email"
                        value={leadData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full pl-7 pr-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                        placeholder="email@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Phone <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 w-3 h-3" />
                      <input
                        type="tel"
                        value={leadData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="w-full pl-7 pr-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                        placeholder="+1 (555) 123-4567"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-teal-400" />
                  Additional Details
                </h4>
                
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 w-3 h-3" />
                      <input
                        type="text"
                        value={leadData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="w-full pl-7 pr-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                        placeholder="e.g., New York, USA"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Investment Amount
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 text-slate-400 w-3 h-3" />
                      <input
                        type="text"
                        value={leadData.investment}
                        onChange={(e) => handleInputChange('investment', e.target.value)}
                        className="w-full pl-7 pr-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                        placeholder="€100,000 - €500,000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={leadData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="w-full px-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all text-sm"
                    >
                      <option value="new">New Lead</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Address
                    </label>
                    <textarea
                      value={leadData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="w-full px-2 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-transparent transition-all resize-none text-sm"
                      rows={2}
                      placeholder="Address (optional)"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-2 p-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-3 py-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all font-medium border border-white/10 hover:border-white/20 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 px-3 py-1.5 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white rounded-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-1">
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating...
              </span>
            ) : (
              'Create Lead'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
