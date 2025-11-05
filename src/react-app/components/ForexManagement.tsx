import React, { useState } from 'react';
import { PlusCircle, Save, AlertCircle } from 'lucide-react';

interface ForexFormData {
  pairSymbol: string;
  pairName: string;
  baseCurrency: string;
  quoteCurrency: string;
  currentRate: string;
  spread: string;
  minimumTradeSize: string;
  maximumLeverage: string;
  tradingHours: string;
  description: string;
  isActive: boolean;
}

const ForexManagement: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ForexFormData>({
    pairSymbol: '',
    pairName: '',
    baseCurrency: '',
    quoteCurrency: '',
    currentRate: '',
    spread: '',
    minimumTradeSize: '',
    maximumLeverage: '100',
    tradingHours: '24/5',
    description: '',
    isActive: true
  });

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD', 'CNY', 'KRW', 'SGD', 'HKD'];

  const handleInputChange = (field: keyof ForexFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFormData({
        pairSymbol: '',
        pairName: '',
        baseCurrency: '',
        quoteCurrency: '',
        currentRate: '',
        spread: '',
        minimumTradeSize: '',
        maximumLeverage: '100',
        tradingHours: '24/5',
        description: '',
        isActive: true
      });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving forex pair:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Forex Management</h2>
          <p className="text-slate-400">Add and manage foreign exchange currency pairs</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add Forex Pair
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-teal-500/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-5 w-5 text-teal-400 mr-2" />
              <h3 className="text-lg font-semibold text-white">Add New Forex Pair</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="pairSymbol" className="text-sm font-medium text-slate-300">
                  Pair Symbol *
                </label>
                <input
                  id="pairSymbol"
                  value={formData.pairSymbol}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('pairSymbol', e.target.value.toUpperCase())}
                  placeholder="e.g., EURUSD"
                  required
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="pairName" className="text-sm font-medium text-slate-300">
                  Pair Name *
                </label>
                <input
                  id="pairName"
                  value={formData.pairName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('pairName', e.target.value)}
                  placeholder="e.g., Euro / US Dollar"
                  required
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="baseCurrency" className="text-sm font-medium text-slate-300">
                  Base Currency *
                </label>
                <select 
                  id="baseCurrency"
                  value={formData.baseCurrency} 
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleInputChange('baseCurrency', e.target.value)}
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                >
                  <option value="">Select base currency</option>
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="quoteCurrency" className="text-sm font-medium text-slate-300">
                  Quote Currency *
                </label>
                <select 
                  id="quoteCurrency"
                  value={formData.quoteCurrency} 
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleInputChange('quoteCurrency', e.target.value)}
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                >
                  <option value="">Select quote currency</option>
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="currentRate" className="text-sm font-medium text-slate-300">
                  Current Exchange Rate *
                </label>
                <input
                  id="currentRate"
                  type="number"
                  step="0.00001"
                  value={formData.currentRate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('currentRate', e.target.value)}
                  placeholder="e.g., 1.08500"
                  required
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="spread" className="text-sm font-medium text-slate-300">
                  Spread (pips) *
                </label>
                <input
                  id="spread"
                  type="number"
                  step="0.1"
                  value={formData.spread}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('spread', e.target.value)}
                  placeholder="e.g., 1.5"
                  required
                  className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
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
                placeholder="Brief description of the forex pair..."
                rows={3}
                className="bg-black/25 border border-teal-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 w-full"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('isActive', e.target.checked)}
                className="rounded border-teal-300 text-teal-600 focus:ring-teal-500"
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
                className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save Forex Pair'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sample Forex Data */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-xl font-bold text-white mb-6">Current Forex Pairs</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">Pair</th>
                <th className="text-left py-3 text-slate-400 font-medium">Name</th>
                <th className="text-left py-3 text-slate-400 font-medium">Current Rate</th>
                <th className="text-left py-3 text-slate-400 font-medium">Daily Change</th>
                <th className="text-left py-3 text-slate-400 font-medium">Spread</th>
                <th className="text-left py-3 text-slate-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-teal-400 font-mono">EUR/USD</td>
                <td className="py-4 text-white">Euro / US Dollar</td>
                <td className="py-4 text-green-400">1.08750</td>
                <td className="py-4 text-green-400">+0.25%</td>
                <td className="py-4 text-slate-300">1.2 pips</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-teal-400 font-mono">GBP/USD</td>
                <td className="py-4 text-white">British Pound / US Dollar</td>
                <td className="py-4 text-green-400">1.27850</td>
                <td className="py-4 text-red-400">-0.15%</td>
                <td className="py-4 text-slate-300">1.5 pips</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-teal-400 font-mono">USD/JPY</td>
                <td className="py-4 text-white">US Dollar / Japanese Yen</td>
                <td className="py-4 text-green-400">149.250</td>
                <td className="py-4 text-green-400">+0.45%</td>
                <td className="py-4 text-slate-300">1.8 pips</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-teal-400 font-mono">AUD/USD</td>
                <td className="py-4 text-white">Australian Dollar / US Dollar</td>
                <td className="py-4 text-green-400">0.67250</td>
                <td className="py-4 text-green-400">+0.32%</td>
                <td className="py-4 text-slate-300">1.6 pips</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-teal-400 font-mono">USD/CHF</td>
                <td className="py-4 text-white">US Dollar / Swiss Franc</td>
                <td className="py-4 text-green-400">0.89650</td>
                <td className="py-4 text-red-400">-0.08%</td>
                <td className="py-4 text-slate-300">1.4 pips</td>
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

export default ForexManagement;
