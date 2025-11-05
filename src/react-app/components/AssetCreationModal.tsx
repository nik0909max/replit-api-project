import { useState } from 'react';
import { X, Coins, FileText, Shield, DollarSign, AlertTriangle } from 'lucide-react';

interface AssetCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateAsset: (assetData: Record<string, unknown>) => void;
}

export default function AssetCreationModal({ isOpen, onClose, onCreateAsset }: AssetCreationModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Information
    asset_name: '',
    asset_symbol: '',
    asset_type: 'equity',
    description: '',
    
    // Financial Details
    total_supply: '',
    price_per_token: '',
    minimum_investment: '',
    target_amount: '',
    
    // Legal & Compliance
    compliance_framework: 'SEC_REGULATION_D',
    jurisdiction: 'United States',
    asset_backing: '',
    risk_rating: 'medium',
    
    // Timeline
    launch_date: '',
    maturity_date: '',
    
    // Campaign Details
    campaign_name: '',
    campaign_description: '',
    marketing_materials_url: '',
    legal_documents_url: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep = (stepNumber: number) => {
    const newErrors: Record<string, string> = {};
    
    switch (stepNumber) {
      case 1:
        if (!formData.asset_name.trim()) newErrors.asset_name = 'Asset name is required';
        if (!formData.asset_symbol.trim()) newErrors.asset_symbol = 'Asset symbol is required';
        if (formData.asset_symbol.length > 10) newErrors.asset_symbol = 'Symbol must be 10 characters or less';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        break;
        
      case 2:
        if (!formData.total_supply || parseFloat(formData.total_supply) <= 0) {
          newErrors.total_supply = 'Valid total supply is required';
        }
        if (!formData.price_per_token || parseFloat(formData.price_per_token) <= 0) {
          newErrors.price_per_token = 'Valid price per token is required';
        }
        if (!formData.minimum_investment || parseFloat(formData.minimum_investment) <= 0) {
          newErrors.minimum_investment = 'Valid minimum investment is required';
        }
        break;
        
      case 3:
        if (!formData.asset_backing.trim()) newErrors.asset_backing = 'Asset backing description is required';
        if (!formData.launch_date) newErrors.launch_date = 'Launch date is required';
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateStep(step)) {
      // Prepare asset data
      const assetData = {
        ...formData,
        total_supply: parseFloat(formData.total_supply),
        price_per_token: parseFloat(formData.price_per_token),
        minimum_investment: parseFloat(formData.minimum_investment),
        target_amount: formData.target_amount ? parseFloat(formData.target_amount) : undefined,
        status: 'draft'
      };
      
      onCreateAsset(assetData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      asset_name: '',
      asset_symbol: '',
      asset_type: 'equity',
      description: '',
      total_supply: '',
      price_per_token: '',
      minimum_investment: '',
      target_amount: '',
      compliance_framework: 'SEC_REGULATION_D',
      jurisdiction: 'United States',
      asset_backing: '',
      risk_rating: 'medium',
      launch_date: '',
      maturity_date: '',
      campaign_name: '',
      campaign_description: '',
      marketing_materials_url: '',
      legal_documents_url: ''
    });
    setErrors({});
    setStep(1);
    onClose();
  };

  if (!isOpen) return null;

  const steps = [
    { number: 1, title: 'Basic Information', icon: FileText },
    { number: 2, title: 'Financial Details', icon: DollarSign },
    { number: 3, title: 'Legal & Launch', icon: Shield }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500/20 rounded-lg">
              <Coins className="w-6 h-6 text-teal-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Create Digital Asset</h2>
              <p className="text-sm text-slate-400">Define and launch your tokenized asset</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            {steps.map((stepInfo) => {
              const Icon = stepInfo.icon;
              const isActive = step === stepInfo.number;
              const isCompleted = step > stepInfo.number;
              
              return (
                <div key={stepInfo.number} className="flex items-center">
                  <div className={`flex items-center gap-3 ${
                    isActive ? 'text-teal-400' : isCompleted ? 'text-green-400' : 'text-slate-400'
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-teal-500/20 border-2 border-teal-500' :
                      isCompleted ? 'bg-green-500/20 border-2 border-green-500' :
                      'bg-slate-700 border border-slate-600'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-medium hidden md:inline">{stepInfo.title}</span>
                  </div>
                  {stepInfo.number < steps.length && (
                    <div className={`w-16 h-px mx-4 ${
                      step > stepInfo.number ? 'bg-green-500' : 'bg-slate-600'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Basic Asset Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Asset Name *
                  </label>
                  <input
                    type="text"
                    name="asset_name"
                    value={formData.asset_name}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors ${
                      errors.asset_name ? 'border-red-500' : 'border-slate-700'
                    }`}
                    placeholder="e.g., Real Estate Portfolio Token"
                  />
                  {errors.asset_name && (
                    <p className="text-red-400 text-sm mt-1">{errors.asset_name}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Asset Symbol *
                  </label>
                  <input
                    type="text"
                    name="asset_symbol"
                    value={formData.asset_symbol}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors uppercase ${
                      errors.asset_symbol ? 'border-red-500' : 'border-slate-700'
                    }`}
                    placeholder="e.g., REPT"
                    maxLength={10}
                  />
                  {errors.asset_symbol && (
                    <p className="text-red-400 text-sm mt-1">{errors.asset_symbol}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Asset Type
                </label>
                <select
                  name="asset_type"
                  value={formData.asset_type}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                >
                  <option value="equity">Equity Token</option>
                  <option value="debt">Debt Token</option>
                  <option value="real_estate">Real Estate Token</option>
                  <option value="commodity">Commodity Token</option>
                  <option value="fund">Fund Token</option>
                  <option value="utility">Utility Token</option>
                  <option value="hybrid">Hybrid Token</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Asset Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors resize-none ${
                    errors.description ? 'border-red-500' : 'border-slate-700'
                  }`}
                  placeholder="Provide a detailed description of the underlying asset, investment strategy, and value proposition..."
                />
                {errors.description && (
                  <p className="text-red-400 text-sm mt-1">{errors.description}</p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Financial Structure</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Total Token Supply *
                  </label>
                  <input
                    type="number"
                    name="total_supply"
                    value={formData.total_supply}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors ${
                      errors.total_supply ? 'border-red-500' : 'border-slate-700'
                    }`}
                    placeholder="1000000"
                    min="1"
                  />
                  {errors.total_supply && (
                    <p className="text-red-400 text-sm mt-1">{errors.total_supply}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Price per Token (USD) *
                  </label>
                  <input
                    type="number"
                    name="price_per_token"
                    value={formData.price_per_token}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors ${
                      errors.price_per_token ? 'border-red-500' : 'border-slate-700'
                    }`}
                    placeholder="10.00"
                    step="0.01"
                    min="0.01"
                  />
                  {errors.price_per_token && (
                    <p className="text-red-400 text-sm mt-1">{errors.price_per_token}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Minimum Investment (USD) *
                  </label>
                  <input
                    type="number"
                    name="minimum_investment"
                    value={formData.minimum_investment}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors ${
                      errors.minimum_investment ? 'border-red-500' : 'border-slate-700'
                    }`}
                    placeholder="1000"
                    min="1"
                  />
                  {errors.minimum_investment && (
                    <p className="text-red-400 text-sm mt-1">{errors.minimum_investment}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Fundraising Target (USD)
                  </label>
                  <input
                    type="number"
                    name="target_amount"
                    value={formData.target_amount}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                    placeholder="10000000"
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Risk Rating
                </label>
                <select
                  name="risk_rating"
                  value={formData.risk_rating}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                >
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Legal & Launch Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Compliance Framework
                  </label>
                  <select
                    name="compliance_framework"
                    value={formData.compliance_framework}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                  >
                    <option value="SEC_REGULATION_D">SEC Regulation D</option>
                    <option value="SEC_REGULATION_S">SEC Regulation S</option>
                    <option value="EU_PROSPECTUS">EU Prospectus Regulation</option>
                    <option value="MIFID_II">MiFID II</option>
                    <option value="ESMA_GUIDELINES">ESMA Guidelines</option>
                    <option value="CUSTOM">Custom Framework</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Jurisdiction
                  </label>
                  <input
                    type="text"
                    name="jurisdiction"
                    value={formData.jurisdiction}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                    placeholder="United States"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Asset Backing Description *
                </label>
                <textarea
                  name="asset_backing"
                  value={formData.asset_backing}
                  onChange={handleInputChange}
                  rows={3}
                  className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors resize-none ${
                    errors.asset_backing ? 'border-red-500' : 'border-slate-700'
                  }`}
                  placeholder="Describe the underlying assets, collateral, or value backing this token..."
                />
                {errors.asset_backing && (
                  <p className="text-red-400 text-sm mt-1">{errors.asset_backing}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Launch Date *
                  </label>
                  <input
                    type="date"
                    name="launch_date"
                    value={formData.launch_date}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors ${
                      errors.launch_date ? 'border-red-500' : 'border-slate-700'
                    }`}
                  />
                  {errors.launch_date && (
                    <p className="text-red-400 text-sm mt-1">{errors.launch_date}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Maturity Date (Optional)
                  </label>
                  <input
                    type="date"
                    name="maturity_date"
                    value={formData.maturity_date}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="text-yellow-400 font-medium mb-1">Legal Notice</h4>
                    <p className="text-slate-300 text-sm">
                      By creating this digital asset, you confirm that all information is accurate and that you have 
                      the necessary legal authority to tokenize the underlying asset. Ensure compliance with all 
                      applicable securities laws and regulations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={step === 1 ? handleClose : handlePrevious}
              className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
            >
              {step === 1 ? 'Cancel' : 'Previous'}
            </button>
            
            {step < steps.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
              >
                Next Step
              </button>
            ) : (
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-medium transition-all"
              >
                Create Asset
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
