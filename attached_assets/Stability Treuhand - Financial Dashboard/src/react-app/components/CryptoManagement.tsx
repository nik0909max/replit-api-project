import React, { useState } from 'react';
import { PlusCircle, Save, AlertCircle } from 'lucide-react';

interface CryptoFormData {
  name: string;
  symbol: string;
  price: string;
  marketCap: string;
  volume: string;
  change24h: string;
  description: string;
  category: string;
  website: string;
  isActive: boolean;
}

const CryptoManagement: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CryptoFormData>({
    name: '',
    symbol: '',
    price: '',
    marketCap: '',
    volume: '',
    change24h: '',
    description: '',
    category: 'cryptocurrency',
    website: '',
    isActive: true
  });

  const handleInputChange = (field: keyof CryptoFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Here you would make an API call to save the crypto data
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      // Reset form after successful submission
      setFormData({
        name: '',
        symbol: '',
        price: '',
        marketCap: '',
        volume: '',
        change24h: '',
        description: '',
        category: 'cryptocurrency',
        website: '',
        isActive: true
      });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving crypto:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Crypto Management</h2>
          <p className="text-gray-600">Add and manage cryptocurrency listings</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Cryptocurrency
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-yellow-500/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-800">Add New Cryptocurrency</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-slate-300">
                  Cryptocurrency Name *
                </label>
                <input
                  id="name"
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Bitcoin"
                  required
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="symbol" className="text-sm font-medium text-slate-300">
                  Symbol *
                </label>
                <input
                  id="symbol"
                  value={formData.symbol}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('symbol', e.target.value.toUpperCase())}
                  placeholder="e.g., BTC"
                  required
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="price" className="text-sm font-medium text-slate-300">
                  Current Price (USD) *
                </label>
                <input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('price', e.target.value)}
                  placeholder="e.g., 45000.00"
                  required
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="marketCap" className="text-sm font-medium text-slate-300">
                  Market Cap (USD)
                </label>
                <input
                  id="marketCap"
                  type="number"
                  value={formData.marketCap}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('marketCap', e.target.value)}
                  placeholder="e.g., 850000000000"
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="volume" className="text-sm font-medium text-slate-300">
                  24h Volume (USD)
                </label>
                <input
                  id="volume"
                  type="number"
                  value={formData.volume}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('volume', e.target.value)}
                  placeholder="e.g., 25000000000"
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="change24h" className="text-sm font-medium text-slate-300">
                  24h Change (%)
                </label>
                <input
                  id="change24h"
                  type="number"
                  step="0.01"
                  value={formData.change24h}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('change24h', e.target.value)}
                  placeholder="e.g., 2.45 or -1.23"
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category" className="text-sm font-medium text-slate-300">
                  Category
                </label>
                <select 
                  id="category"
                  value={formData.category} 
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleInputChange('category', e.target.value)}
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="cryptocurrency">Cryptocurrency</option>
                  <option value="defi">DeFi</option>
                  <option value="nft">NFT</option>
                  <option value="stablecoin">Stablecoin</option>
                  <option value="meme">Meme Coin</option>
                  <option value="gaming">Gaming</option>
                  <option value="metaverse">Metaverse</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="website" className="text-sm font-medium text-slate-300">
                  Website URL
                </label>
                <input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('website', e.target.value)}
                  placeholder="https://bitcoin.org"
                  className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium text-slate-300">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange('description', e.target.value)}
                placeholder="Brief description of the cryptocurrency..."
                rows={3}
                className="bg-black/25 border border-yellow-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 w-full"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => handleInputChange('isActive', e.target.checked)}
                className="rounded border-yellow-300 text-yellow-600 focus:ring-yellow-500"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-slate-300">
                Active for trading
              </label>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-slate-600 text-slate-300 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save Cryptocurrency'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sample Crypto Data */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-xl font-bold text-white mb-6">Current Cryptocurrencies</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">Name</th>
                <th className="text-left py-3 text-slate-400 font-medium">Symbol</th>
                <th className="text-left py-3 text-slate-400 font-medium">Price</th>
                <th className="text-left py-3 text-slate-400 font-medium">24h Change</th>
                <th className="text-left py-3 text-slate-400 font-medium">Market Cap</th>
                <th className="text-left py-3 text-slate-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Bitcoin</td>
                <td className="py-4 text-yellow-400 font-mono">BTC</td>
                <td className="py-4 text-green-400">$43,250.00</td>
                <td className="py-4 text-green-400">+2.45%</td>
                <td className="py-4 text-slate-300">$847.2B</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Ethereum</td>
                <td className="py-4 text-yellow-400 font-mono">ETH</td>
                <td className="py-4 text-green-400">$2,650.00</td>
                <td className="py-4 text-green-400">+1.85%</td>
                <td className="py-4 text-slate-300">$318.7B</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Binance Coin</td>
                <td className="py-4 text-yellow-400 font-mono">BNB</td>
                <td className="py-4 text-green-400">$315.50</td>
                <td className="py-4 text-red-400">-0.75%</td>
                <td className="py-4 text-slate-300">$48.6B</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Solana</td>
                <td className="py-4 text-yellow-400 font-mono">SOL</td>
                <td className="py-4 text-green-400">$98.75</td>
                <td className="py-4 text-green-400">+5.23%</td>
                <td className="py-4 text-slate-300">$42.1B</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Cardano</td>
                <td className="py-4 text-yellow-400 font-mono">ADA</td>
                <td className="py-4 text-green-400">$0.485</td>
                <td className="py-4 text-green-400">+3.12%</td>
                <td className="py-4 text-slate-300">$17.2B</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CryptoManagement;
