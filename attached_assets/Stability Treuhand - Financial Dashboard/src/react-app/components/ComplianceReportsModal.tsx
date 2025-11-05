import { useState } from 'react';
import { X, Download, Calendar, Shield, AlertTriangle, CheckCircle, BarChart3 } from 'lucide-react';

interface ComplianceReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ComplianceReportsModal({ isOpen, onClose }: ComplianceReportsModalProps) {
  const [selectedReportType, setSelectedReportType] = useState('overview');
  const [dateRange, setDateRange] = useState('last_30_days');

  if (!isOpen) return null;

  const reportTypes = [
    { id: 'overview', label: 'Compliance Overview', icon: Shield },
    { id: 'regulatory', label: 'Regulatory Status', icon: CheckCircle },
    { id: 'risks', label: 'Risk Assessment', icon: AlertTriangle },
    { id: 'audit', label: 'Audit Trail', icon: BarChart3 }
  ];

  const complianceMetrics = {
    totalRecords: 156,
    approvedRecords: 142,
    pendingRecords: 8,
    expiredRecords: 6,
    complianceRate: 91.0,
    avgProcessingTime: 3.2,
    criticalIssues: 2,
    resolvedIssues: 48
  };

  const generateReport = async () => {
    // Simulate report generation
    alert('Report generated successfully! Download will begin shortly.');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-white/10 w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-slate-800 to-slate-700 p-6 border-b border-white/10">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 to-purple-600/20" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-red-400" />
              <div>
                <h2 className="text-2xl font-bold text-white">Compliance Reports & Analytics</h2>
                <p className="text-slate-300">Comprehensive compliance monitoring and reporting</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar */}
          <div className="w-64 bg-slate-800/50 border-r border-white/10 p-4">
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">Report Type</label>
              <div className="space-y-1">
                {reportTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setSelectedReportType(type.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        selectedReportType === type.id
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="last_7_days">Last 7 Days</option>
                <option value="last_30_days">Last 30 Days</option>
                <option value="last_90_days">Last 90 Days</option>
                <option value="last_year">Last Year</option>
                <option value="all_time">All Time</option>
              </select>
            </div>

            <button
              onClick={generateReport}
              className="w-full flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
            >
              <Download className="w-4 h-4" />
              Generate Report
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedReportType === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-4">Compliance Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-2xl p-4 border border-blue-500/20">
                      <div className="text-2xl font-bold text-blue-400">{complianceMetrics.totalRecords}</div>
                      <div className="text-sm text-blue-300">Total Records</div>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-2xl p-4 border border-green-500/20">
                      <div className="text-2xl font-bold text-green-400">{complianceMetrics.complianceRate}%</div>
                      <div className="text-sm text-green-300">Compliance Rate</div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 rounded-2xl p-4 border border-yellow-500/20">
                      <div className="text-2xl font-bold text-yellow-400">{complianceMetrics.pendingRecords}</div>
                      <div className="text-sm text-yellow-300">Pending Reviews</div>
                    </div>
                    <div className="bg-gradient-to-br from-red-500/10 to-red-600/10 rounded-2xl p-4 border border-red-500/20">
                      <div className="text-2xl font-bold text-red-400">{complianceMetrics.criticalIssues}</div>
                      <div className="text-sm text-red-300">Critical Issues</div>
                    </div>
                  </div>
                </div>

                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-lg font-semibold text-white mb-4">Compliance Status Breakdown</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Approved Records</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${(complianceMetrics.approvedRecords / complianceMetrics.totalRecords) * 100}%` }}
                          />
                        </div>
                        <span className="text-green-400 font-medium">{complianceMetrics.approvedRecords}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Pending Reviews</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-yellow-500 h-2 rounded-full"
                            style={{ width: `${(complianceMetrics.pendingRecords / complianceMetrics.totalRecords) * 100}%` }}
                          />
                        </div>
                        <span className="text-yellow-400 font-medium">{complianceMetrics.pendingRecords}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Expired/Issues</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-red-500 h-2 rounded-full"
                            style={{ width: `${(complianceMetrics.expiredRecords / complianceMetrics.totalRecords) * 100}%` }}
                          />
                        </div>
                        <span className="text-red-400 font-medium">{complianceMetrics.expiredRecords}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-semibold text-white mb-4">Processing Efficiency</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Avg Processing Time:</span>
                        <span className="text-white">{complianceMetrics.avgProcessingTime} days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Resolved Issues:</span>
                        <span className="text-green-400">{complianceMetrics.resolvedIssues}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Outstanding Issues:</span>
                        <span className="text-red-400">{complianceMetrics.criticalIssues}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-semibold text-white mb-4">Upcoming Expirations</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-slate-400">Real Estate Token - Audit</span>
                        <span className="text-yellow-400 text-sm">30 days</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-white/5">
                        <span className="text-slate-400">Green Energy Bond - Regulatory</span>
                        <span className="text-orange-400 text-sm">15 days</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-slate-400">Company Registration</span>
                        <span className="text-red-400 text-sm">5 days</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedReportType === 'regulatory' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Regulatory Status Report</h3>
                
                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-lg font-semibold text-white mb-4">Asset Compliance Status</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <div>
                          <div className="text-white font-medium">Stability Real Estate Token</div>
                          <div className="text-sm text-green-300">SEC Regulation D Compliant</div>
                        </div>
                      </div>
                      <span className="text-green-400 text-sm">✓ Approved</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        <div>
                          <div className="text-white font-medium">Green Energy Bond Token</div>
                          <div className="text-sm text-yellow-300">Pending Securities Review</div>
                        </div>
                      </div>
                      <span className="text-yellow-400 text-sm">⏳ Pending</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-semibold text-white mb-4">Regulatory Frameworks</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Regulation D (506c):</span>
                        <span className="text-green-400">Compliant</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">GDPR (EU):</span>
                        <span className="text-green-400">Compliant</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">SOX Compliance:</span>
                        <span className="text-green-400">Compliant</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">MiFID II:</span>
                        <span className="text-yellow-400">In Progress</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-lg font-semibold text-white mb-4">Jurisdictional Coverage</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">United States:</span>
                        <span className="text-green-400">Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">European Union:</span>
                        <span className="text-green-400">Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">United Kingdom:</span>
                        <span className="text-yellow-400">Pending</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Canada:</span>
                        <span className="text-green-400">Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedReportType === 'risks' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Risk Assessment Report</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-2xl p-4 border border-green-500/20">
                    <div className="text-2xl font-bold text-green-400">Low</div>
                    <div className="text-sm text-green-300">Overall Risk Level</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-2xl p-4 border border-blue-500/20">
                    <div className="text-2xl font-bold text-blue-400">8.2/10</div>
                    <div className="text-sm text-blue-300">Compliance Score</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-2xl p-4 border border-purple-500/20">
                    <div className="text-2xl font-bold text-purple-400">2</div>
                    <div className="text-sm text-purple-300">Active Risks</div>
                  </div>
                </div>

                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-lg font-semibold text-white mb-4">Risk Categories</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div>
                        <div className="text-white font-medium">Regulatory Risk</div>
                        <div className="text-sm text-green-300">All regulations up to date</div>
                      </div>
                      <span className="text-green-400">Low</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                      <div>
                        <div className="text-white font-medium">Operational Risk</div>
                        <div className="text-sm text-yellow-300">Minor process improvements needed</div>
                      </div>
                      <span className="text-yellow-400">Medium</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div>
                        <div className="text-white font-medium">Financial Risk</div>
                        <div className="text-sm text-green-300">Strong financial controls in place</div>
                      </div>
                      <span className="text-green-400">Low</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedReportType === 'audit' && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Audit Trail Report</h3>
                
                <div className="bg-black/20 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-lg font-semibold text-white mb-4">Recent Compliance Activities</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <div className="flex-1">
                        <div className="text-white">Real Estate Token AML check approved</div>
                        <div className="text-sm text-slate-400">By Sarah Johnson • 2 hours ago</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                      <Calendar className="w-5 h-5 text-blue-400" />
                      <div className="flex-1">
                        <div className="text-white">Quarterly compliance review scheduled</div>
                        <div className="text-sm text-slate-400">By System • 4 hours ago</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-yellow-400" />
                      <div className="flex-1">
                        <div className="text-white">Green Energy Bond documentation updated</div>
                        <div className="text-sm text-slate-400">By Michael Chen • 6 hours ago</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
