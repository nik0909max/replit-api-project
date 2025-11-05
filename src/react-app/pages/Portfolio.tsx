import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ClientPortfolioOverview from '../components/ClientPortfolioOverview';
import FundsManagement from '../components/FundsManagement';

export default function Portfolio() {
  const [activeTab, setActiveTab] = useState<'overview' | 'funds'>('overview');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1">
          {/* Tab Navigation */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-2 mb-6 border border-white/10">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'overview'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Portfolio Overview
              </button>
              <button
                onClick={() => setActiveTab('funds')}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === 'funds'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Add Funds
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' ? (
            <ClientPortfolioOverview />
          ) : (
            <FundsManagement />
          )}
        </main>
      </div>
    </div>
  );
}
