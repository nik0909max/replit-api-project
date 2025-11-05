import { useState } from 'react';
import { Shield, Plus, TrendingUp } from 'lucide-react';
import Layout from '../components/Layout';
import StockManagement from '../components/StockManagement';
import IPOManagement from '../components/IPOManagement';

export default function TestAdmin() {
  const [activeTab, setActiveTab] = useState('stocks');

  return (
    <Layout>
      <div className="space-y-6">
        {/* Admin Header */}
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-purple-400" />
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          </div>
          <p className="text-slate-300">
            Manage stocks, IPOs, and financial instruments
          </p>
          
          {/* Tab Navigation */}
          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setActiveTab('stocks')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'stocks'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Plus className="w-4 h-4" />
              Add Stocks
            </button>
            <button
              onClick={() => setActiveTab('ipo')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'ipo'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Add IPOs
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'stocks' && <StockManagement />}
        {activeTab === 'ipo' && <IPOManagement />}
      </div>
    </Layout>
  );
}
