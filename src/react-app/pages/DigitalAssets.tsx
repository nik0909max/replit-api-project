import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Coins, TrendingUp, Users, Shield } from 'lucide-react';
import Layout from '../components/Layout';
import DigitalAssetCard from '../components/DigitalAssetCard';
import AssetCreationModal from '../components/AssetCreationModal';
import InvestorOnboarding, { type InvestorData } from '../components/InvestorOnboarding';
import { useDigitalAssets } from '../hooks/useDigitalAssets';
import { useInvestor } from '../hooks/useInvestor';
import { useAuth } from '../hooks/useMochaAuth';

interface UserProfile {
  role: string;
}

interface AssetData {
  [key: string]: unknown;
}

export default function DigitalAssets() {
  const { user } = useAuth();
  const { assets, isLoading, error, createAsset, investInAsset } = useDigitalAssets();
  const { profile: investorProfile, createOrUpdateProfile } = useInvestor();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Fetch user profile to check permissions
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch('/api/users/me');
        if (response.ok) {
          const userData = await response.json();
          setUserProfile(userData.profile);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  // Check if user can create assets (admin/support or specific email)
  const canCreateAssets = user?.email === 'treuhand@stability-power-banking.com' ||
    (userProfile && ['admin', 'support'].includes(userProfile.role));

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.asset_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.asset_symbol.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || asset.asset_type === filterType;
    const matchesStatus = filterStatus === 'all' || asset.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const handleCreateAsset = async (assetData: AssetData) => {
    const success = await createAsset(assetData);
    if (success) {
      setIsCreateModalOpen(false);
    }
  };

  const handleInvest = (assetId: number) => {
    if (!investorProfile) {
      setIsOnboardingOpen(true);
      return;
    }

    // For now, open a simple investment modal
    const asset = assets.find(a => a.id === assetId);
    if (asset) {
      const quantity = prompt(`Enter quantity of ${asset.asset_symbol} tokens to purchase:`);
      if (quantity && parseFloat(quantity) > 0) {
        investInAsset(assetId, parseFloat(quantity), asset.price_per_token);
      }
    }
  };

  const handleOnboardingComplete = async (investorData: InvestorData) => {
    const success = await createOrUpdateProfile({
      ...investorData,
      investment_limit: investorData.investment_limit ?? undefined
    });
    if (success) {
      setIsOnboardingOpen(false);
    }
  };

  const assetTypes = [...new Set(assets.map(a => a.asset_type))];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Coins className="w-6 h-6 text-teal-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Digital Assets Marketplace</h1>
                <p className="text-slate-300 mt-1">
                  Discover, create, and trade tokenized investment opportunities
                </p>
              </div>
            </div>

            {canCreateAssets && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                Create Asset
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Coins className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-slate-400">Total Assets</span>
            </div>
            <div className="text-2xl font-bold text-white">{assets.length}</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Active Offerings</span>
            </div>
            <div className="text-2xl font-bold text-green-400">
              {assets.filter(a => a.status === 'active').length}
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Total Investors</span>
            </div>
            <div className="text-2xl font-bold text-purple-400">
              {assets.reduce((sum, asset) => sum + (asset.investor_count || 0), 0)}
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-slate-400">Compliance Rate</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">100%</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search assets by name or symbol..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">All Types</option>
              {assetTypes.map(type => (
                <option key={type} value={type}>
                  {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="paused">Paused</option>
            </select>

            <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white transition-colors">
              <Filter className="w-4 h-4" />
              More Filters
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl">
            <p className="font-medium">Error: {error}</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-400">Loading digital assets...</p>
          </div>
        )}

        {/* Assets Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAssets.map((asset) => (
              <DigitalAssetCard
                key={asset.id}
                asset={asset}
                onInvest={handleInvest}
                viewMode={canCreateAssets ? 'admin' : 'investor'}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredAssets.length === 0 && (
          <div className="text-center py-12">
            <Coins className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Assets Found</h3>
            <p className="text-slate-400 mb-6">
              {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your search filters.'
                : 'No digital assets have been created yet.'}
            </p>
            {canCreateAssets && !searchTerm && filterType === 'all' && filterStatus === 'all' && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105"
              >
                Create Your First Asset
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AssetCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateAsset={handleCreateAsset}
      />

      {isOnboardingOpen && (
        <InvestorOnboarding
          onComplete={handleOnboardingComplete}
          onClose={() => setIsOnboardingOpen(false)}
        />
      )}
    </Layout>
  );
}
