import { useState, useEffect } from 'react';
import { 
  Users, Search, Plus, DollarSign, TrendingUp, 
  Package, BarChart3, Coins, UserPlus, CheckCircle,
  X, ArrowRight
} from 'lucide-react';

interface Client {
  id: number;
  user_id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  account_status: string;
  is_verified: boolean;
  role: string;
}

interface Stock {
  id: number;
  stock_symbol: string;
  stock_name: string;
  current_price: number;
  is_hidden_from_clients?: boolean;
}

interface ForexPair {
  id: number;
  pair_symbol: string;
  pair_name: string;
  current_rate: number;
  is_active?: boolean;
  is_hidden_from_clients?: boolean;
}

interface Commodity {
  id: number;
  commodity_symbol: string;
  commodity_name: string;
  current_price: number;
  is_active?: boolean;
  is_hidden_from_clients?: boolean;
}

interface IPOStock {
  id: number;
  stock_symbol: string;
  company_name: string;
  ipo_price: number;
  status: string;
  is_available_to_clients?: boolean;
}

interface CryptoFunding {
  id: number;
  crypto_symbol: string;
  funding_name: string;
  price_per_unit: number;
  status: string;
}

type AssetUnion = Stock | ForexPair | Commodity | IPOStock | CryptoFunding;

enum AssetType {
  Stocks = 'stocks',
  Forex = 'forex',
  Commodities = 'commodities',
  IPO = 'ipo',
  Crypto = 'crypto',
}

export default function ClientAssetManagement() {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeAssetType, setActiveAssetType] = useState<`${AssetType}`>(AssetType.Stocks);
  const [showAssignModal, setShowAssignModal] = useState(false);
  
  // Assets
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [forexPairs, setForexPairs] = useState<ForexPair[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [ipoStocks, setIpoStocks] = useState<IPOStock[]>([]);
  const [cryptoFundings, setCryptoFundings] = useState<CryptoFunding[]>([]);
  
  // Assignment state
  const [selectedAssets, setSelectedAssets] = useState<number[]>([]);
  const [assignmentAmount, setAssignmentAmount] = useState<number>(1000);
  const [assignmentQuantity, setAssignmentQuantity] = useState<number>(10);

  useEffect(() => {
    fetchClients();
    fetchAssets();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        const clientData = data.filter((user: Client) => user.role === 'client' && user.account_status === 'active');
        setClients(clientData);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      // Fetch stocks
      const stocksRes = await fetch('/api/admin/stocks');
      if (stocksRes.ok) {
        const stocksData = await stocksRes.json();
        setStocks(stocksData.filter((s: Stock) => !s.is_hidden_from_clients));
      }

      // Fetch forex
      const forexRes = await fetch('/api/admin/forex');
      if (forexRes.ok) {
        const forexData = await forexRes.json();
        setForexPairs(forexData.filter((f: ForexPair) => f.is_active && !f.is_hidden_from_clients));
      }

      // Fetch commodities
      const commoditiesRes = await fetch('/api/admin/commodities');
      if (commoditiesRes.ok) {
        const commoditiesData = await commoditiesRes.json();
        setCommodities(commoditiesData.filter((c: Commodity) => c.is_active && !c.is_hidden_from_clients));
      }

      // Fetch IPOs
      const ipoRes = await fetch('/api/admin/ipos');
      if (ipoRes.ok) {
        const ipoData = await ipoRes.json();
        setIpoStocks(ipoData.filter((i: IPOStock) => i.is_available_to_clients));
      }

      // Fetch crypto funding
      const cryptoRes = await fetch('/api/admin/crypto-funding');
      if (cryptoRes.ok) {
        const cryptoData = await cryptoRes.json();
        setCryptoFundings(cryptoData.filter((c: CryptoFunding) => c.status === 'active'));
      }
    } catch (error) {
      console.error('Error fetching assets:', error);
    }
  };

  const assignAssetsToClient = async () => {
    if (!selectedClient || selectedAssets.length === 0) return;

    try {
      const response = await fetch('/api/admin/assign-assets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_user_id: selectedClient.user_id,
          asset_type: activeAssetType,
          asset_ids: selectedAssets,
          assignment_amount: assignmentAmount,
          assignment_quantity: assignmentQuantity,
        }),
      });

      if (response.ok) {
        setShowAssignModal(false);
        setSelectedAssets([]);
        setSelectedClient(null);
        alert('Assets successfully assigned to client!');
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error || 'Failed to assign assets'}`);
      }
    } catch (error) {
      console.error('Error assigning assets:', error);
      alert('Failed to assign assets. Please try again.');
    }
  };

  const filteredClients = clients.filter(client => 
    client.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCurrentAssets = (): AssetUnion[] => {
    switch (activeAssetType) {
      case AssetType.Stocks: return stocks;
      case AssetType.Forex: return forexPairs;
      case AssetType.Commodities: return commodities;
      case AssetType.IPO: return ipoStocks;
      case AssetType.Crypto: return cryptoFundings;
      default: return [] as AssetUnion[];
    }
  };

  const getAssetDisplayInfo = (asset: AssetUnion) => {
    if ('stock_symbol' in asset) {
      return { symbol: asset.stock_symbol, name: asset.stock_name, price: asset.current_price };
    }
    if ('pair_symbol' in asset) {
      return { symbol: asset.pair_symbol, name: asset.pair_name, price: asset.current_rate };
    }
    if ('commodity_symbol' in asset) {
      return { symbol: asset.commodity_symbol, name: asset.commodity_name, price: asset.current_price };
    }
    if ('ipo_price' in asset) {
      return { symbol: asset.stock_symbol, name: asset.company_name, price: asset.ipo_price };
    }
    if ('crypto_symbol' in asset) {
      return { symbol: asset.crypto_symbol, name: asset.funding_name, price: asset.price_per_unit };
    }
    return { symbol: '', name: '', price: 0 };
  };

  const assetTypes = [
    { id: AssetType.Stocks, label: 'Stocks', icon: BarChart3, color: 'green' },
    { id: AssetType.Crypto, label: 'Crypto', icon: Coins, color: 'orange' },
    { id: AssetType.Forex, label: 'Forex', icon: DollarSign, color: 'blue' },
    { id: AssetType.Commodities, label: 'Commodities', icon: Package, color: 'amber' },
    { id: AssetType.IPO, label: 'Pre IPO', icon: TrendingUp, color: 'purple' },
  ] as const;

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading client asset management...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <UserPlus className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-white">Client Asset Management</h2>
        </div>
        <p className="text-slate-300">
          Assign trading assets to clients: stocks, crypto, forex, commodities, and pre-IPO markets.
        </p>
      </div>

      {/* Asset Type Selection */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-lg font-bold text-white mb-4">Select Asset Type</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {assetTypes.map((type) => {
            const IconComponent = type.icon;
            const isActive = activeAssetType === type.id;
            return (
              <button
                key={type.id}
                onClick={() => setActiveAssetType(type.id)}
                className={`p-4 rounded-xl border transition-all duration-300 ${
                  isActive
                    ? `bg-${type.color}-600/20 border-${type.color}-500/50 text-${type.color}-300`
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <IconComponent className="w-6 h-6 mx-auto mb-2" />
                <div className="text-sm font-medium">{type.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Client Selection */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Client List */}
          <div className="lg:w-1/2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Select Client</h3>
              <div className="text-sm text-slate-400">{filteredClients.length} active clients</div>
            </div>
            
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filteredClients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className={`w-full p-3 rounded-lg border transition-colors text-left ${
                    selectedClient?.id === client.id
                      ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {client.first_name?.charAt(0) || 'C'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">
                        {client.first_name && client.last_name 
                          ? `${client.first_name} ${client.last_name}`
                          : 'No name set'
                        }
                      </div>
                      <div className="text-sm opacity-75">{client.email}</div>
                    </div>
                    {client.is_verified && <CheckCircle className="w-4 h-4 text-green-400" />}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Asset Selection */}
          <div className="lg:w-1/2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Available {assetTypes.find(t => t.id === activeAssetType)?.label}</h3>
              <button
                onClick={() => selectedClient && setShowAssignModal(true)}
                disabled={!selectedClient || selectedAssets.length === 0}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Assign to Client ({selectedAssets.length})
              </button>
            </div>

            {selectedClient ? (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {getCurrentAssets().map((asset) => {
                  const { symbol, name, price } = getAssetDisplayInfo(asset);
                  const isSelected = selectedAssets.includes(asset.id);
                  
                  return (
                    <button
                      key={asset.id}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedAssets(selectedAssets.filter(id => id !== asset.id));
                        } else {
                          setSelectedAssets([...selectedAssets, asset.id]);
                        }
                      }}
                      className={`w-full p-3 rounded-lg border transition-colors text-left ${
                        isSelected
                          ? 'bg-green-600/20 border-green-500/50 text-green-300'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{symbol}</div>
                          <div className="text-sm opacity-75">{name}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">${price.toFixed(4)}</div>
                          {isSelected && <CheckCircle className="w-4 h-4 text-green-400 ml-auto mt-1" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">Select a client to view available assets</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assignment Modal */}
      {showAssignModal && selectedClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Assign Assets</h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Client</label>
                <div className="p-3 bg-black/25 rounded-lg border border-white/10">
                  <div className="font-medium text-white">
                    {selectedClient.first_name} {selectedClient.last_name}
                  </div>
                  <div className="text-sm text-slate-400">{selectedClient.email}</div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Asset Type: {assetTypes.find(t => t.id === activeAssetType)?.label}
                </label>
                <div className="text-sm text-slate-400">
                  {selectedAssets.length} asset(s) selected
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Starting Balance (USD)
                </label>
                <input
                  type="number"
                  value={assignmentAmount}
                  onChange={(e) => setAssignmentAmount(Number(e.target.value))}
                  min="0"
                  step="100"
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Default Position Size
                </label>
                <input
                  type="number"
                  value={assignmentQuantity}
                  onChange={(e) => setAssignmentQuantity(Number(e.target.value))}
                  min="1"
                  step="1"
                  className="w-full px-3 py-2 bg-black/25 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="flex-1 px-4 py-2 text-slate-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={assignAssetsToClient}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  Assign Assets
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
