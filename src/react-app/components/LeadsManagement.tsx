import { useState } from 'react';
import * as React from 'react';
import { Users, Download, Filter, Mail, Phone, MapPin, Euro, Calendar, UserPlus, RefreshCw } from 'lucide-react';
import { useLeads } from '../hooks/useLeads';
import { useLanguage } from '../hooks/useLanguage';
import AddLeadModal from './AddLeadModal';
import type { Lead } from '@/shared/types';

export default function LeadsManagement() {
  const { leads, isLoading, error, addLead, updateLeadStatus, refetch } = useLeads();
  const { t } = useLanguage();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const filters = [
    { id: 'all', label: t('leads.allLeads'), count: leads.length },
    { id: 'new', label: t('leads.new'), count: leads.filter(l => l.status === 'new').length },
    { id: 'contacted', label: t('leads.contacted'), count: leads.filter(l => l.status === 'contacted').length },
    { id: 'qualified', label: t('leads.qualified'), count: leads.filter(l => l.status === 'qualified').length }
  ];

  // Update filtered leads when leads or filter changes
  React.useEffect(() => {
    console.log('Updating filtered leads - total leads:', leads.length, 'selected filter:', selectedFilter);
    if (selectedFilter === 'all') {
      setFilteredLeads(leads);
    } else {
      setFilteredLeads(leads.filter(lead => lead.status === selectedFilter));
    }
  }, [leads, selectedFilter]);

  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    if (filterId === 'all') {
      setFilteredLeads(leads);
    } else {
      setFilteredLeads(leads.filter(lead => lead.status === filterId));
    }
  };

  const handleAddLead = async (leadData: Omit<Lead, 'id' | 'created'>) => {
    try {
      console.log('Starting to add lead:', leadData);
      const success = await addLead(leadData);
      console.log('Add lead result:', success);
      if (success) {
        setIsAddModalOpen(false);
        // Force refresh of leads data after successful creation
        console.log('Lead created successfully, refreshing data...');
        await refetch();
      }
      return success;
    } catch (error) {
      console.error('Error adding lead:', error);
      return false;
    }
  };

  const handleStatusUpdate = async (leadId: string, newStatus: 'new' | 'contacted' | 'qualified') => {
    await updateLeadStatus(leadId, newStatus);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      new: 'bg-red-500/20 text-red-400 border-red-500/30',
      contacted: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      qualified: 'bg-green-500/20 text-green-400 border-green-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {t(`leads.${status}`)}
      </span>
    );
  };

  const totalPotential = leads.reduce((sum, lead) => {
    const amount = parseFloat(lead.investment?.replace(/[€',. ]/g, '') || '0');
    return sum + amount;
  }, 0);

  return (
    <div className="bg-gradient-to-br from-slate-900/70 via-slate-800/50 to-slate-900/70 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl shadow-black/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-500/10 via-purple-500/5 to-transparent blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-teal-500/10 via-blue-500/5 to-transparent blur-3xl"></div>
      
      {/* Header */}
      <div className="relative flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="relative p-3 bg-gradient-to-br from-teal-500/20 to-blue-600/20 rounded-2xl border border-white/10 shadow-lg shadow-teal-500/25">
            <Users className="w-7 h-7 text-teal-300 drop-shadow-lg" />
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-blue-600/10 blur-xl rounded-2xl"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-blue-100 to-teal-200 bg-clip-text text-transparent drop-shadow-lg">
              {t('leads.management')}
            </h2>
            <p className="text-slate-300 text-sm opacity-80 mt-1">{t('leads.description')}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={refetch}
            className="relative p-3 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-xl transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group"
            disabled={isLoading}
          >
            <RefreshCw className={`w-5 h-5 text-slate-300 group-hover:text-white transition-colors ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button className="relative p-3 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-xl transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group">
            <Download className="w-5 h-5 text-slate-300 group-hover:text-white transition-colors" />
          </button>
          <button className="relative p-3 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-xl transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group">
            <Filter className="w-5 h-5 text-slate-300 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="relative bg-gradient-to-br from-black/30 via-black/20 to-black/30 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-white/10 shadow-xl shadow-black/50">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/20 to-transparent blur-xl"></div>
        
        <div className="relative flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent drop-shadow-lg mb-2">
              {t('leads.overview')}
            </h3>
            <p className="text-sm text-slate-300 opacity-80">{t('leads.potentialClients', { count: leads.length.toString() })}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 px-4 py-2 rounded-full text-sm font-semibold border border-purple-500/30 shadow-lg shadow-purple-500/25">
            {t('leads.newToday', { count: leads.filter(l => {
              const today = new Date().toDateString();
              const leadDate = new Date(l.created).toDateString();
              return today === leadDate;
            }).length.toString() })}
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-4 border border-white/10 shadow-lg backdrop-blur-sm">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent drop-shadow-lg mb-2">
              {leads.filter(l => l.status === 'new').length}
            </div>
            <div className="text-xs text-slate-300 font-medium">{t('leads.newLeads')}</div>
          </div>
          <div className="text-center bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-4 border border-white/10 shadow-lg backdrop-blur-sm">
            <div className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent drop-shadow-lg mb-2">
              {leads.filter(l => l.status === 'contacted').length}
            </div>
            <div className="text-xs text-slate-300 font-medium">{t('leads.contacted')}</div>
          </div>
          <div className="text-center bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-4 border border-white/10 shadow-lg backdrop-blur-sm">
            <div className="text-2xl font-bold bg-gradient-to-r from-green-400 to-green-200 bg-clip-text text-transparent drop-shadow-lg mb-2">
              {leads.filter(l => l.status === 'qualified').length}
            </div>
            <div className="text-xs text-slate-300 font-medium">{t('leads.qualified')}</div>
          </div>
          <div className="text-center bg-gradient-to-br from-white/5 to-white/10 rounded-xl p-4 border border-white/10 shadow-lg backdrop-blur-sm">
            <div className="text-2xl font-bold bg-gradient-to-r from-teal-400 to-teal-200 bg-clip-text text-transparent drop-shadow-lg mb-2">
              €{(totalPotential / 1000000).toFixed(1)}M
            </div>
            <div className="text-xs text-slate-300 font-medium">{t('leads.potential')}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="relative flex flex-wrap gap-4 mb-8">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => handleFilterChange(filter.id)}
            className={`relative px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 border shadow-lg overflow-hidden group ${
              selectedFilter === filter.id
                ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 text-white border-white/20 shadow-2xl shadow-blue-500/30 transform scale-105'
                : 'bg-gradient-to-r from-white/5 to-white/10 text-slate-300 border-white/10 hover:from-white/10 hover:to-white/15 hover:text-white hover:shadow-xl hover:shadow-white/10 hover:transform hover:scale-105'
            }`}
          >
            <span className="relative z-10">{filter.label} ({filter.count})</span>
            {selectedFilter === filter.id && (
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-blue-600/20 blur-xl"></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-medium">{t('common.error')}: {error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">{t('leads.loading')}</p>
        </div>
      )}

      {/* Leads Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="relative bg-gradient-to-br from-black/30 via-black/20 to-black/30 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-500 hover:transform hover:scale-105 shadow-xl shadow-black/50 hover:shadow-2xl hover:shadow-teal-500/20 group overflow-hidden"
            >
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-teal-500/20 to-transparent blur-xl group-hover:scale-110 transition-transform duration-500"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-blue-500/20 to-transparent blur-xl group-hover:scale-110 transition-transform duration-500"></div>
              
              {/* Header */}
              <div className="relative flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h3 className="text-lg font-bold bg-gradient-to-r from-white via-teal-100 to-blue-200 bg-clip-text text-transparent drop-shadow-lg group-hover:from-teal-200 group-hover:to-blue-300 transition-all duration-300">
                    {lead.fullName}
                  </h3>
                  <p className="text-sm text-teal-300 uppercase tracking-wider font-semibold mt-1 bg-teal-500/10 px-2 py-1 rounded-full border border-teal-500/20 inline-block">
                    {lead.title || t('leads.potentialClient')}
                  </p>
                </div>
                <div className="ml-3">
                  {getStatusBadge(lead.status)}
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Mail className="w-4 h-4 text-teal-400" />
                  <span className="truncate">{lead.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Phone className="w-4 h-4 text-teal-400" />
                  <span>{lead.phone}</span>
                </div>
                {lead.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <MapPin className="w-4 h-4 text-teal-400" />
                    <span className="truncate">{lead.location}</span>
                  </div>
                )}
              </div>

              {/* Investment & Date */}
              <div className="space-y-2 mb-4">
                {lead.investment && (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Euro className="w-4 h-4 text-teal-400" />
                    <span>{t('leads.investment')}: {lead.investment}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Calendar className="w-4 h-4 text-teal-400" />
                  <span className="truncate">{lead.created}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button 
                  onClick={() => handleStatusUpdate(lead.id, lead.status === 'new' ? 'contacted' : lead.status === 'contacted' ? 'qualified' : 'new')}
                  className="flex-1 bg-blue-600/50 hover:bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                >
                  {lead.status === 'new' ? t('leads.contact') : lead.status === 'contacted' ? t('leads.qualify') : t('leads.reset')}
                </button>
                <button className="flex-1 bg-teal-600/20 hover:bg-teal-600/40 text-teal-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors">
                  {t('leads.followUp')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add New Lead Button */}
      <div className="relative mt-8 text-center">
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="relative inline-flex items-center gap-3 bg-gradient-to-r from-teal-500 via-blue-600 to-purple-600 hover:from-teal-600 hover:via-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-110 shadow-2xl shadow-teal-500/30 hover:shadow-3xl hover:shadow-teal-500/50 border border-white/20 overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 via-blue-600/20 to-purple-600/20 blur-xl group-hover:scale-110 transition-transform duration-500"></div>
          <UserPlus className="relative w-6 h-6 drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />
          <span className="relative drop-shadow-lg">{t('leads.addNew')}</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 skew-x-12"></div>
        </button>
      </div>

      {/* Add Lead Modal */}
      <AddLeadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddLead={handleAddLead}
      />
    </div>
  );
}
