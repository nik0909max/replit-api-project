import { useState } from 'react';
import { X, Shield, TrendingUp, DollarSign, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { DigitalAsset } from '../hooks/useDigitalAssets';

interface AssetDetailsModalProps {
  asset: DigitalAsset;
  isOpen: boolean;
  onClose: () => void;
  onInvest?: (assetId: number, amount: number) => void;
}

export default function AssetDetailsModal({ asset, isOpen, onClose, onInvest }: AssetDetailsModalProps) {
  const [investmentAmount, setInvestmentAmount] = useState(asset.minimum_investment || 1000);
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'compliance' | 'performance'>('overview');

  if (!isOpen) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const getAssetSpecificDetails = () => {
    if (asset.asset_name.includes('Real Estate')) {
      return {
        type: 'Real Estate Token',
        details: {
          'Property Type': 'Mixed-use Commercial',
          'Location': 'Prime downtown financial district',
          'Total Square Footage': '2.5M sq ft',
          'Occupancy Rate': '94%',
          'Annual Rental Income': '$180M',
          'Property Valuation': '$2.8B',
          'Tenant Quality': 'Investment Grade (AAA-BBB)',
          'Lease Term Average': '12 years',
          'Cap Rate': '6.2%',
          'Expected Annual Dividend': '5.8%'
        },
        riskFactors: [
          'Real estate market volatility',
          'Interest rate sensitivity',
          'Regulatory changes in property law',
          'Economic downturns affecting commercial demand'
        ],
        documents: [
          { name: 'Property Appraisal Report', url: '#', date: '2024-01-15' },
          { name: 'Environmental Assessment', url: '#', date: '2024-01-10' },
          { name: 'Tenant Lease Agreements', url: '#', date: '2024-02-01' },
          { name: 'Insurance Documentation', url: '#', date: '2024-01-20' }
        ]
      };
    } else if (asset.asset_name.includes('Green Energy')) {
      return {
        type: 'Green Energy Bond',
        details: {
          'Project Type': 'Solar & Wind Energy Portfolio',
          'Total Capacity': '500 MW',
          'Energy Output': '1.2 TWh annually',
          'CO2 Reduction': '600,000 tons/year',
          'Project Locations': '15 sites across North America',
          'Power Purchase Agreements': '20-year terms with utilities',
          'Bond Rating': 'A+ (S&P)',
          'Coupon Rate': '4.5%',
          'Green Certification': 'Climate Bonds Standard',
          'Expected Annual Return': '4.8%'
        },
        riskFactors: [
          'Weather dependency for energy generation',
          'Regulatory changes in renewable energy policy',
          'Technology obsolescence risk',
          'Grid connection and transmission risks'
        ],
        documents: [
          { name: 'Environmental Impact Assessment', url: '#', date: '2024-01-12' },
          { name: 'Green Bond Framework', url: '#', date: '2024-01-08' },
          { name: 'Engineering Reports', url: '#', date: '2024-01-25' },
          { name: 'Power Purchase Agreements', url: '#', date: '2024-02-03' }
        ]
      };
    }
    return null;
  };

  const specificDetails = getAssetSpecificDetails();

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'details', label: 'Asset Details', icon: FileText },
    { id: 'compliance', label: 'Compliance', icon: Shield },
    { id: 'performance', label: 'Performance', icon: DollarSign }
  ] as const;

  const handleInvest = () => {
    if (onInvest) {
      onInvest(asset.id, investmentAmount);
    }
  };

  const progressPercentage = asset.target_amount ? 
    Math.min((asset.raised_amount || 0) / asset.target_amount * 100, 100) : 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-white/10 w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-slate-800 to-slate-700 p-6 border-b border-white/10">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">{asset.asset_symbol}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">{asset.asset_name}</h2>
                <p className="text-slate-300">{specificDetails?.type || asset.asset_type?.replace('_', ' ')}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                    asset.status === 'active' 
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  }`}>
                    {asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
                  </span>
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {asset.risk_rating?.charAt(0).toUpperCase() + asset.risk_rating?.slice(1)} Risk
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-white/10">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'overview' && (
            <div className="p-6 space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-2xl p-4 border border-blue-500/20">
                  <div className="text-2xl font-bold text-blue-400">{formatCurrency(asset.price_per_token)}</div>
                  <div className="text-sm text-blue-300">Price per Token</div>
                </div>
                <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-2xl p-4 border border-green-500/20">
                  <div className="text-2xl font-bold text-green-400">{asset.total_supply.toLocaleString()}</div>
                  <div className="text-sm text-green-300">Total Supply</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-2xl p-4 border border-purple-500/20">
                  <div className="text-2xl font-bold text-purple-400">{formatCurrency(asset.minimum_investment || 0)}</div>
                  <div className="text-sm text-purple-300">Minimum Investment</div>
                </div>
              </div>

              {/* Fundraising Progress */}
              {asset.target_amount && (
                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">Fundraising Progress</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Raised</span>
                      <span className="text-white">{formatCurrency(asset.raised_amount || 0)} of {formatCurrency(asset.target_amount)}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">{formatPercentage(progressPercentage)} Complete</span>
                      <span className="text-slate-400">{asset.investor_count || 0} Investors</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4">Asset Description</h3>
                <p className="text-slate-300 leading-relaxed">
                  {asset.description || `${asset.asset_name} represents a tokenized investment opportunity in ${specificDetails?.type || 'digital assets'}. This offering provides investors with exposure to institutional-grade assets through blockchain technology, ensuring transparency, liquidity, and fractional ownership capabilities.`}
                </p>
              </div>

              {/* Investment Section */}
              <div className="bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-2xl p-6 border border-blue-500/20">
                <h3 className="text-lg font-semibold text-white mb-4">Investment Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Minimum Investment:</span>
                      <span className="text-white">{formatCurrency(asset.minimum_investment || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Launch Date:</span>
                      <span className="text-white">{new Date(asset.launch_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Jurisdiction:</span>
                      <span className="text-white">{asset.jurisdiction}</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Investment Amount</label>
                      <input
                        type="number"
                        min={asset.minimum_investment || 1000}
                        step="1000"
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                        className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <button
                      onClick={handleInvest}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105"
                    >
                      Invest {formatCurrency(investmentAmount)}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'details' && specificDetails && (
            <div className="p-6 space-y-6">
              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4">Asset Specifications</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(specificDetails.details).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-white/5">
                      <span className="text-slate-400">{key}:</span>
                      <span className="text-white font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  Risk Factors
                </h3>
                <ul className="space-y-2">
                  {specificDetails.riskFactors.map((risk, index) => (
                    <li key={index} className="flex items-start gap-2 text-slate-300">
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 flex-shrink-0" />
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  Documentation
                </h3>
                <div className="space-y-3">
                  {specificDetails.documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div>
                        <div className="text-white font-medium">{doc.name}</div>
                        <div className="text-sm text-slate-400">Updated: {new Date(doc.date).toLocaleDateString()}</div>
                      </div>
                      <button className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                        View Document
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'compliance' && (
            <div className="p-6 space-y-6">
              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  Regulatory Compliance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">SEC Registration:</span>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-green-400">Compliant</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">KYC/AML:</span>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-green-400">Verified</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Tax Compliance:</span>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-green-400">Up to Date</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Framework:</span>
                      <span className="text-white">{asset.compliance_framework}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Jurisdiction:</span>
                      <span className="text-white">{asset.jurisdiction}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Asset Backing:</span>
                      <span className="text-white">{asset.asset_backing}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4">Legal Structure</h3>
                <div className="space-y-4 text-slate-300">
                  <p>This digital asset is structured as a security token under Regulation D, offering qualified investors access to institutional-grade assets through compliant blockchain technology.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="text-white font-medium mb-2">Investor Protection</h4>
                      <ul className="space-y-1">
                        <li>• SIPC insurance coverage</li>
                        <li>• Segregated asset custody</li>
                        <li>• Third-party audits</li>
                        <li>• Regulatory oversight</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-white font-medium mb-2">Compliance Monitoring</h4>
                      <ul className="space-y-1">
                        <li>• Continuous compliance monitoring</li>
                        <li>• Regular compliance reporting</li>
                        <li>• Independent compliance officer</li>
                        <li>• Audit trail maintenance</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-2xl p-4 border border-green-500/20">
                  <div className="text-2xl font-bold text-green-400">
                    {specificDetails?.type.includes('Real Estate') ? '5.8%' : '4.8%'}
                  </div>
                  <div className="text-sm text-green-300">Expected Annual Return</div>
                </div>
                <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-2xl p-4 border border-blue-500/20">
                  <div className="text-2xl font-bold text-blue-400">
                    {specificDetails?.type.includes('Real Estate') ? '6.2%' : '4.5%'}
                  </div>
                  <div className="text-sm text-blue-300">
                    {specificDetails?.type.includes('Real Estate') ? 'Cap Rate' : 'Coupon Rate'}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-2xl p-4 border border-purple-500/20">
                  <div className="text-2xl font-bold text-purple-400">A+</div>
                  <div className="text-sm text-purple-300">Credit Rating</div>
                </div>
              </div>

              <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold text-white mb-4">Performance Metrics</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-white font-medium">Historical Performance</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-400">1 Year Return:</span>
                        <span className="text-green-400">+12.3%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">3 Year Return:</span>
                        <span className="text-green-400">+8.7%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">5 Year Return:</span>
                        <span className="text-green-400">+7.2%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Volatility:</span>
                        <span className="text-white">4.2%</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-white font-medium">Yield Information</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Current Yield:</span>
                        <span className="text-white">
                          {specificDetails?.type.includes('Real Estate') ? '5.8%' : '4.8%'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Distribution Frequency:</span>
                        <span className="text-white">Quarterly</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Last Distribution:</span>
                        <span className="text-white">$2.45 per token</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Next Distribution:</span>
                        <span className="text-white">Mar 31, 2024</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {specificDetails?.type.includes('Green Energy') && (
                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">Environmental Impact</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                      <div className="text-2xl font-bold text-green-400">600,000</div>
                      <div className="text-sm text-green-300">Tons CO2 Reduced/Year</div>
                    </div>
                    <div className="text-center p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                      <div className="text-2xl font-bold text-blue-400">1.2 TWh</div>
                      <div className="text-sm text-blue-300">Clean Energy/Year</div>
                    </div>
                    <div className="text-center p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
                      <div className="text-2xl font-bold text-purple-400">500 MW</div>
                      <div className="text-sm text-purple-300">Total Capacity</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 p-6 bg-slate-800/50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-slate-400">
              Last Updated: {new Date(asset.updated_at).toLocaleDateString()}
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleInvest}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-lg font-medium transition-all"
              >
                Invest Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
