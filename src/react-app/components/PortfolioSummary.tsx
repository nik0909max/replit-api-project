import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { PieChart, RefreshCw, MoreHorizontal, Wallet, TrendingUp, BarChart3, Bitcoin, ArrowUp, ArrowDown } from 'lucide-react';
import { portfolioStats } from '../lib/data';
import { useLanguage } from '../hooks/useLanguage';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PortfolioSummary() {
  const { t } = useLanguage();
  const chartData = {
    labels: [t('markets.stocks'), t('markets.crypto'), t('portfolio.bonds'), t('portfolio.cash'), t('markets.commodities')],
    datasets: [
      {
        data: [
          portfolioStats.stocks.percentage,
          portfolioStats.crypto.percentage,
          portfolioStats.bonds.percentage,
          portfolioStats.cash.percentage,
          portfolioStats.commodities.percentage
        ],
        backgroundColor: [
          '#3b82f6',
          '#0d9488',
          '#f59e0b',
          '#8b5cf6',
          '#ef4444'
        ],
        borderWidth: 0,
        hoverOffset: 15
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#f0f4f8',
          font: {
            size: 12
          },
          padding: 15,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: { label: string; raw: number }) {
            return `${context.label}: ${context.raw}%`;
          }
        }
      }
    },
    cutout: '60%'
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatChange = (change: number) => {
    const isPositive = change >= 0;
    return (
      <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        {isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
        {isPositive ? '+' : ''}{change}%
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-slate-900/80 via-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl shadow-black/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-blue-500/15 via-purple-500/10 to-transparent blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-green-500/15 via-teal-500/10 to-transparent blur-2xl"></div>
      
      {/* Header */}
      <div className="relative flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="relative p-2 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-xl border border-white/10 shadow-lg shadow-blue-500/25">
            <PieChart className="w-5 h-5 text-blue-300 drop-shadow-lg" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10 blur-lg rounded-xl"></div>
          </div>
          <div>
            <h2 className="text-lg font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
              {t('portfolio.summary')}
            </h2>
            <p className="text-slate-300 text-xs opacity-80">{t('portfolio.realTimePerformance')}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="relative p-2 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-lg transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group">
            <RefreshCw className="w-4 h-4 text-slate-300 group-hover:text-white transition-colors" />
          </button>
          <button className="relative p-2 bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 rounded-lg transition-all duration-300 border border-white/10 shadow-lg hover:shadow-xl hover:transform hover:scale-105 group">
            <MoreHorizontal className="w-4 h-4 text-slate-300 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
        <div className="bg-black/20 rounded-xl p-2">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400">{t('portfolio.totalValue')}</span>
          </div>
          <div className="text-lg font-bold text-white mb-1">
            {formatCurrency(portfolioStats.totalValue)}
          </div>
          <div className="flex items-center gap-1 text-xs text-green-400">
            <ArrowUp className="w-3 h-3" />
            +{portfolioStats.dailyChange}% {t('portfolio.today')}
          </div>
        </div>

        <div className="bg-black/20 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-xs text-slate-400">{t('portfolio.dailyGain')}</span>
          </div>
          <div className="text-xl font-bold text-green-400 mb-1">
            {formatCurrency(portfolioStats.dailyGain)}
          </div>
          <div className="flex items-center gap-1 text-xs text-green-400">
            <ArrowUp className="w-3 h-3" />
            +{portfolioStats.dailyChange}%
          </div>
        </div>

        <div className="bg-black/20 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400">{t('markets.stocks')}</span>
          </div>
          <div className="text-xl font-bold text-white mb-1">
            {formatCurrency(portfolioStats.stocks.value)}
          </div>
          <div className="text-xs text-slate-400">
            {portfolioStats.stocks.percentage}% {t('portfolio.ofPortfolio')}
          </div>
        </div>

        <div className="bg-black/20 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <Bitcoin className="w-4 h-4 text-orange-400" />
            <span className="text-xs text-slate-400">{t('markets.crypto')}</span>
          </div>
          <div className="text-xl font-bold text-white mb-1">
            {formatCurrency(portfolioStats.crypto.value)}
          </div>
          <div className="text-xs text-slate-400">
            {portfolioStats.crypto.percentage}% {t('portfolio.ofPortfolio')}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-black/20 rounded-xl p-2">
        <h3 className="text-sm font-semibold text-white mb-2">{t('portfolio.allocation')}</h3>
        <div className="h-32">
          <Doughnut data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="mt-3 bg-black/20 rounded-xl p-2">
        <h3 className="text-sm font-semibold text-white mb-2">{t('portfolio.assetPerformance')}</h3>
        <div className="space-y-1">
          {[
            { ...portfolioStats.stocks, icon: BarChart3, color: 'text-blue-400' },
            { ...portfolioStats.crypto, icon: Bitcoin, color: 'text-orange-400' },
            { ...portfolioStats.bonds, icon: TrendingUp, color: 'text-yellow-400' },
            { ...portfolioStats.cash, icon: Wallet, color: 'text-purple-400' },
            { ...portfolioStats.commodities, icon: TrendingUp, color: 'text-red-400' }
          ].map((asset, index) => {
            const Icon = asset.icon;
            return (
              <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${asset.color}`} />
                  <span className="text-white font-medium text-sm">{asset.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-300 font-medium text-sm">
                    {formatCurrency(asset.value)}
                  </span>
                  <span className="text-slate-400 text-xs">
                    {asset.percentage}%
                  </span>
                  {formatChange(asset.change)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
