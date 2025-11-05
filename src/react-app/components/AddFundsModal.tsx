import { useState } from 'react';
import { X, CreditCard, Building, Bitcoin, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

interface AddFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance?: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  processingTime: string;
  fees: string;
  dailyLimit: number;
  presetAmounts: number[];
}

export default function AddFundsModal({ isOpen, onClose, userBalance = 0 }: AddFundsModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  // Payment method specific form data
  const [bankData, setBankData] = useState({
    accountNumber: '',
    routingNumber: '',
    bankName: '',
    accountHolder: ''
  });

  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: ''
  });

  const [cryptoData, setCryptoData] = useState({
    currency: 'BTC',
    walletAddress: '',
    transactionId: ''
  });

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'bank_wire',
      name: 'Bank Wire Transfer',
      icon: Building,
      description: 'Transfer funds directly from your bank account',
      processingTime: '1-3 business days',
      fees: 'No fees',
      dailyLimit: 50000,
      presetAmounts: [10000, 25000, 50000]
    },
    {
      id: 'credit_card',
      name: 'Credit/Debit Card',
      icon: CreditCard,
      description: 'Instant funding with your card',
      processingTime: 'Instant',
      fees: '2.9% + $0.30',
      dailyLimit: 10000,
      presetAmounts: [100, 500, 1000, 5000, 10000]
    },
    {
      id: 'crypto',
      name: 'Cryptocurrency',
      icon: Bitcoin,
      description: 'Deposit using Bitcoin, Ethereum, or other cryptocurrencies',
      processingTime: '10-60 minutes',
      fees: 'Network fees apply',
      dailyLimit: 25000,
      presetAmounts: [500, 2500, 5000, 10000, 25000]
    }
  ];

  const cryptoOptions = [
    { value: 'BTC', label: 'Bitcoin (BTC)' },
    { value: 'ETH', label: 'Ethereum (ETH)' },
    { value: 'USDT', label: 'Tether (USDT)' },
    { value: 'USDC', label: 'USD Coin (USDC)' },
    { value: 'BNB', label: 'BNB (BNB)' },
    { value: 'SOL', label: 'Solana (SOL)' }
  ];

  const handleSubmit = async () => {
    if (!selectedMethod || !amount || parseFloat(amount) <= 0) {
      setErrorMessage('Please select a payment method and enter a valid amount');
      return;
    }
    
    // Check daily limit
    const method = paymentMethods.find(m => m.id === selectedMethod);
    if (method && parseFloat(amount) > method.dailyLimit) {
      setErrorMessage(`Amount exceeds daily limit of $${method.dailyLimit.toLocaleString()} for ${method.name}`);
      return;
    }

    // Validate method-specific fields since we are not using a native form submit
    if (selectedMethod === 'bank_wire') {
      if (!bankData.bankName || !bankData.accountHolder || !bankData.accountNumber || !bankData.routingNumber) {
        setErrorMessage('Please fill in all bank wire details');
        return;
      }
    } else if (selectedMethod === 'credit_card') {
      const digits = cardData.cardNumber.replace(/\s+/g, '');
      if (!cardData.cardHolder || digits.length < 12 || !cardData.expiryDate || !cardData.cvv) {
        setErrorMessage('Please provide a valid card holder, number, expiry and CVV');
        return;
      }
    } else if (selectedMethod === 'crypto') {
      if (!cryptoData.walletAddress) {
        setErrorMessage('Please enter your wallet address');
        return;
      }
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const depositData = {
        amount: parseFloat(amount),
        currency: 'USD',
        deposit_method: selectedMethod,
        ...getMethodSpecificData()
      };

      const response = await fetch('/api/deposits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(depositData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setTimeout(() => {
          onClose();
          resetForm();
        }, 2000);
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to process deposit');
      }
    } catch (error) {
      console.error('Error submitting deposit:', error);
      setSubmitStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to process deposit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMethodSpecificData = () => {
    switch (selectedMethod) {
      case 'bank_wire':
        return {
          bank_details: bankData,
          notes: `Bank wire transfer from ${bankData.bankName}`
        };
      case 'credit_card':
        return {
          card_details: {
            last_four: cardData.cardNumber.slice(-4),
            card_holder: cardData.cardHolder
          },
          notes: `Credit card deposit ending in ${cardData.cardNumber.slice(-4)}`
        };
      case 'crypto':
        return {
          crypto_details: cryptoData,
          notes: `${cryptoData.currency} cryptocurrency deposit${cryptoData.transactionId ? ` - TX: ${cryptoData.transactionId}` : ''}`
        };
      default:
        return {};
    }
  };

  const resetForm = () => {
    setSelectedMethod(null);
    setAmount('');
    setBankData({ accountNumber: '', routingNumber: '', bankName: '', accountHolder: '' });
    setCardData({ cardNumber: '', expiryDate: '', cvv: '', cardHolder: '' });
    setCryptoData({ currency: 'BTC', walletAddress: '', transactionId: '' });
    setSubmitStatus('idle');
    setErrorMessage('');
  };

  const renderPaymentMethodForm = () => {
    if (!selectedMethod) return null;

    switch (selectedMethod) {
      case 'bank_wire':
        return (
          <div className="space-y-4">
            <h4 className="font-semibold text-white mb-4">Bank Wire Transfer Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Bank Name</label>
                <input
                  type="text"
                  value={bankData.bankName}
                  onChange={(e) => setBankData({ ...bankData, bankName: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter bank name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Account Holder Name</label>
                <input
                  type="text"
                  value={bankData.accountHolder}
                  onChange={(e) => setBankData({ ...bankData, accountHolder: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Full name on account"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Account Number</label>
                <input
                  type="text"
                  value={bankData.accountNumber}
                  onChange={(e) => setBankData({ ...bankData, accountNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Account number"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Routing Number</label>
                <input
                  type="text"
                  value={bankData.routingNumber}
                  onChange={(e) => setBankData({ ...bankData, routingNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="9-digit routing number"
                  required
                />
              </div>
            </div>
          </div>
        );

      case 'credit_card':
        return (
          <div className="space-y-4">
            <h4 className="font-semibold text-white mb-4">Credit/Debit Card Details</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Cardholder Name</label>
                <input
                  type="text"
                  value={cardData.cardHolder}
                  onChange={(e) => setCardData({ ...cardData, cardHolder: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Name on card"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Card Number</label>
                <input
                  type="text"
                  value={cardData.cardNumber}
                  onChange={(e) => setCardData({ ...cardData, cardNumber: e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ') })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Expiry Date</label>
                  <input
                    type="text"
                    value={cardData.expiryDate}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.substring(0, 2) + '/' + value.substring(2, 4);
                      }
                      setCardData({ ...cardData, expiryDate: value });
                    }}
                    className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">CVV</label>
                  <input
                    type="text"
                    value={cardData.cvv}
                    onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="123"
                    maxLength={4}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'crypto':
        return (
          <div className="space-y-4">
            <h4 className="font-semibold text-white mb-4">Cryptocurrency Deposit</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Select Cryptocurrency</label>
                <select
                  value={cryptoData.currency}
                  onChange={(e) => setCryptoData({ ...cryptoData, currency: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {cryptoOptions.map((option) => (
                    <option key={option.value} value={option.value} className="bg-slate-800">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Your Wallet Address</label>
                <input
                  type="text"
                  value={cryptoData.walletAddress}
                  onChange={(e) => setCryptoData({ ...cryptoData, walletAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your wallet address"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Transaction ID (Optional)</label>
                <input
                  type="text"
                  value={cryptoData.transactionId}
                  onChange={(e) => setCryptoData({ ...cryptoData, transactionId: e.target.value })}
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Transaction hash (if already sent)"
                />
              </div>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-200">
                    <p className="font-medium mb-1">Deposit Instructions:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• Send your {cryptoData.currency} to our deposit address</li>
                      <li>• Include the transaction ID once you've sent the funds</li>
                      <li>• Funds will be credited after network confirmations</li>
                      <li>• Contact support if you need assistance</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Add Funds to Account</h2>
            <p className="text-slate-400 mt-1">Current Balance: ${userBalance.toLocaleString()}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {submitStatus === 'success' ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Deposit Submitted Successfully!</h3>
            <p className="text-slate-300 mb-4">
              Your deposit request has been submitted and is being processed.
            </p>
            <p className="text-sm text-slate-400">
              You will receive a confirmation once the deposit is approved.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Amount Input */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Deposit Amount</h3>
              {selectedMethod && (
                <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-sm text-blue-200">
                    <span className="font-medium">Daily Limit: </span>
                    ${paymentMethods.find(m => m.id === selectedMethod)?.dailyLimit.toLocaleString() || '0'}
                  </p>
                </div>
              )}
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 text-lg">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 bg-black/25 border border-white/10 rounded-lg text-white text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  max={selectedMethod ? paymentMethods.find(m => m.id === selectedMethod)?.dailyLimit : undefined}
                  required
                />
              </div>
              {selectedMethod && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {paymentMethods.find(m => m.id === selectedMethod)?.presetAmounts.map((presetAmount) => (
                    <button
                      key={presetAmount}
                      onClick={() => setAmount(presetAmount.toString())}
                      className="px-3 py-1 text-sm bg-slate-600/30 hover:bg-slate-600/50 text-slate-300 rounded-lg transition-colors"
                    >
                      ${presetAmount.toLocaleString()}
                    </button>
                  )) || []}
                </div>
              )}
              {!selectedMethod && (
                <p className="text-sm text-slate-500 mt-3">Please select a payment method to see available deposit amounts</p>
              )}
            </div>

            {/* Payment Method Selection */}
            <div className="bg-black/20 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Select Payment Method</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {paymentMethods.map((method) => {
                  const IconComponent = method.icon;
                  const isSelected = selectedMethod === method.id;
                  
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-white/10 bg-black/25 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <IconComponent className={`w-6 h-6 ${isSelected ? 'text-blue-400' : 'text-slate-400'}`} />
                        <span className={`font-medium ${isSelected ? 'text-blue-300' : 'text-white'}`}>
                          {method.name}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mb-2">{method.description}</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Processing:</span>
                          <span className="text-slate-400">{method.processingTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Fees:</span>
                          <span className="text-slate-400">{method.fees}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Daily Limit:</span>
                          <span className="text-slate-400 font-medium">${method.dailyLimit.toLocaleString()}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Method Form */}
            {selectedMethod && (
              <div className="bg-black/20 rounded-xl p-6 border border-white/10">
                {renderPaymentMethodForm()}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-red-200">{errorMessage}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={onClose}
                className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!selectedMethod || !amount || parseFloat(amount) <= 0 || isSubmitting}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-700 text-white py-3 px-6 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                    Processing...
                  </>
                ) : (
                  <>
                    Submit Deposit
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
