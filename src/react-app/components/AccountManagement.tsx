import { useState, useEffect } from 'react';
import { 
  User, 
  CreditCard, 
  Building, 
  Bitcoin, 
  Plus, 
  Edit2, 
  Eye, 
  EyeOff,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  Copy
} from 'lucide-react';
import PaymentMethodModal from './PaymentMethodModal';

interface BankWireDetails {
  bank_name: string;
  account_holder: string;
  account_number: string;
  routing_number: string;
}

interface CreditCardDetails {
  card_holder: string;
  card_number: string;
  last_four: string;
  expiry_date: string;
  cvv: string;
}

interface CryptoDetails {
  currency: string;
  network?: string;
  wallet_address: string;
}

interface PaymentMethod {
  id: string;
  type: 'bank_wire' | 'credit_card' | 'crypto';
  name: string;
  details: BankWireDetails | CreditCardDetails | CryptoDetails;
  is_primary: boolean;
  is_verified: boolean;
  created_at: string;
}

interface UserProfile {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  date_of_birth: string;
  address: string;
  city: string;
  postal_code: string;
  is_verified: boolean;
}

interface DepositRecord {
  id: number;
  amount: number;
  currency: string;
  deposit_method: string;
  status: string;
  created_at: string;
  transaction_id?: string;
}

interface BalanceInfo {
  cash_balance: number;
  available_balance: number;
  portfolio_value: number;
  total_equity: number;
  currency: string;
}

export default function AccountManagement() {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<UserProfile>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    country: '',
    date_of_birth: '',
    address: '',
    city: '',
    postal_code: '',
    is_verified: false
  });
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);
  const [balance, setBalance] = useState<BalanceInfo>({
    cash_balance: 0,
    available_balance: 0,
    portfolio_value: 0,
    total_equity: 0,
    currency: 'USD'
  });
  
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [showSensitiveData, setShowSensitiveData] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const stabilityTreuhandBankInfo = {
    beneficiary: 'Stability Treuhand LLC',
    bank: 'Wells Fargo',
    bankAddress: '420 Montgomery Street, San Francisco, CA 94104, USA',
    accountNumber: '8163865531',
    swift: 'WFBIUS6S',
    routing: '121000248',
    reference: 'Your Client ID'
  };

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          fetchUserProfile(),
          fetchPaymentMethods(),
          fetchUserDeposits(),
          fetchUserBalance()
        ]);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch('/api/user/payment-methods');
      if (response.ok) {
        const data = await response.json();
        setPaymentMethods(data);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const fetchUserDeposits = async () => {
    try {
      const response = await fetch('/api/deposits/client-deposits');
      if (response.ok) {
        const data = await response.json();
        setDeposits(data);
      }
    } catch (error) {
      console.error('Error fetching deposits:', error);
    }
  };

  const fetchUserBalance = async () => {
    try {
      const response = await fetch('/api/deposits/client-balance');
      if (response.ok) {
        const data = await response.json();
        setBalance(data);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add a toast notification here
  };

  const handleSavePaymentMethod = async (paymentMethodData: unknown) => {
    try {
      const response = await fetch('/api/user/payment-methods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
      });

      if (response.ok) {
        await fetchPaymentMethods();
      }
    } catch (error) {
      console.error('Error saving payment method:', error);
    }
  };

  const toggleSensitiveData = (methodId: string) => {
    setShowSensitiveData(prev => ({
      ...prev,
      [methodId]: !prev[methodId]
    }));
  };

  const renderPaymentMethodCard = (method: PaymentMethod) => {
    const isVisible = showSensitiveData[method.id];
    
    return (
      <div key={method.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-white/10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {method.type === 'bank_wire' && <Building className="w-6 h-6 text-blue-400" />}
            {method.type === 'credit_card' && <CreditCard className="w-6 h-6 text-purple-400" />}
            {method.type === 'crypto' && <Bitcoin className="w-6 h-6 text-orange-400" />}
            <div>
              <h3 className="font-semibold text-white">{method.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                {method.is_primary && (
                  <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                    Primary
                  </span>
                )}
                {method.is_verified ? (
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </span>
                ) : (
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Pending
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleSensitiveData(method.id)}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setEditingMethod(method)}
              className="text-slate-400 hover:text-blue-400 p-2 rounded-lg hover:bg-blue-500/10 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {method.type === 'bank_wire' && 'bank_name' in method.details && (
            <>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">Bank Name:</span>
                  <div className="text-white">{method.details.bank_name}</div>
                </div>
                <div>
                  <span className="text-slate-400">Account Holder:</span>
                  <div className="text-white">{method.details.account_holder}</div>
                </div>
                <div>
                  <span className="text-slate-400">Account Number:</span>
                  <div className="text-white font-mono">
                    {isVisible ? method.details.account_number : '••••••••'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">Routing Number:</span>
                  <div className="text-white font-mono">
                    {isVisible ? method.details.routing_number : '•••••••••'}
                  </div>
                </div>
              </div>
            </>
          )}

          {method.type === 'credit_card' && 'card_holder' in method.details && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400">Card Holder:</span>
                <div className="text-white">{method.details.card_holder}</div>
              </div>
              <div>
                <span className="text-slate-400">Card Number:</span>
                <div className="text-white font-mono">
                  {isVisible ? method.details.card_number : `••••••••••••${method.details.last_four}`}
                </div>
              </div>
              <div>
                <span className="text-slate-400">Expiry:</span>
                <div className="text-white font-mono">
                  {isVisible ? method.details.expiry_date : '••/••'}
                </div>
              </div>
              <div>
                <span className="text-slate-400">CVV:</span>
                <div className="text-white font-mono">
                  {isVisible ? method.details.cvv : '•••'}
                </div>
              </div>
            </div>
          )}

          {method.type === 'crypto' && 'wallet_address' in method.details && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400">Currency:</span>
                  <div className="text-white">{method.details.currency}</div>
                </div>
                <div>
                  <span className="text-slate-400">Network:</span>
                  <div className="text-white">{method.details.network || 'Mainnet'}</div>
                </div>
              </div>
              <div>
                <span className="text-slate-400">Wallet Address:</span>
                <div className="text-white font-mono break-all">
                  {isVisible ? method.details.wallet_address : '••••••••••••••••••••••••••••••••••••••••'}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="text-xs text-slate-400 mt-4">
          Added on {new Date(method.created_at).toLocaleDateString()}
        </div>
      </div>
    );
  };

  const renderBankingInfo = () => (
    <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 rounded-xl p-6 border border-blue-500/20">
      <div className="flex items-center gap-3 mb-6">
        <Building className="w-6 h-6 text-blue-400" />
        <div>
          <h3 className="text-lg font-semibold text-white">Official Bank Transfer Details</h3>
          <p className="text-sm text-blue-200">Use these details for wire transfers to your account</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">Beneficiary</label>
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">{stabilityTreuhandBankInfo.beneficiary}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.beneficiary)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">Bank Name</label>
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">{stabilityTreuhandBankInfo.bank}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.bank)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">Bank Address</label>
            <div className="flex items-center gap-2">
              <span className="text-white text-sm">{stabilityTreuhandBankInfo.bankAddress}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.bankAddress)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">Account Number</label>
            <div className="flex items-center gap-2">
              <span className="text-white font-mono">{stabilityTreuhandBankInfo.accountNumber}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.accountNumber)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">SWIFT/BIC</label>
            <div className="flex items-center gap-2">
              <span className="text-white font-mono">{stabilityTreuhandBankInfo.swift}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.swift)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-200 mb-1">ABA/Routing Number</label>
            <div className="flex items-center gap-2">
              <span className="text-white font-mono">{stabilityTreuhandBankInfo.routing}</span>
              <button
                onClick={() => copyToClipboard(stabilityTreuhandBankInfo.routing)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-yellow-200 font-medium mb-1">Important: Reference Required</p>
            <p className="text-yellow-100">
              <strong>Verwendungszweck (Reference):</strong> Your Client ID
            </p>
            <p className="text-yellow-100 text-xs mt-1">
              Always include your client ID as the reference/memo when making wire transfers to ensure proper crediting of funds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
    { id: 'banking', label: 'Banking Info', icon: Building },
    { id: 'deposits', label: 'Deposit History', icon: Clock },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account Overview */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Account Management</h2>
            <p className="text-slate-400">Manage your profile, payment methods, and account settings</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-400">Total Balance</div>
            <div className="text-2xl font-bold text-green-400">${balance.total_equity.toLocaleString()}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-white/10">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-t-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-400'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-6">Profile Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">First Name</label>
              <input
                type="text"
                value={profile.first_name}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Last Name</label>
              <input
                type="text"
                value={profile.last_name}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Country</label>
              <input
                type="text"
                value={profile.country}
                onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Date of Birth</label>
              <input
                type="date"
                value={profile.date_of_birth}
                onChange={(e) => setProfile({ ...profile, date_of_birth: e.target.value })}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={async () => {
                try {
                  await fetch('/api/user/profile', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(profile),
                  });
                } catch (e) {
                  console.error('Failed to update profile', e);
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Update Profile
            </button>
          </div>
        </div>
      )}

      {activeTab === 'payment' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Payment Method
              </button>
            </div>

            {paymentMethods.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-white mb-2">No Payment Methods</h4>
                <p className="text-slate-400 mb-4">Add a payment method to fund your account</p>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Add Your First Payment Method
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paymentMethods.map(renderPaymentMethodCard)}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'banking' && (
        <div className="space-y-6">
          {renderBankingInfo()}
        </div>
      )}

      {activeTab === 'deposits' && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-6">Deposit History</h3>
          {deposits.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">No Deposits Yet</h4>
              <p className="text-slate-400">Your deposit history will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 text-slate-400 font-medium">Date</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Amount</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Method</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Status</th>
                    <th className="text-left py-3 text-slate-400 font-medium">Transaction ID</th>
                  </tr>
                </thead>
                <tbody>
                  {deposits.map((deposit) => (
                    <tr key={deposit.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 text-white">{new Date(deposit.created_at).toLocaleDateString()}</td>
                      <td className="py-4 text-green-400 font-medium">${deposit.amount.toLocaleString()}</td>
                      <td className="py-4 text-white">{deposit.deposit_method.replace('_', ' ').toUpperCase()}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          deposit.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                          deposit.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 text-slate-300 font-mono text-sm">{deposit.transaction_id || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-6">Security Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
              <div>
                <h4 className="font-medium text-white">Two-Factor Authentication</h4>
                <p className="text-sm text-slate-400">Add an extra layer of security to your account</p>
              </div>
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Enable 2FA
              </button>
            </div>
            <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
              <div>
                <h4 className="font-medium text-white">Change Password</h4>
                <p className="text-sm text-slate-400">Update your account password</p>
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Method Modal */}
      <PaymentMethodModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setEditingMethod(null);
        }}
        onSave={handleSavePaymentMethod}
        editingMethod={editingMethod}
      />
    </div>
  );
}
