import { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bot, Zap, Plus, TrendingUp, Activity, Settings, Play, Pause } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Algorithm {
  id: number;
  name: string;
  status: 'active' | 'paused' | 'stopped';
  profit: string;
  positions: number;
  winRate: string;
  description?: string;
  riskLevel?: 'low' | 'medium' | 'high';
}

export default function TradingAlgorithms() {
  const { t } = useLanguage();
  const [todayProfit, setTodayProfit] = useState(2842);
  const [activePositions] = useState(24);
  const [isLive] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [algorithms, setAlgorithms] = useState<Algorithm[]>([
    {
      id: 1,
      name: t('algorithms.momentumTracker'),
      status: 'active',
      profit: '+$1,247',
      positions: 8,
      winRate: '73%',
      description: t('algorithms.momentumTrackerDesc'),
      riskLevel: 'medium'
    },
    {
      id: 2,
      name: t('algorithms.meanReversion'),
      status: 'active',
      profit: '+$892',
      positions: 5,
      winRate: '68%',
      description: t('algorithms.meanReversionDesc'),
      riskLevel: 'low'
    },
    {
      id: 3,
      name: t('algorithms.volatilityArbitrage'),
      status: 'paused',
      profit: '+$703',
      positions: 11,
      winRate: '81%',
      description: t('algorithms.volatilityArbitrageDesc'),
      riskLevel: 'high'
    }
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const change = (Math.random() - 0.3) * 100; // -30 to +70
      setTodayProfit(prev => Math.max(0, prev + change));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const weeklyData = {
    labels: [t('algorithms.mon'), t('algorithms.tue'), t('algorithms.wed'), t('algorithms.thu'), t('algorithms.fri')],
    datasets: [
      {
        label: t('algorithms.dailyProfit'),
        data: [1200, 950, 1820, 1540, todayProfit],
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function(context: { raw: number }) {
            return `$${context.raw.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#94a3b8',
          callback: function(value: number | string) {
            const num = typeof value === 'number' ? value : Number(value);
            return '$' + (isNaN(num) ? String(value) : num.toLocaleString());
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#94a3b8'
        }
      }
    }
  };

  const handleAddAlgorithm = () => {
    setShowAddModal(true);
  };

  const handleToggleAlgorithm = (id: number) => {
    setAlgorithms(prev => prev.map(algo => 
      algo.id === id 
        ? { ...algo, status: algo.status === 'active' ? 'paused' : 'active' }
        : algo
    ));
  };

  const AddAlgorithmModal = () => {
    const [newAlgo, setNewAlgo] = useState({
      name: '',
      description: '',
      riskLevel: 'medium' as 'low' | 'medium' | 'high'
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const newAlgorithm: Algorithm = {
        id: algorithms.length + 1,
        name: newAlgo.name,
        status: 'paused',
        profit: '+$0',
        positions: 0,
        winRate: '0%',
        description: newAlgo.description,
        riskLevel: newAlgo.riskLevel
      };
      setAlgorithms(prev => [...prev, newAlgorithm]);
      setShowAddModal(false);
      setNewAlgo({ name: '', description: '', riskLevel: 'medium' });
    };

    if (!showAddModal) return null;

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">{t('algorithms.addNew')}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('algorithms.algorithmName')}
              </label>
              <input
                type="text"
                value={newAlgo.name}
                onChange={(e) => setNewAlgo(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder={t('algorithms.namePlaceholder')}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('common.description')}
              </label>
              <textarea
                value={newAlgo.description}
                onChange={(e) => setNewAlgo(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                rows={3}
                placeholder={t('algorithms.descPlaceholder')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {t('algorithms.riskLevel')}
              </label>
              <select
                value={newAlgo.riskLevel}
                onChange={(e) => setNewAlgo(prev => ({ ...prev, riskLevel: e.target.value as 'low' | 'medium' | 'high' }))}
                className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="low">{t('algorithms.lowRisk')}</option>
                <option value="medium">{t('algorithms.mediumRisk')}</option>
                <option value="high">{t('algorithms.highRisk')}</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-white/10"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white rounded-lg transition-colors"
              >
                {t('algorithms.addAlgorithm')}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-slate-900/80 via-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl shadow-black/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-green-500/15 via-emerald-500/10 to-transparent blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-blue-500/15 via-cyan-500/10 to-transparent blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-gradient-to-r from-purple-500/10 to-pink-500/10 blur-2xl transform -translate-x-1/2 -translate-y-1/2"></div>
      
      {/* Header */}
      <div className="relative flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="relative p-3 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-2xl border border-white/10 shadow-lg shadow-green-500/25">
            <Bot className="w-7 h-7 text-green-300 drop-shadow-lg" />
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 blur-xl rounded-2xl"></div>
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-green-100 to-emerald-200 bg-clip-text text-transparent drop-shadow-lg">
              {t('admin.tradingAlgorithms')}
            </h2>
            <p className="text-slate-300 text-sm opacity-80 mt-1">{t('algorithms.automatedStrategies')}</p>
          </div>
        </div>
        <button 
          onClick={handleAddAlgorithm}
          className="relative p-3 bg-gradient-to-r from-green-500/20 to-emerald-600/20 hover:from-green-500/30 hover:to-emerald-600/30 rounded-xl transition-all duration-300 border border-white/10 shadow-lg hover:shadow-2xl hover:shadow-green-500/25 hover:transform hover:scale-105 group"
          title={t('algorithms.addNew')}
        >
          <Plus className="w-5 h-5 text-green-300 group-hover:text-white transition-colors drop-shadow-lg" />
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-600/10 blur-lg rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </button>
      </div>

      {/* Algorithm Performance */}
      <div className="bg-black/20 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h3 className="font-semibold text-white">{t('algorithms.algorithmPerformance')}</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
            <span className={`text-sm ${isLive ? 'text-green-400' : 'text-red-400'}`}>
              {isLive ? t('algorithms.liveTrading') : t('algorithms.offline')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-black/30 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-green-400 mb-2">
              +${todayProfit.toLocaleString()}
            </div>
            <div className="text-sm text-slate-400">{t('algorithms.todaysProfit')}</div>
          </div>
          <div className="bg-black/30 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-white mb-2">
              {activePositions}
            </div>
            <div className="text-sm text-slate-400">{t('algorithms.activePositions')}</div>
          </div>
        </div>

        {/* Weekly Performance Chart */}
        <div className="h-48">
          <Bar data={weeklyData} options={chartOptions} />
        </div>
      </div>

      {/* Algorithm List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">{t('algorithms.activeAlgorithms')}</h3>
        {algorithms.map((algo) => (
          <div key={algo.id} className="bg-black/20 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">{algo.name}</h4>
                  {algo.description && (
                    <p className="text-xs text-slate-400 mt-1 max-w-md">{algo.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      algo.status === 'active' 
                        ? 'bg-green-500/20 text-green-400' 
                        : algo.status === 'paused'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {algo.status === 'active' ? t('common.active') : 
                       algo.status === 'paused' ? t('algorithms.paused') : 
                       t('algorithms.stopped')}
                    </span>
                    <span className="text-slate-400 text-sm">{algo.positions} {t('trading.positions')}</span>
                    {algo.riskLevel && (
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        algo.riskLevel === 'low' ? 'bg-green-500/20 text-green-400' :
                        algo.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {algo.riskLevel === 'low' ? t('algorithms.lowRisk') :
                         algo.riskLevel === 'medium' ? t('algorithms.mediumRisk') :
                         t('algorithms.highRisk')} {t('algorithms.risk')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-lg font-bold text-green-400">{algo.profit}</div>
                  <div className="text-sm text-slate-400">{t('algorithms.winRate')}: {algo.winRate}</div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleToggleAlgorithm(algo.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      algo.status === 'active' 
                        ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30' 
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                    }`}
                    title={algo.status === 'active' ? t('algorithms.pauseAlgorithm') : t('algorithms.startAlgorithm')}
                  >
                    {algo.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    className="p-2 bg-slate-600/20 text-slate-400 hover:bg-slate-600/30 hover:text-white rounded-lg transition-colors"
                    title={t('algorithms.configureAlgorithm')}
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Market Analysis Section */}
      <div className="mt-6 bg-black/20 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">{t('algorithms.marketAnalysis')}</h3>
          <TrendingUp className="w-5 h-5 text-teal-400" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-black/30 rounded-lg p-4">
            <div className="text-sm text-slate-400 mb-1">{t('algorithms.marketSentiment')}</div>
            <div className="text-xl font-bold text-green-400">{t('algorithms.bullish')}</div>
            <div className="text-xs text-slate-500">{t('algorithms.basedOnIndicators')}</div>
          </div>
          <div className="bg-black/30 rounded-lg p-4">
            <div className="text-sm text-slate-400 mb-1">{t('algorithms.volatilityIndex')}</div>
            <div className="text-xl font-bold text-yellow-400">{t('algorithms.medium')}</div>
            <div className="text-xs text-slate-500">VIX: 18.2</div>
          </div>
          <div className="bg-black/30 rounded-lg p-4">
            <div className="text-sm text-slate-400 mb-1">{t('algorithms.nextSignal')}</div>
            <div className="text-xl font-bold text-blue-400">2.5 {t('algorithms.min')}</div>
            <div className="text-xs text-slate-500">{t('algorithms.estimated')}</div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-blue-500/20">
          <p className="text-sm text-slate-300">
            <strong className="text-blue-400">{t('algorithms.marketAlert')}:</strong> {t('algorithms.marketAlertMessage')}
          </p>
        </div>
      </div>

      {/* Add Algorithm Modal */}
      <AddAlgorithmModal />
    </div>
  );
}
