import React, { useState } from 'react';
import { PlusCircle, Save, AlertCircle } from 'lucide-react';

interface CommodityFormData {
  commodityName: string;
  commoditySymbol: string;
  category: string;
  currentPrice: string;
  unit: string;
  minimumTradeSize: string;
  contractSize: string;
  marginRequirement: string;
  tradingHours: string;
  exchange: string;
  expiryDate: string;
  description: string;
  isActive: boolean;
}

const CommoditiesManagement: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CommodityFormData>({
    commodityName: '',
    commoditySymbol: '',
    category: 'metals',
    currentPrice: '',
    unit: '',
    minimumTradeSize: '',
    contractSize: '',
    marginRequirement: '',
    tradingHours: '',
    exchange: '',
    expiryDate: '',
    description: '',
    isActive: true
  });

  const categories = [
    { value: 'metals', label: 'Precious Metals' },
    { value: 'energy', label: 'Energy' },
    { value: 'agriculture', label: 'Agriculture' },
    { value: 'livestock', label: 'Livestock' },
    { value: 'industrial', label: 'Industrial Metals' },
    { value: 'soft', label: 'Soft Commodities' }
  ];

  

  const handleInputChange = (field: keyof CommodityFormData, value: string | boolean) => {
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
        commodityName: '',
        commoditySymbol: '',
        category: 'metals',
        currentPrice: '',
        unit: '',
        minimumTradeSize: '',
        contractSize: '',
        marginRequirement: '',
        tradingHours: '',
        exchange: '',
        expiryDate: '',
        description: '',
        isActive: true
      });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving commodity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Commodities Management</h2>
          <p className="text-slate-400">Add and manage commodity trading instruments</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add Commodity
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-amber-500/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-5 w-5 text-amber-400 mr-2" />
              <h3 className="text-lg font-semibold text-white">Add New Commodity</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="commodityName" className="text-sm font-medium text-slate-300">
                  Commodity Name *
                </label>
                <input
                  id="commodityName"
                  value={formData.commodityName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('commodityName', e.target.value)}
                  placeholder="e.g., Gold"
                  required
                  className="bg-black/25 border border-amber-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="commoditySymbol" className="text-sm font-medium text-slate-300">
                  Symbol *
                </label>
                <input
                  id="commoditySymbol"
                  value={formData.commoditySymbol}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('commoditySymbol', e.target.value.toUpperCase())}
                  placeholder="e.g., GOLD or GC"
                  required
                  className="bg-black/25 border border-amber-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category" className="text-sm font-medium text-slate-300">
                  Category *
                </label>
                <select 
                  id="category"
                  value={formData.category} 
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleInputChange('category', e.target.value)}
                  className="bg-black/25 border border-amber-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 w-full"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="currentPrice" className="text-sm font-medium text-slate-300">
                  Current Price *
                </label>
                <input
                  id="currentPrice"
                  type="number"
                  step="0.01"
                  value={formData.currentPrice}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('currentPrice', e.target.value)}
                  placeholder="e.g., 1950.50"
                  required
                  className="bg-black/25 border border-amber-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full"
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
                placeholder="Brief description of the commodity..."
                rows={3}
                className="bg-black/25 border border-amber-500/30 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 w-full"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleInputChange('isActive', e.target.checked)}
                className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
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
                className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save Commodity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sample Commodities Data */}
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
        <h3 className="text-xl font-bold text-white mb-6">Current Commodities</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">Name</th>
                <th className="text-left py-3 text-slate-400 font-medium">Symbol</th>
                <th className="text-left py-3 text-slate-400 font-medium">Category</th>
                <th className="text-left py-3 text-slate-400 font-medium">Current Price</th>
                <th className="text-left py-3 text-slate-400 font-medium">Daily Change</th>
                <th className="text-left py-3 text-slate-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Gold</td>
                <td className="py-4 text-amber-400 font-mono">GOLD</td>
                <td className="py-4 text-slate-300">Precious Metals</td>
                <td className="py-4 text-green-400">$1,952.50</td>
                <td className="py-4 text-green-400">+0.85%</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Silver</td>
                <td className="py-4 text-amber-400 font-mono">SILVER</td>
                <td className="py-4 text-slate-300">Precious Metals</td>
                <td className="py-4 text-green-400">$24.85</td>
                <td className="py-4 text-green-400">+1.25%</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Crude Oil</td>
                <td className="py-4 text-amber-400 font-mono">WTI</td>
                <td className="py-4 text-slate-300">Energy</td>
                <td className="py-4 text-green-400">$73.25</td>
                <td className="py-4 text-red-400">-0.65%</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Natural Gas</td>
                <td className="py-4 text-amber-400 font-mono">NG</td>
                <td className="py-4 text-slate-300">Energy</td>
                <td className="py-4 text-green-400">$2.85</td>
                <td className="py-4 text-green-400">+2.15%</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Copper</td>
                <td className="py-4 text-amber-400 font-mono">COPPER</td>
                <td className="py-4 text-slate-300">Industrial Metals</td>
                <td className="py-4 text-green-400">$3.75</td>
                <td className="py-4 text-green-400">+0.45%</td>
                <td className="py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full border bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </span>
                </td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 text-white">Wheat</td>
                <td className="py-4 text-amber-400 font-mono">WHEAT</td>
                <td className="py-4 text-slate-300">Agriculture</td>
                <td className="py-4 text-green-400">$5.25</td>
                <td className="py-4 text-red-400">-1.25%</td>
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

export default CommoditiesManagement;
