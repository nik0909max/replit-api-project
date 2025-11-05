import { useState } from 'react';
import type React from 'react';
import { Users, CheckCircle, FileText, Shield, DollarSign, AlertTriangle, UserCheck } from 'lucide-react';

type InvestorType = 'retail' | 'accredited';
type RiskTolerance = 'low' | 'medium' | 'high';

type InvestmentExperience = 'beginner' | 'intermediate' | 'advanced';

interface InvestorFormData {
  investor_type: InvestorType;
  accredited_status: boolean;
  investment_limit: string;
  risk_tolerance: RiskTolerance;
  investment_preferences: string;
  annual_income: string;
  net_worth: string;
  investment_experience: InvestmentExperience;
  tax_jurisdiction: string;
  politically_exposed: boolean;
  sanctions_check: boolean;
  communication_preferences: string[];
  marketing_consent: boolean;
}

interface InvestorData {
  investor_type: InvestorType;
  accredited_status: boolean;
  investment_limit: number | null;
  risk_tolerance: RiskTolerance;
  investment_preferences: string;
  annual_income: number;
  net_worth: number;
  investment_experience: InvestmentExperience;
  tax_jurisdiction: string;
  politically_exposed: boolean;
  sanctions_check: boolean;
  communication_preferences: string[];
  marketing_consent: boolean;
  portfolio_value: number;
}

interface InvestorOnboardingProps {
  onComplete: (investorData: InvestorData) => void;
  onClose: () => void;
}

export default function InvestorOnboarding({ onComplete, onClose }: InvestorOnboardingProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<InvestorFormData>({
    // Investor Type
    investor_type: 'retail',
    accredited_status: false,
    
    // Investment Profile
    investment_limit: '',
    risk_tolerance: 'medium',
    investment_preferences: '',
    
    // Financial Information
    annual_income: '',
    net_worth: '',
    investment_experience: 'intermediate',
    
    // Compliance
    tax_jurisdiction: 'United States',
    politically_exposed: false,
    sanctions_check: false,
    
    // Preferences
    communication_preferences: ['email'],
    marketing_consent: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep = (stepNumber: number) => {
    const newErrors: Record<string, string> = {};
    
    switch (stepNumber) {
      case 2:
        if (!formData.annual_income) newErrors.annual_income = 'Annual income is required';
        if (!formData.net_worth) newErrors.net_worth = 'Net worth is required';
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
      const investorData = {
        ...formData,
        investment_limit: formData.investment_limit ? parseFloat(formData.investment_limit) : null,
        annual_income: parseFloat(formData.annual_income),
        net_worth: parseFloat(formData.net_worth),
        portfolio_value: 0
      };
      
      onComplete(investorData);
    }
  };

  const steps = [
    { number: 1, title: 'Investor Classification', icon: UserCheck },
    { number: 2, title: 'Financial Profile', icon: DollarSign },
    { number: 3, title: 'Risk & Preferences', icon: Shield },
    { number: 4, title: 'Compliance & Legal', icon: FileText }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Investor Onboarding</h2>
              <p className="text-sm text-slate-400">Complete your investor profile</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
          >
            ×
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 py-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            {steps.map((stepInfo, index) => {
              const Icon = stepInfo.icon;
              const isActive = step === stepInfo.number;
              const isCompleted = step > stepInfo.number;
              
              return (
                <div key={stepInfo.number} className="flex items-center">
                  <div className={`flex items-center gap-3 ${
                    isActive ? 'text-blue-400' : isCompleted ? 'text-green-400' : 'text-slate-400'
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-blue-500/20 border-2 border-blue-500' :
                      isCompleted ? 'bg-green-500/20 border-2 border-green-500' :
                      'bg-slate-700 border border-slate-600'
                    }`}>
                      {isCompleted ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span className="font-medium text-sm hidden lg:inline">{stepInfo.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-12 h-px mx-4 ${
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
              <h3 className="text-lg font-semibold text-white mb-4">Investor Classification</h3>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Investor Type
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.investor_type === 'retail' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="investor_type"
                      value="retail"
                      checked={formData.investor_type === 'retail'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-white">Retail Investor</div>
                      <div className="text-sm text-slate-400">Individual investor with standard investment limits</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.investor_type === 'accredited' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="investor_type"
                      value="accredited"
                      checked={formData.investor_type === 'accredited'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-white">Accredited Investor</div>
                      <div className="text-sm text-slate-400">High-net-worth individual with expanded access</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.investor_type === 'institutional' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="investor_type"
                      value="institutional"
                      checked={formData.investor_type === 'institutional'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-white">Institutional Investor</div>
                      <div className="text-sm text-slate-400">Corporate entity or fund with bulk investment capacity</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.investor_type === 'qualified' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="investor_type"
                      value="qualified"
                      checked={formData.investor_type === 'qualified'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-white">Qualified Investor</div>
                      <div className="text-sm text-slate-400">Professional investor under EU regulations</div>
                    </div>
                  </label>
                </div>
              </div>

              {(formData.investor_type === 'accredited' || formData.investor_type === 'qualified') && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 font-medium">Enhanced Access</span>
                  </div>
                  <p className="text-slate-300 text-sm">
                    As an accredited/qualified investor, you'll have access to exclusive offerings, higher investment 
                    limits, and premium investment opportunities not available to retail investors.
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Financial Profile</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Annual Income (USD) *
                  </label>
                  <select
                    name="annual_income"
                    value={formData.annual_income}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors ${
                      errors.annual_income ? 'border-red-500' : 'border-slate-700'
                    }`}
                  >
                    <option value="">Select income range</option>
                    <option value="50000">Under $50,000</option>
                    <option value="100000">$50,000 - $100,000</option>
                    <option value="200000">$100,000 - $200,000</option>
                    <option value="500000">$200,000 - $500,000</option>
                    <option value="1000000">$500,000 - $1,000,000</option>
                    <option value="2000000">Over $1,000,000</option>
                  </select>
                  {errors.annual_income && (
                    <p className="text-red-400 text-sm mt-1">{errors.annual_income}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Net Worth (USD) *
                  </label>
                  <select
                    name="net_worth"
                    value={formData.net_worth}
                    onChange={handleInputChange}
                    className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors ${
                      errors.net_worth ? 'border-red-500' : 'border-slate-700'
                    }`}
                  >
                    <option value="">Select net worth range</option>
                    <option value="100000">Under $100,000</option>
                    <option value="500000">$100,000 - $500,000</option>
                    <option value="1000000">$500,000 - $1,000,000</option>
                    <option value="5000000">$1,000,000 - $5,000,000</option>
                    <option value="10000000">$5,000,000 - $10,000,000</option>
                    <option value="20000000">Over $10,000,000</option>
                  </select>
                  {errors.net_worth && (
                    <p className="text-red-400 text-sm mt-1">{errors.net_worth}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Investment Experience
                  </label>
                  <select
                    name="investment_experience"
                    value={formData.investment_experience}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  >
                    <option value="beginner">Beginner (0-2 years)</option>
                    <option value="intermediate">Intermediate (2-5 years)</option>
                    <option value="experienced">Experienced (5-10 years)</option>
                    <option value="expert">Expert (10+ years)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Investment Limit (USD)
                  </label>
                  <input
                    type="number"
                    name="investment_limit"
                    value={formData.investment_limit}
                    onChange={handleInputChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    placeholder="Maximum per investment"
                    min="1000"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Risk Profile & Preferences</h3>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Risk Tolerance
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.risk_tolerance === 'conservative' ? 'border-green-500 bg-green-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="risk_tolerance"
                      value="conservative"
                      checked={formData.risk_tolerance === 'conservative'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1 text-center">
                      <div className="font-medium text-white">Conservative</div>
                      <div className="text-sm text-slate-400">Low risk, stable returns</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.risk_tolerance === 'medium' ? 'border-yellow-500 bg-yellow-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="risk_tolerance"
                      value="medium"
                      checked={formData.risk_tolerance === 'medium'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1 text-center">
                      <div className="font-medium text-white">Moderate</div>
                      <div className="text-sm text-slate-400">Balanced risk/reward</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.risk_tolerance === 'aggressive' ? 'border-red-500 bg-red-500/10' : 'border-slate-600 hover:border-slate-500'
                  }`}>
                    <input
                      type="radio"
                      name="risk_tolerance"
                      value="aggressive"
                      checked={formData.risk_tolerance === 'aggressive'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className="flex-1 text-center">
                      <div className="font-medium text-white">Aggressive</div>
                      <div className="text-sm text-slate-400">High risk, high reward</div>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Investment Preferences
                </label>
                <textarea
                  name="investment_preferences"
                  value={formData.investment_preferences}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
                  placeholder="Describe your investment preferences, sectors of interest, or any specific requirements..."
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Compliance & Legal</h3>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Tax Jurisdiction
                </label>
                <select
                  name="tax_jurisdiction"
                  value={formData.tax_jurisdiction}
                  onChange={handleInputChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Germany">Germany</option>
                  <option value="Switzerland">Switzerland</option>
                  <option value="Singapore">Singapore</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="politically_exposed"
                    checked={formData.politically_exposed}
                    onChange={handleInputChange}
                    className="mt-1"
                  />
                  <div>
                    <label className="text-sm text-white font-medium">
                      Politically Exposed Person (PEP)
                    </label>
                    <p className="text-xs text-slate-400 mt-1">
                      I am or have been in a prominent public position or am related to such a person
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="marketing_consent"
                    checked={formData.marketing_consent}
                    onChange={handleInputChange}
                    className="mt-1"
                  />
                  <div>
                    <label className="text-sm text-white font-medium">
                      Marketing Communications
                    </label>
                    <p className="text-xs text-slate-400 mt-1">
                      I consent to receive marketing communications about new investment opportunities
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="text-yellow-400 font-medium mb-1">Important Disclosures</h4>
                    <div className="text-slate-300 text-sm space-y-2">
                      <p>• All investments carry risk and you may lose some or all of your investment</p>
                      <p>• Digital assets are subject to high volatility and regulatory uncertainty</p>
                      <p>• Past performance does not guarantee future results</p>
                      <p>• You should only invest what you can afford to lose</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={step === 1 ? onClose : handlePrevious}
              className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
            >
              {step === 1 ? 'Cancel' : 'Previous'}
            </button>
            
            {step < steps.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
              >
                Next Step
              </button>
            ) : (
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg font-medium transition-all"
              >
                Complete Onboarding
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
