import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { Microscope, FileText, TrendingUp, Download, ExternalLink, Building, Rocket, Sparkles, AlertCircle } from 'lucide-react';

export default function Research() {
  const reports = [
    {
      title: 'Q4 2024 Market Outlook',
      type: 'Market Analysis',
      date: 'Dec 28, 2024',
      summary: 'Comprehensive analysis of global market trends and predictions for the upcoming quarter.',
      status: 'New'
    },
    {
      title: 'Tech Sector Deep Dive',
      type: 'Sector Analysis',
      date: 'Dec 25, 2024',
      summary: 'In-depth research on technology stocks and emerging trends in AI and semiconductor industries.',
      status: 'Featured'
    },
    {
      title: 'ESG Investment Opportunities',
      type: 'Thematic Research',
      date: 'Dec 22, 2024',
      summary: 'Environmental, Social, and Governance investment opportunities and risk assessments.',
      status: 'Popular'
    },
    {
      title: 'Emerging Markets Update',
      type: 'Regional Analysis',
      date: 'Dec 20, 2024',
      summary: 'Latest developments in emerging markets with focus on Asia-Pacific and Latin America.',
      status: 'Updated'
    }
  ];

  const insights = [
    {
      title: 'Market Volatility Analysis',
      description: 'Current market volatility levels and implications for portfolio management.',
      impact: 'High'
    },
    {
      title: 'Interest Rate Outlook',
      description: 'Federal Reserve policy expectations and impact on various asset classes.',
      impact: 'Medium'
    },
    {
      title: 'Cryptocurrency Regulation',
      description: 'Global regulatory developments affecting digital asset markets.',
      impact: 'High'
    }
  ];

  const privateMarketInsights = [
    {
      title: 'ServiceTitan Upcoming IPO',
      category: 'IPO Watch',
      date: '2025 Expected',
      description: 'Software platform for trades sector could start trading publicly in 2025. ServiceTitan filed Form S-1 with SEC.',
      impact: 'High',
      icon: 'Building',
      status: 'Filed'
    },
    {
      title: 'Startup Trends: 2025 IPO Pipeline',
      category: 'Market Trends',
      date: 'Q3 2024 Analysis',
      description: 'Several high-profile firms announced or reported planning 2025 IPOs during Q3. Public offering market looks ahead to strong 2025.',
      impact: 'Medium',
      icon: 'Rocket',
      status: 'Active'
    },
    {
      title: 'Rise of New Unicorns',
      category: 'Private Markets',
      date: 'Ongoing',
      description: 'AI remains largest sector by capitalization (>50% of 2025 unicorns). Cross-sector innovation signals ecosystem rebalancing.',
      impact: 'High',
      icon: 'Sparkles',
      status: 'Trending'
    },
    {
      title: 'AI Government Contracts',
      category: 'AI & Government',
      date: 'Recent',
      description: '3 AI companies approved for U.S. government use. Anthropic offers Claude to government for $1. Perplexity bids for Google Chrome.',
      impact: 'Medium',
      icon: 'AlertCircle',
      status: 'Breaking'
    }
  ];

  const getStatusColor = (status: string) => {
    const colors = {
      'New': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Featured': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Popular': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Updated': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  const getImpactColor = (impact: string) => {
    const colors = {
      'High': 'text-red-400',
      'Medium': 'text-yellow-400',
      'Low': 'text-green-400'
    };
    return colors[impact as keyof typeof colors] || 'text-gray-400';
  };

  const getInsightStatusColor = (status: string) => {
    const colors = {
      'Filed': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Active': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Trending': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Breaking': 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  const getInsightIcon = (iconName: string) => {
    const icons = {
      'Building': Building,
      'Rocket': Rocket,
      'Sparkles': Sparkles,
      'AlertCircle': AlertCircle
    };
    const IconComponent = icons[iconName as keyof typeof icons];
    return IconComponent ? <IconComponent className="w-5 h-5" /> : <Building className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* Research Header */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <Microscope className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Research Center</h1>
            </div>
            <p className="text-slate-300">
              Access premium research reports, market analysis, and investment insights from our team of experts.
            </p>
          </div>

          {/* Research Reports */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Latest Research Reports</h2>
              <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
                <Download className="w-4 h-4" />
                Download All
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {reports.map((report, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-1">{report.title}</h3>
                      <p className="text-sm text-slate-400 mb-2">{report.type} • {report.date}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-slate-300 mb-4">{report.summary}</p>
                  
                  <div className="flex gap-2">
                    <button className="flex items-center gap-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1 rounded text-sm transition-colors">
                      <FileText className="w-3 h-3" />
                      Read
                    </button>
                    <button className="flex items-center gap-1 bg-white/5 hover:bg-white/10 text-slate-300 px-3 py-1 rounded text-sm transition-colors">
                      <Download className="w-3 h-3" />
                      Download
                    </button>
                    <button className="flex items-center gap-1 bg-white/5 hover:bg-white/10 text-slate-300 px-3 py-1 rounded text-sm transition-colors">
                      <ExternalLink className="w-3 h-3" />
                      Share
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Private Market Insights */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <Building className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Private Market Insights</h2>
              <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full text-xs font-medium">
                Exclusive
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {privateMarketInsights.map((insight, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-5 border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-purple-400">
                        {getInsightIcon(insight.icon)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-sm">{insight.title}</h3>
                        <p className="text-xs text-slate-400">{insight.category} • {insight.date}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getInsightStatusColor(insight.status)}`}>
                      {insight.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-slate-300 mb-3 leading-relaxed">{insight.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${getImpactColor(insight.impact)}`}>
                      {insight.impact} Impact
                    </span>
                    <button className="flex items-center gap-1 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 px-2 py-1 rounded text-xs transition-colors">
                      <ExternalLink className="w-3 h-3" />
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-purple-400 mt-0.5" />
                <div>
                  <h4 className="text-purple-400 font-semibold mb-1">Private Market Access</h4>
                  <p className="text-slate-300 text-sm">
                    Access exclusive private market opportunities through Stability Treuhand Securities LLC. 
                    All investments are subject to accreditation requirements and extensive due diligence.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Market Insights */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-green-400" />
              <h2 className="text-xl font-bold text-white">Market Insights</h2>
            </div>

            <div className="space-y-4">
              {insights.map((insight, index) => (
                <div key={index} className="bg-black/20 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-2">{insight.title}</h3>
                      <p className="text-sm text-slate-300">{insight.description}</p>
                    </div>
                    <div className="ml-4">
                      <span className={`font-medium ${getImpactColor(insight.impact)}`}>
                        {insight.impact} Impact
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Research Tools */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">Research Tools</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <FileText className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">Report Builder</h3>
                <p className="text-sm text-slate-400 mb-4">Create custom research reports</p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Launch Tool
                </button>
              </div>
              
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <TrendingUp className="w-8 h-8 text-green-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">Trend Analyzer</h3>
                <p className="text-sm text-slate-400 mb-4">Analyze market trends and patterns</p>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Launch Tool
                </button>
              </div>
              
              <div className="bg-black/20 rounded-xl p-5 text-center">
                <Microscope className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <h3 className="font-semibold text-white mb-2">Deep Dive</h3>
                <p className="text-sm text-slate-400 mb-4">Comprehensive company analysis</p>
                <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Launch Tool
                </button>
              </div>
            </div>
          </div>

          {/* Legal Disclaimers */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-yellow-400" />
              <h3 className="text-lg font-semibold text-white">Important Legal Disclosures</h3>
            </div>
            
            <div className="space-y-4 text-xs text-slate-400 leading-relaxed">
              <p>
                <strong className="text-slate-300">Securities Offered Through Stability Treuhand Securities LLC, Member FINRA/SIPC.</strong> 
                Stability Treuhand Securities LLC and Stability Treuhand Global Advisors LLC, an investment advisor registered with the Securities and Exchange Commission, 
                are wholly owned subsidiaries of Stability Treuhand Global, Inc.
              </p>
              
              <p>
                <strong className="text-red-400">Investment Risk Warning:</strong> Investing in private company securities is not suitable for all investors. 
                An investment in private company securities is highly speculative and involves a high degree of risk and should only be considered a long-term investment. 
                You must be prepared to withstand a total loss of your investment.
              </p>
              
              <p>
                Stability Treuhand Securities LLC does not (1) make any recommendations or otherwise advise any member on the merits or advisability of a particular investment or transaction, 
                (2) assist in the determination of fair value of any security or investment, or (3) provide legal, tax or transactional advisory services.
              </p>
              
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mt-4">
                <p className="text-yellow-400 font-medium text-sm">
                  All investment opportunities are based on indicated interest from sellers and will need to be confirmed. 
                  All opportunity size and price-per-share figures do not include transaction fees.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
