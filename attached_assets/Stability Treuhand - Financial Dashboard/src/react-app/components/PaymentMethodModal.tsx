import { useState } from 'react';
import { X, CreditCard, Building, Bitcoin } from 'lucide-react';

type BankWireDetails = {
  bank_name: string;
  account_holder: string;
  account_number: string;
  routing_number: string;
  swift_code: string;
};

type CreditCardDetails = {
  card_holder: string;
  card_number: string;
  expiry_date: string;
  cvv: string;
  billing_address: string;
};

type CryptoDetails = {
  currency: string;
  wallet_address: string;
  network: string;
};

interface PaymentMethod {
  id: string;
  type: 'bank_wire' | 'credit_card' | 'crypto';
  name: string;
  details: BankWireDetails | CreditCardDetails | CryptoDetails;
  is_primary: boolean;
  is_verified: boolean;
  created_at: string;
}

type PaymentMethodPayload = {
  type: 'bank_wire' | 'credit_card' | 'crypto';
  name: string;
  is_primary: boolean;
  details: BankWireDetails | CreditCardDetails | CryptoDetails;
};

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (paymentMethodData: PaymentMethodPayload) => Promise<void>;
  editingMethod?: PaymentMethod | null;
}

export default function PaymentMethodModal({ isOpen, onClose, onSave, editingMethod }: PaymentMethodModalProps) {
  const [selectedType, setSelectedType] = useState<'bank_wire' | 'credit_card' | 'crypto'>('bank_wire');
  const [formData, setFormData] = useState({
    name: '',
    is_primary: false,
    bank_wire: {
      bank_name: '',
      account_holder: '',
      account_number: '',
      routing_number: '',
      swift_code: ''
    },
    credit_card: {
      card_holder: '',
      card_number: '',
      expiry_date: '',
      cvv: '',
      billing_address: ''
    },
    crypto: {
      currency: 'BTC',
      wallet_address: '',
      network: 'mainnet'
    }
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const paymentMethodData = {
        type: selectedType,
        name: formData.name,
        is_primary: formData.is_primary,
        details: formData[selectedType]
      };

      await onSave(paymentMethodData);
      onClose();
      
      // Reset form
      setFormData({
        name: '',
        is_primary: false,
        bank_wire: {
          bank_name: '',
          account_holder: '',
          account_number: '',
          routing_number: '',
          swift_code: ''
        },
        credit_card: {
          card_holder: '',
          card_number: '',
          expiry_date: '',
          cvv: '',
          billing_address: ''
        },
        crypto: {
          currency: 'BTC',
          wallet_address: '',
          network: 'mainnet'
        }
      });
    } catch (error) {
      console.error('Error saving payment method:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFormData = (section: string, field: string, value: string | boolean) => {
    if (section === 'root') {
      setFormData(prev => ({ ...prev, [field]: value }));
    } else {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...(prev as unknown as Record<string, unknown>)[section] as Record<string, unknown>,
          [field]: value
        }
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-2xl border border-white/10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {editingMethod ? 'Edit Payment Method' : 'Add Payment Method'}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Payment Method Type Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Payment Method Type</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedType('bank_wire')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors ${
                  selectedType === 'bank_wire'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                    : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Building className="w-6 h-6" />
                <span className="text-sm font-medium">Bank Wire</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedType('credit_card')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors ${
                  selectedType === 'credit_card'
                    ? 'bg-purple-500/20 border-purple-500 text-purple-400'
                    : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <CreditCard className="w-6 h-6" />
                <span className="text-sm font-medium">Credit Card</span>
              </button>
              
              <button
                type="button"
                onClick={() => setSelectedType('crypto')}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors ${
                  selectedType === 'crypto'
                    ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                    : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Bitcoin className="w-6 h-6" />
                <span className="text-sm font-medium">Cryptocurrency</span>
              </button>
            </div>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Method Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateFormData('root', 'name', e.target.value)}
                placeholder={`My ${selectedType.replace('_', ' ')}`}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                required
              />
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_primary"
                checked={formData.is_primary}
                onChange={(e) => updateFormData('root', 'is_primary', e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-white/10 rounded focus:ring-blue-500"
              />
              <label htmlFor="is_primary" className="text-sm text-slate-300">
                Set as primary payment method
              </label>
            </div>
          </div>

          {/* Bank Wire Fields */}
          {selectedType === 'bank_wire' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Bank Wire Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Bank Name</label>
                  <input
                    type="text"
                    value={formData.bank_wire.bank_name}
                    onChange={(e) => updateFormData('bank_wire', 'bank_name', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Account Holder</label>
                  <input
                    type="text"
                    value={formData.bank_wire.account_holder}
                    onChange={(e) => updateFormData('bank_wire', 'account_holder', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Account Number</label>
                  <input
                    type="text"
                    value={formData.bank_wire.account_number}
                    onChange={(e) => updateFormData('bank_wire', 'account_number', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Routing Number</label>
                  <input
                    type="text"
                    value={formData.bank_wire.routing_number}
                    onChange={(e) => updateFormData('bank_wire', 'routing_number', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">SWIFT Code (Optional)</label>
                  <input
                    type="text"
                    value={formData.bank_wire.swift_code}
                    onChange={(e) => updateFormData('bank_wire', 'swift_code', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Credit Card Fields */}
          {selectedType === 'credit_card' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Credit Card Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Card Holder Name</label>
                  <input
                    type="text"
                    value={formData.credit_card.card_holder}
                    onChange={(e) => updateFormData('credit_card', 'card_holder', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Card Number</label>
                  <input
                    type="text"
                    value={formData.credit_card.card_number}
                    onChange={(e) => updateFormData('credit_card', 'card_number', e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Expiry Date</label>
                  <input
                    type="text"
                    value={formData.credit_card.expiry_date}
                    onChange={(e) => updateFormData('credit_card', 'expiry_date', e.target.value)}
                    placeholder="MM/YY"
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">CVV</label>
                  <input
                    type="text"
                    value={formData.credit_card.cvv}
                    onChange={(e) => updateFormData('credit_card', 'cvv', e.target.value)}
                    placeholder="123"
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Billing Address</label>
                  <textarea
                    value={formData.credit_card.billing_address}
                    onChange={(e) => updateFormData('credit_card', 'billing_address', e.target.value)}
                    rows={3}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Crypto Fields */}
          {selectedType === 'crypto' && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white">Cryptocurrency Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Currency</label>
                  <select
                    value={formData.crypto.currency}
                    onChange={(e) => updateFormData('crypto', 'currency', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  >
                    <option value="BTC">Bitcoin (BTC)</option>
                    <option value="ETH">Ethereum (ETH)</option>
                    <option value="USDT">Tether (USDT)</option>
                    <option value="USDC">USD Coin (USDC)</option>
                    <option value="LTC">Litecoin (LTC)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Network</label>
                  <select
                    value={formData.crypto.network}
                    onChange={(e) => updateFormData('crypto', 'network', e.target.value)}
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  >
                    <option value="mainnet">Mainnet</option>
                    <option value="testnet">Testnet</option>
                    <option value="ethereum">Ethereum</option>
                    <option value="bsc">Binance Smart Chain</option>
                    <option value="polygon">Polygon</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Wallet Address</label>
                  <input
                    type="text"
                    value={formData.crypto.wallet_address}
                    onChange={(e) => updateFormData('crypto', 'wallet_address', e.target.value)}
                    placeholder="Enter your wallet address"
                    className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-mono"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              {isSubmitting ? 'Saving...' : (editingMethod ? 'Update' : 'Add')} Payment Method
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
