import { useState } from 'react';
import { Wallet, TrendingUp, ArrowUp, ArrowDown, PieChart, Calendar, Users } from 'lucide-react';
import Layout from '../components/Layout';
import { useInvestor } from '../hooks/useInvestor';
import DigitalAssetCard from '../components/DigitalAssetCard';
import { useDigitalAssets } from '../hooks/useDigitalAssets';

export default function InvestorPortal() {
  const { 
    profile, 
    holdings, 
    totalPortfolioValue, 
    totalGainLoss, 
    isLoading 
  } = useInvestor();
  
  const { assets } = useDigitalAssets();
  const [selectedTab, setSelectedTab] = useState('portfolio');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const gainLossPercentage = totalPortfolioValue > 0 
    ? (totalGainLoss / (totalPortfolioValue - totalGainLoss)) * 100 
    : 0;

  const recommendedAssets = assets
    .filter(asset => asset.status === 'active')
    .filter(asset => {
      if (!profile) return true;
      
      // Filter based on investor type and risk tolerance
      if (profile.investor_type === 'retail' && asset.minimum_investment > 10000) {
        return false;
      }
      
      if (profile.risk_tolerance === 'conservative' && asset.risk_rating === 'high') {
        return false;
      }
      
      if (profile.risk_tolerance === 'aggressive' && asset.risk_rating === 'low') {
        return false;
      }
      
      return true;
    })
    .slice(0, 3);

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading your portfolio...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <Wallet className="w-6 h-6 text-teal-400" />
            <h1 className="text-2xl font-bold text-white">Investor Portal</h1>
          </div>
          
          {profile ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300">
                  Welcome back! Your investment portfolio overview and opportunities.
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                    {profile.investor_type.charAt(0).toUpperCase() + profile.investor_type.slice(1)} Investor
                  </span>
                  <span className="text-slate-400">
                    Risk Tolerance: {profile.risk_tolerance.charAt(0).toUpperCase() + profile.risk_tolerance.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
              <p className="text-yellow-400 font-medium mb-2">Complete Your Investor Profile</p>
              <p className="text-slate-300 text-sm">
                To access personalized investment recommendations and higher limits, please complete your investor onboarding.
              </p>
            </div>
          )}
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Wallet className="w-5 h-5 text-blue-400" />
              <span className="text-sm text-slate-400">Portfolio Value</span>
            </div>
            <div className="text-2xl font-bold text-white mb-2">
              {formatCurrency(totalPortfolioValue)}
            </div>
            <div className={`flex items-center gap-1 text-sm ${totalGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalGainLoss >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
              {formatCurrency(Math.abs(totalGainLoss))} ({Math.abs(gainLossPercentage).toFixed(2)}%)
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <PieChart className="w-5 h-5 text-green-400" />
              <span className="text-sm text-slate-400">Total Holdings</span>
            </div>
            <div className="text-2xl font-bold text-white mb-2">{holdings.length}</div>
            <div className="text-sm text-slate-400">
              {new Set(holdings.map(h => h.asset_id)).size} different assets
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-slate-400">Avg. Purchase Price</span>
            </div>
            <div className="text-2xl font-bold text-white mb-2">
              {holdings.length > 0 
                ? formatCurrency(holdings.reduce((sum, h) => sum + h.purchase_price, 0) / holdings.length)
                : '$0.00'}
            </div>
            <div className="text-sm text-slate-400">across all holdings</div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-slate-400">Avg. Hold Time</span>
            </div>
            <div className="text-2xl font-bold text-white mb-2">
              {holdings.length > 0 
                ? Math.round(holdings.reduce((sum, h) => {
                    const holdTime = Date.now() - new Date(h.purchase_date).getTime();
                    return sum + (holdTime / (1000 * 60 * 60 * 24));
                  }, 0) / holdings.length)
                : 0} days
            </div>
            <div className="text-sm text-slate-400">average holding period</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl border border-white/10">
          <div className="flex border-b border-white/10">
            <button
              onClick={() => setSelectedTab('portfolio')}
              className={`px-6 py-4 font-medium transition-colors ${
                selectedTab === 'portfolio' 
                  ? 'text-teal-400 border-b-2 border-teal-400' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              My Holdings
            </button>
            <button
              onClick={() => setSelectedTab('opportunities')}
              className={`px-6 py-4 font-medium transition-colors ${
                selectedTab === 'opportunities' 
                  ? 'text-teal-400 border-b-2 border-teal-400' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Recommended for You
            </button>
          </div>

          <div className="p-6">
            {selectedTab === 'portfolio' && (
              <div>
                {holdings.length > 0 ? (
                  <div className="space-y-4">
                    {holdings.map((holding) => {
                      const currentValue = holding.quantity * holding.current_price;
                      const purchaseValue = holding.quantity * holding.purchase_price;
                      const gainLoss = currentValue - purchaseValue;
                      const gainLossPercent = (gainLoss / purchaseValue) * 100;

                      return (
                        <div key={holding.id} className="bg-black/20 rounded-xl p-5 border border-white/5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-blue-600 rounded-xl flex items-center justify-center">
                                <span className="text-white font-bold text-sm">{holding.asset_symbol}</span>
                              </div>
                              <div>
                                <h3 className="font-semibold text-white">{holding.asset_name}</h3>
                                <p className="text-sm text-slate-400">
                                  {holding.quantity.toLocaleString()} tokens @ {formatCurrency(holding.purchase_price)}
                                </p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="text-lg font-bold text-white">
                                {formatCurrency(currentValue)}
                              </div>
                              <div className={`flex items-center gap-1 text-sm justify-end ${
                                gainLoss >= 0 ? 'text-green-400' : 'text-red-400'
                              }`}>
                                {gainLoss >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                                {formatCurrency(Math.abs(gainLoss))} ({Math.abs(gainLossPercent).toFixed(2)}%)
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <PieChart className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Holdings Yet</h3>
                    <p className="text-slate-400 mb-4">
                      Start building your portfolio by investing in digital assets.
                    </p>
                    <button
                      onClick={() => setSelectedTab('opportunities')}
                      className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all"
                    >
                      Explore Opportunities
                    </button>
                  </div>
                )}
              </div>
            )}

            {selectedTab === 'opportunities' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-2">Recommended for You</h3>
                  <p className="text-slate-400">
                    Based on your investor profile and risk tolerance, here are some suitable investment opportunities.
                  </p>
                </div>

                {recommendedAssets.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {recommendedAssets.map((asset) => (
                      <DigitalAssetCard
                        key={asset.id}
                        asset={asset}
                        viewMode="investor"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Recommendations Available</h3>
                    <p className="text-slate-400">
                      Complete your investor profile to receive personalized investment recommendations.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
