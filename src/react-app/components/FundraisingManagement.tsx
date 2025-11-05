import { useState, useEffect } from 'react';
import { TrendingUp, Plus, Search, DollarSign, Users } from 'lucide-react';

interface FundraisingCampaign {
  id: number;
  asset_id: number;
  campaign_name: string;
  target_amount: number;
  raised_amount: number;
  minimum_investment: number;
  maximum_investment?: number;
  start_date?: string;
  end_date?: string;
  campaign_status: 'draft' | 'active' | 'completed' | 'paused' | 'cancelled';
  investor_count: number;
  campaign_description?: string;
  marketing_materials_url?: string;
  legal_documents_url?: string;
  created_at: string;
  updated_at: string;
  // Asset info
  asset_name?: string;
  asset_symbol?: string;
  asset_type?: string;
}

export default function FundraisingManagement() {
  const [campaigns, setCampaigns] = useState<FundraisingCampaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<FundraisingCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCampaign, setSelectedCampaign] = useState<FundraisingCampaign | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    filterCampaigns();
  }, [campaigns, searchTerm, statusFilter]);

  const fetchCampaigns = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/fundraising-campaigns');
      if (!response.ok) {
        throw new Error('Failed to fetch campaigns');
      }
      const data = await response.json();
      setCampaigns(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
    } finally {
      setIsLoading(false);
    }
  };

  const filterCampaigns = () => {
    let filtered = [...campaigns];

    if (searchTerm) {
      filtered = filtered.filter(campaign => 
        campaign.campaign_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.asset_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campaign.asset_symbol?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(campaign => campaign.campaign_status === statusFilter);
    }

    setFilteredCampaigns(filtered);
  };

  const updateCampaignStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(`/api/admin/fundraising-campaigns/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ campaign_status: status }),
      });

      if (response.ok) {
        await fetchCampaigns();
      } else {
        throw new Error('Failed to update campaign');
      }
    } catch (error) {
      console.error('Error updating campaign:', error);
      alert('Failed to update campaign. Please try again.');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProgressPercentage = (raised: number, target: number) => {
    return Math.min((raised / target) * 100, 100);
  };

  const totalRaised = campaigns.reduce((sum, c) => sum + c.raised_amount, 0);
  const totalTarget = campaigns.reduce((sum, c) => sum + c.target_amount, 0);
  const activeCampaigns = campaigns.filter(c => c.campaign_status === 'active').length;
  const totalInvestors = campaigns.reduce((sum, c) => sum + c.investor_count, 0);

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="w-6 h-6 text-pink-400" />
          <h2 className="text-xl font-bold text-white">Fundraising Management</h2>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{campaigns.length}</div>
          <div className="text-sm text-slate-400">Total Campaigns</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">{activeCampaigns}</div>
          <div className="text-sm text-slate-400">Active Campaigns</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-pink-400">
            {formatCurrency(totalRaised)}
          </div>
          <div className="text-sm text-slate-400">Total Raised</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-purple-400">{totalInvestors}</div>
          <div className="text-sm text-slate-400">Total Investors</div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-black/20 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Overall Progress</h3>
          <span className="text-pink-400 font-semibold">
            {((totalRaised / totalTarget) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3 mb-4">
          <div 
            className="bg-gradient-to-r from-pink-500 to-purple-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${Math.min((totalRaised / totalTarget) * 100, 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-sm text-slate-400">
          <span>Raised: {formatCurrency(totalRaised)}</span>
          <span>Target: {formatCurrency(totalTarget)}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="paused">Paused</option>
          <option value="cancelled">Cancelled</option>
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
          <div className="animate-spin w-8 h-8 border-2 border-pink-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading campaigns...</p>
        </div>
      )}

      {/* Campaigns Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCampaigns.map((campaign) => {
            const progressPercentage = getProgressPercentage(campaign.raised_amount, campaign.target_amount);
            
            return (
              <div
                key={campaign.id}
                className="bg-black/20 rounded-xl p-6 border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-white text-lg mb-1">{campaign.campaign_name}</h3>
                    <p className="text-sm text-slate-400">
                      {campaign.asset_symbol} • {campaign.asset_type?.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(campaign.campaign_status)}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-pink-400 font-semibold">{progressPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Raised</div>
                    <div className="text-lg font-bold text-green-400">
                      {formatCurrency(campaign.raised_amount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Target</div>
                    <div className="text-lg font-bold text-white">
                      {formatCurrency(campaign.target_amount)}
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex justify-between items-center mb-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">{campaign.investor_count} investors</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">Min: {formatCurrency(campaign.minimum_investment)}</span>
                  </div>
                </div>

                {/* Date Range */}
                {(campaign.start_date || campaign.end_date) && (
                  <div className="text-xs text-slate-400 mb-4">
                    {campaign.start_date && (
                      <span>Start: {new Date(campaign.start_date).toLocaleDateString()}</span>
                    )}
                    {campaign.start_date && campaign.end_date && <span> • </span>}
                    {campaign.end_date && (
                      <span>End: {new Date(campaign.end_date).toLocaleDateString()}</span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCampaign(campaign);
                      setIsDetailsModalOpen(true);
                    }}
                    className="flex-1 bg-pink-600/20 hover:bg-pink-600/40 text-pink-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                  >
                    View Details
                  </button>
                  {campaign.campaign_status === 'draft' && (
                    <button
                      onClick={() => updateCampaignStatus(campaign.id, 'active')}
                      className="bg-green-600/20 hover:bg-green-600/40 text-green-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                    >
                      Launch
                    </button>
                  )}
                  {campaign.campaign_status === 'active' && (
                    <button
                      onClick={() => updateCampaignStatus(campaign.id, 'paused')}
                      className="bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                    >
                      Pause
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredCampaigns.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Campaigns Found</h3>
          <p className="text-slate-400">Try adjusting your search filters.</p>
        </div>
      )}

      {/* Campaign Details Modal */}
      {isDetailsModalOpen && selectedCampaign && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Campaign Details</h2>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Campaign Overview */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Campaign Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Campaign Name</label>
                    <div className="text-white font-semibold">{selectedCampaign.campaign_name}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Status</label>
                    <div>{getStatusBadge(selectedCampaign.campaign_status)}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Asset</label>
                    <div className="text-white">
                      {selectedCampaign.asset_symbol} - {selectedCampaign.asset_name}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Asset Type</label>
                    <div className="text-white">
                      {selectedCampaign.asset_type?.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Performance */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Financial Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Amount Raised</label>
                    <div className="text-2xl font-bold text-green-400">
                      {formatCurrency(selectedCampaign.raised_amount)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Target Amount</label>
                    <div className="text-2xl font-bold text-white">
                      {formatCurrency(selectedCampaign.target_amount)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Progress</label>
                    <div className="text-2xl font-bold text-pink-400">
                      {getProgressPercentage(selectedCampaign.raised_amount, selectedCampaign.target_amount).toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-pink-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${getProgressPercentage(selectedCampaign.raised_amount, selectedCampaign.target_amount)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Investment Limits */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Investment Limits</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Minimum Investment</label>
                    <div className="text-xl font-bold text-white">
                      {formatCurrency(selectedCampaign.minimum_investment)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Maximum Investment</label>
                    <div className="text-xl font-bold text-white">
                      {selectedCampaign.maximum_investment 
                        ? formatCurrency(selectedCampaign.maximum_investment)
                        : 'No limit'
                      }
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Total Investors</label>
                    <div className="text-xl font-bold text-purple-400">
                      {selectedCampaign.investor_count}
                    </div>
                  </div>
                </div>
              </div>

              {/* Campaign Timeline */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Campaign Timeline</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Start Date</label>
                    <div className="text-white">
                      {selectedCampaign.start_date 
                        ? new Date(selectedCampaign.start_date).toLocaleDateString()
                        : 'Not set'
                      }
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">End Date</label>
                    <div className="text-white">
                      {selectedCampaign.end_date 
                        ? new Date(selectedCampaign.end_date).toLocaleDateString()
                        : 'Not set'
                      }
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedCampaign.campaign_description && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Description</h3>
                  <div className="bg-black/20 rounded-lg p-4 text-slate-300">
                    {selectedCampaign.campaign_description}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
