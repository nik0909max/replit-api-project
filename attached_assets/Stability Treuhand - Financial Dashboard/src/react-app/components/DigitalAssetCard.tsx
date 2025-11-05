import { useState } from 'react';
import { Coins, Users, Shield, Calendar, DollarSign, BarChart3, AlertCircle } from 'lucide-react';

interface DigitalAsset {
  id: number;
  asset_name: string;
  asset_symbol: string;
  asset_type: string;
  description: string;
  total_supply: number;
  current_supply: number;
  price_per_token: number;
  minimum_investment: number;
  status: 'draft' | 'active' | 'completed' | 'paused';
  compliance_framework: string;
  jurisdiction: string;
  asset_backing: string;
  risk_rating: string;
  launch_date: string;
  raised_amount?: number;
  target_amount?: number;
  investor_count?: number;
}

interface DigitalAssetCardProps {
  asset: DigitalAsset;
  onInvest?: (assetId: number) => void;
  onManage?: (assetId: number) => void;
  viewMode?: 'investor' | 'issuer' | 'admin';
}

export default function DigitalAssetCard({ asset, onInvest, onManage, viewMode = 'investor' }: DigitalAssetCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      active: 'bg-green-500/20 text-green-400 border-green-500/30',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      paused: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return colors[status as keyof typeof colors] || colors.draft;
  };

  const getRiskColor = (risk: string) => {
    const colors = {
      low: 'text-green-400',
      medium: 'text-yellow-400',
      high: 'text-red-400'
    };
    return colors[risk?.toLowerCase() as keyof typeof colors] || 'text-slate-400';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(num);
  };

  const completionPercentage = asset.raised_amount && asset.target_amount 
    ? (asset.raised_amount / asset.target_amount) * 100 
    : (asset.current_supply / asset.total_supply) * 100;

  return (
    <div className="bg-gradient-to-br from-slate-900/80 via-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-3xl p-8 border border-white/20 hover:border-white/30 transition-all duration-500 shadow-2xl shadow-black/50 hover:shadow-3xl hover:shadow-teal-500/20 hover:transform hover:scale-105 relative overflow-hidden group">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-teal-500/15 via-blue-500/10 to-transparent blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-500/15 via-pink-500/10 to-transparent blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
      
      {/* Header */}
      <div className="relative flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 bg-gradient-to-br from-teal-500/30 to-blue-600/30 rounded-2xl flex items-center justify-center border border-white/20 shadow-lg shadow-teal-500/25 group-hover:shadow-2xl group-hover:shadow-teal-500/40 transition-all duration-500">
            <Coins className="w-7 h-7 text-teal-300 drop-shadow-lg group-hover:text-white transition-colors duration-300" />
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-blue-600/20 blur-lg rounded-2xl group-hover:scale-110 transition-transform duration-500"></div>
          </div>
          <div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-white via-teal-100 to-blue-200 bg-clip-text text-transparent drop-shadow-lg group-hover:from-teal-200 group-hover:to-blue-300 transition-all duration-300">
              {asset.asset_name}
            </h3>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-teal-300 font-semibold text-sm bg-teal-500/10 px-2 py-1 rounded-full border border-teal-500/20">
                {asset.asset_symbol}
              </span>
              <span className={`px-3 py-1 text-xs font-medium rounded-full border shadow-lg ${getStatusColor(asset.status)}`}>
                {asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent drop-shadow-lg">
            {formatCurrency(asset.price_per_token)}
          </div>
          <div className="text-sm text-slate-400 opacity-80">per token</div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400">Supply</span>
          </div>
          <div className="text-sm font-semibold text-white">
            {formatNumber(asset.current_supply)}/{formatNumber(asset.total_supply)}
          </div>
        </div>

        <div className="bg-black/20 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-xs text-slate-400">Min Investment</span>
          </div>
          <div className="text-sm font-semibold text-white">
            {formatCurrency(asset.minimum_investment)}
          </div>
        </div>

        <div className="bg-black/20 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-slate-400">Investors</span>
          </div>
          <div className="text-sm font-semibold text-white">
            {asset.investor_count || 0}
          </div>
        </div>

        <div className="bg-black/20 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className={`w-4 h-4 ${getRiskColor(asset.risk_rating)}`} />
            <span className="text-xs text-slate-400">Risk</span>
          </div>
          <div className={`text-sm font-semibold ${getRiskColor(asset.risk_rating)}`}>
            {asset.risk_rating?.charAt(0).toUpperCase() + asset.risk_rating?.slice(1) || 'N/A'}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">
            {asset.raised_amount ? 'Fundraising Progress' : 'Token Distribution'}
          </span>
          <span className="text-sm text-white font-medium">
            {completionPercentage.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-teal-500 to-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${Math.min(completionPercentage, 100)}%` }}
          />
        </div>
        {asset.raised_amount && asset.target_amount && (
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>Raised: {formatCurrency(asset.raised_amount)}</span>
            <span>Target: {formatCurrency(asset.target_amount)}</span>
          </div>
        )}
      </div>

      {/* Description */}
      <div className="mb-6">
        <p className={`text-slate-300 text-sm leading-relaxed ${!isExpanded && 'line-clamp-3'}`}>
          {asset.description}
        </p>
        {asset.description && asset.description.length > 150 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-teal-400 text-sm hover:text-teal-300 mt-2 transition-colors"
          >
            {isExpanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>

      {/* Asset Details */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Asset Type:</span>
          <span className="text-white font-medium">{asset.asset_type}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Jurisdiction:</span>
          <span className="text-white font-medium">{asset.jurisdiction}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Asset Backing:</span>
          <span className="text-white font-medium">{asset.asset_backing}</span>
        </div>
        
        {asset.launch_date && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span className="text-slate-400">Launch Date:</span>
            </div>
            <span className="text-white font-medium">
              {new Date(asset.launch_date).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {/* Compliance Badge */}
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-4 h-4 text-green-400" />
        <span className="text-sm text-slate-400">Compliant with:</span>
        <span className="text-sm text-green-400 font-medium">{asset.compliance_framework}</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {viewMode === 'investor' && asset.status === 'active' && (
          <button
            onClick={() => onInvest?.(asset.id)}
            className="flex-1 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105"
          >
            Invest Now
          </button>
        )}
        
        {(viewMode === 'issuer' || viewMode === 'admin') && (
          <button
            onClick={() => onManage?.(asset.id)}
            className="flex-1 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 hover:border-purple-500/50 text-purple-400 py-3 px-4 rounded-lg font-medium transition-all"
          >
            Manage Asset
          </button>
        )}
        
        <button className="bg-slate-700 hover:bg-slate-600 text-white py-3 px-4 rounded-lg font-medium transition-colors">
          View Details
        </button>
      </div>
    </div>
  );
}
