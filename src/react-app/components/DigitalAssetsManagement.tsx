import { useState } from 'react';
import { Coins, Plus, Search } from 'lucide-react';
import { useDigitalAssets, type DigitalAsset } from '../hooks/useDigitalAssets';
import AssetDetailsModal from './AssetDetailsModal';

export default function DigitalAssetsManagement() {
  const { assets, isLoading, error, createAsset, investInAsset } = useDigitalAssets();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<DigitalAsset | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<DigitalAsset>>({
    asset_name: '',
    asset_symbol: '',
    asset_type: 'security_token',
    description: '',
    total_supply: 0,
    price_per_token: 0,
    minimum_investment: 1000,
    status: 'draft',
    compliance_framework: 'RegD',
    jurisdiction: 'US',
    asset_backing: 'equity',
    risk_rating: 'medium',
    launch_date: new Date().toISOString().split('T')[0],
  });

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.asset_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.asset_symbol.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || asset.status === selectedStatus;
    const matchesType = selectedType === 'all' || asset.asset_type === selectedType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const assetTypes = [...new Set(assets.map(a => a.asset_type).filter(Boolean))];
  const statuses = ['draft', 'active', 'completed', 'paused'];

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await createAsset({
      ...formData,
      campaign_name: formData.asset_name,
      target_amount: (formData.total_supply || 0) * (formData.price_per_token || 0),
    });
    
    if (success) {
      setIsCreateModalOpen(false);
      setFormData({
        asset_name: '',
        asset_symbol: '',
        asset_type: 'security_token',
        description: '',
        total_supply: 0,
        price_per_token: 0,
        minimum_investment: 1000,
        status: 'draft',
        compliance_framework: 'RegD',
        jurisdiction: 'US',
        asset_backing: 'equity',
        risk_rating: 'medium',
        launch_date: new Date().toISOString().split('T')[0],
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getRiskBadge = (risk: string) => {
    const styles = {
      low: 'bg-green-500/20 text-green-400',
      medium: 'bg-yellow-500/20 text-yellow-400',
      high: 'bg-red-500/20 text-red-400'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[risk as keyof typeof styles]}`}>
        {risk.charAt(0).toUpperCase() + risk.slice(1)} Risk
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

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Coins className="w-6 h-6 text-yellow-400" />
          <h2 className="text-xl font-bold text-white">Digital Assets Management</h2>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Asset
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{assets.length}</div>
          <div className="text-sm text-slate-400">Total Assets</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">{assets.filter(a => a.status === 'active').length}</div>
          <div className="text-sm text-slate-400">Active Assets</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-400">
            {formatCurrency(assets.reduce((sum, a) => sum + (a.raised_amount || 0), 0))}
          </div>
          <div className="text-sm text-slate-400">Total Raised</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-purple-400">{assets.reduce((sum, a) => sum + (a.investor_count || 0), 0)}</div>
          <div className="text-sm text-slate-400">Total Investors</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search assets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
        >
          <option value="all">All Status</option>
          {statuses.map(status => (
            <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
        >
          <option value="all">All Types</option>
          {assetTypes.map(type => (
            <option key={type} value={type}>{type.replace('_', ' ').toUpperCase()}</option>
          ))}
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
          <div className="animate-spin w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading digital assets...</p>
        </div>
      )}

      {/* Assets Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{asset.asset_symbol}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{asset.asset_name}</h3>
                    <p className="text-sm text-slate-400">{asset.asset_type?.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  {getStatusBadge(asset.status)}
                  {getRiskBadge(asset.risk_rating || 'medium')}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Price per Token:</span>
                  <span className="text-white">{formatCurrency(asset.price_per_token)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Total Supply:</span>
                  <span className="text-white">{asset.total_supply.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Min Investment:</span>
                  <span className="text-white">{formatCurrency(asset.minimum_investment || 0)}</span>
                </div>
                {asset.raised_amount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Raised:</span>
                    <span className="text-green-400">{formatCurrency(asset.raised_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Launch Date:</span>
                  <span className="text-white">{new Date(asset.launch_date).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setSelectedAsset(asset);
                    setIsDetailsModalOpen(true);
                  }}
                  className="flex-1 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors"
                >
                  View Details
                </button>
                <button className="flex-1 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 py-2 px-3 rounded-lg text-sm font-medium transition-colors">
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Asset Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">Create New Digital Asset</h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleCreateAsset} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Asset Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.asset_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, asset_name: e.target.value }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Symbol *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.asset_symbol}
                    onChange={(e) => setFormData(prev => ({ ...prev, asset_symbol: e.target.value.toUpperCase() }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Asset Type *
                  </label>
                  <select
                    value={formData.asset_type}
                    onChange={(e) => setFormData(prev => ({ ...prev, asset_type: e.target.value }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="security_token">Security Token</option>
                    <option value="utility_token">Utility Token</option>
                    <option value="equity_token">Equity Token</option>
                    <option value="debt_token">Debt Token</option>
                    <option value="real_estate">Real Estate Token</option>
                    <option value="commodity">Commodity Token</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Risk Rating *
                  </label>
                  <select
                    value={formData.risk_rating}
                    onChange={(e) => setFormData(prev => ({ ...prev, risk_rating: e.target.value }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="low">Low Risk</option>
                    <option value="medium">Medium Risk</option>
                    <option value="high">High Risk</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Total Supply *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.total_supply}
                    onChange={(e) => setFormData(prev => ({ ...prev, total_supply: Number(e.target.value) }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Price per Token *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    value={formData.price_per_token}
                    onChange={(e) => setFormData(prev => ({ ...prev, price_per_token: Number(e.target.value) }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Min Investment
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.minimum_investment}
                    onChange={(e) => setFormData(prev => ({ ...prev, minimum_investment: Number(e.target.value) }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Launch Date
                  </label>
                  <input
                    type="date"
                    value={formData.launch_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, launch_date: e.target.value }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'draft' | 'active' | 'completed' | 'paused' }))}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white py-3 px-4 rounded-lg font-medium transition-all"
                >
                  Create Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Asset Details Modal */}
      {selectedAsset && (
        <AssetDetailsModal
          asset={selectedAsset}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedAsset(null);
          }}
          onInvest={(assetId: number, amount: number) => {
            const quantity = amount / (selectedAsset?.price_per_token || 1);
            const pricePerToken = selectedAsset?.price_per_token || 0;
            // Call the investInAsset function from the hook
            investInAsset(assetId, quantity, pricePerToken).then(() => {
              console.log('Investment processed');
            }).catch((error: Error) => {
              console.error('Investment failed:', error);
            });
          }}
        />
      )}
    </div>
  );
}
