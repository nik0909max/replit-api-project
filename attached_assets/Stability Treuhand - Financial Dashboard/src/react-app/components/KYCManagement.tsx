import { useState, useEffect } from 'react';
import { Shield, Search, Eye, CheckCircle, XCircle, Clock, FileText, User } from 'lucide-react';

interface KYCReview {
  id: number;
  user_id: string;
  identity_verified: boolean;
  address_verified: boolean;
  phone_verified: boolean;
  overall_status: 'pending' | 'approved' | 'rejected' | 'under_review';
  verification_date?: string;
  verified_by?: string;
  created_at: string;
  updated_at: string;
  // User data
  first_name?: string;
  last_name?: string;
  email?: string;
  document_count: number;
}

export default function KYCManagement() {
  const [kycReviews, setKycReviews] = useState<KYCReview[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<KYCReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReview, setSelectedReview] = useState<KYCReview | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchKYCReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [kycReviews, searchTerm, statusFilter]);

  const fetchKYCReviews = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/kyc-reviews');
      if (!response.ok) {
        throw new Error('Failed to fetch KYC reviews');
      }
      const data = await response.json();
      setKycReviews(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch KYC reviews');
    } finally {
      setIsLoading(false);
    }
  };

  const filterReviews = () => {
    let filtered = [...kycReviews];

    if (searchTerm) {
      filtered = filtered.filter(review => 
        review.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(review => review.overall_status === statusFilter);
    }

    setFilteredReviews(filtered);
  };

  const updateKYCStatus = async (userId: string, updates: Partial<KYCReview>) => {
    try {
      const response = await fetch(`/api/admin/kyc/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update KYC status');
      }

      await fetchKYCReviews();
      setIsDetailsModalOpen(false);
      setSelectedReview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update KYC status');
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      under_review: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    
    if (!status) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full border bg-gray-500/20 text-gray-400 border-gray-500/30">
          Unknown
        </span>
      );
    }
    
    const styleClass = styles[status as keyof typeof styles] || styles.pending;
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styleClass}`}>
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'under_review':
        return <Eye className="w-4 h-4 text-blue-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getVerificationIcon = (verified: boolean) => {
    return verified ? (
      <CheckCircle className="w-4 h-4 text-green-400" />
    ) : (
      <XCircle className="w-4 h-4 text-red-400" />
    );
  };

  const getCompletionPercentage = (review: KYCReview) => {
    const checks = [review.identity_verified, review.address_verified, review.phone_verified];
    const completed = checks.filter(Boolean).length;
    return (completed / checks.length) * 100;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">KYC Review Management</h2>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-white">{kycReviews.length}</div>
          <div className="text-sm text-slate-400">Total Reviews</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-yellow-400">
            {kycReviews.filter(r => r.overall_status === 'pending').length}
          </div>
          <div className="text-sm text-slate-400">Pending</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-400">
            {kycReviews.filter(r => r.overall_status === 'approved').length}
          </div>
          <div className="text-sm text-slate-400">Approved</div>
        </div>
        <div className="bg-black/20 rounded-xl p-4">
          <div className="text-2xl font-bold text-red-400">
            {kycReviews.filter(r => r.overall_status === 'rejected').length}
          </div>
          <div className="text-sm text-slate-400">Rejected</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search KYC reviews..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-medium">Error: {error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Loading KYC reviews...</p>
        </div>
      )}

      {/* KYC Reviews Table */}
      {!isLoading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 text-slate-400 font-medium">User</th>
                <th className="text-left py-3 text-slate-400 font-medium">Identity</th>
                <th className="text-left py-3 text-slate-400 font-medium">Address</th>
                <th className="text-left py-3 text-slate-400 font-medium">Phone</th>
                <th className="text-left py-3 text-slate-400 font-medium">Documents</th>
                <th className="text-left py-3 text-slate-400 font-medium">Completion</th>
                <th className="text-center py-3 text-slate-400 font-medium">Status</th>
                <th className="text-center py-3 text-slate-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((review) => (
                <tr key={review.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-white">
                          {review.first_name && review.last_name 
                            ? `${review.first_name} ${review.last_name}`
                            : 'No name provided'
                          }
                        </div>
                        <div className="text-sm text-slate-400">{review.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {getVerificationIcon(review.identity_verified)}
                      <span className={review.identity_verified ? 'text-green-400' : 'text-red-400'}>
                        {review.identity_verified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {getVerificationIcon(review.address_verified)}
                      <span className={review.address_verified ? 'text-green-400' : 'text-red-400'}>
                        {review.address_verified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      {getVerificationIcon(review.phone_verified)}
                      <span className={review.phone_verified ? 'text-green-400' : 'text-red-400'}>
                        {review.phone_verified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span className="text-white">{review.document_count}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${getCompletionPercentage(review)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-slate-400">
                        {getCompletionPercentage(review).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {getStatusIcon(review.overall_status)}
                      {getStatusBadge(review.overall_status)}
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedReview(review);
                          setIsDetailsModalOpen(true);
                        }}
                        className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-1 rounded text-sm transition-colors flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Review
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredReviews.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Shield className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No KYC Reviews Found</h3>
          <p className="text-slate-400">Try adjusting your search filters.</p>
        </div>
      )}

      {/* KYC Review Details Modal */}
      {isDetailsModalOpen && selectedReview && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white">KYC Review Details</h2>
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* User Information */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">User Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Full Name</label>
                    <div className="text-white">
                      {selectedReview.first_name && selectedReview.last_name 
                        ? `${selectedReview.first_name} ${selectedReview.last_name}`
                        : 'Not provided'
                      }
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Email</label>
                    <div className="text-white">{selectedReview.email || 'Not provided'}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">User ID</label>
                    <div className="text-white font-mono text-sm">{selectedReview.user_id}</div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Documents</label>
                    <div className="text-white">{selectedReview.document_count} uploaded</div>
                  </div>
                </div>
              </div>

              {/* Verification Status */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Verification Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getVerificationIcon(selectedReview.identity_verified)}
                        <span className="text-white font-medium">Identity Verification</span>
                      </div>
                    </div>
                    <button
                      onClick={() => updateKYCStatus(selectedReview.user_id, {
                        identity_verified: !selectedReview.identity_verified
                      })}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        selectedReview.identity_verified
                          ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400'
                          : 'bg-green-600/20 hover:bg-green-600/40 text-green-400'
                      }`}
                    >
                      {selectedReview.identity_verified ? 'Mark Unverified' : 'Mark Verified'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getVerificationIcon(selectedReview.address_verified)}
                        <span className="text-white font-medium">Address Verification</span>
                      </div>
                    </div>
                    <button
                      onClick={() => updateKYCStatus(selectedReview.user_id, {
                        address_verified: !selectedReview.address_verified
                      })}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        selectedReview.address_verified
                          ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400'
                          : 'bg-green-600/20 hover:bg-green-600/40 text-green-400'
                      }`}
                    >
                      {selectedReview.address_verified ? 'Mark Unverified' : 'Mark Verified'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getVerificationIcon(selectedReview.phone_verified)}
                        <span className="text-white font-medium">Phone Verification</span>
                      </div>
                    </div>
                    <button
                      onClick={() => updateKYCStatus(selectedReview.user_id, {
                        phone_verified: !selectedReview.phone_verified
                      })}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        selectedReview.phone_verified
                          ? 'bg-red-600/20 hover:bg-red-600/40 text-red-400'
                          : 'bg-green-600/20 hover:bg-green-600/40 text-green-400'
                      }`}
                    >
                      {selectedReview.phone_verified ? 'Mark Unverified' : 'Mark Verified'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Overall Status */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Overall Status</h3>
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(selectedReview.overall_status)}
                    <span className="text-white font-medium">Current Status</span>
                    {getStatusBadge(selectedReview.overall_status)}
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => updateKYCStatus(selectedReview.user_id, {
                      overall_status: 'approved'
                    })}
                    className="flex-1 bg-green-600/20 hover:bg-green-600/40 text-green-400 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Approve KYC
                  </button>
                  <button
                    onClick={() => updateKYCStatus(selectedReview.user_id, {
                      overall_status: 'under_review'
                    })}
                    className="flex-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Mark Under Review
                  </button>
                  <button
                    onClick={() => updateKYCStatus(selectedReview.user_id, {
                      overall_status: 'rejected'
                    })}
                    className="flex-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 py-2 px-4 rounded-lg font-medium transition-colors"
                  >
                    Reject KYC
                  </button>
                </div>
              </div>

              {/* Timestamps */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Timeline</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Created</label>
                    <div className="text-white">
                      {new Date(selectedReview.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Last Updated</label>
                    <div className="text-white">
                      {new Date(selectedReview.updated_at).toLocaleString()}
                    </div>
                  </div>
                  {selectedReview.verification_date && (
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Verified Date</label>
                      <div className="text-white">
                        {new Date(selectedReview.verification_date).toLocaleString()}
                      </div>
                    </div>
                  )}
                  {selectedReview.verified_by && (
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Verified By</label>
                      <div className="text-white">{selectedReview.verified_by}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
