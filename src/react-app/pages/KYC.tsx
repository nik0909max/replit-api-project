import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import PhotoUpload from '../components/PhotoUpload';
import { useLanguage } from '../hooks/useLanguage';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Shield, 
  User, 
  MapPin, 
  Phone as PhoneIcon,
  AlertTriangle
} from 'lucide-react';

export default function KYC() {
  const { t } = useLanguage();
  const [verificationStatus, setVerificationStatus] = useState({
    identity: 'pending',
    address: 'pending',
    phone: 'pending',
    overall: 'pending'
  });

  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    // Check overall status based on individual verifications
    const { identity, address, phone } = verificationStatus;
    if (identity === 'approved' && address === 'approved' && phone === 'approved') {
      setVerificationStatus(prev => ({ ...prev, overall: 'approved' }));
    } else if (identity === 'rejected' || address === 'rejected' || phone === 'rejected') {
      setVerificationStatus(prev => ({ ...prev, overall: 'rejected' }));
    } else {
      setVerificationStatus(prev => ({ ...prev, overall: 'pending' }));
    }
  }, [verificationStatus.identity, verificationStatus.address, verificationStatus.phone]);

  const handleFileUpload = async (file: File, documentType: string) => {
    setIsUploading(true);
    
    // Simulate file upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In a real implementation, you would upload the file to your storage service
    console.log('Uploading document:', file.name, 'type:', documentType);
    
    setUploadedDocuments(prev => [...prev, documentType]);
    setIsUploading(false);
    
    // Update verification status based on uploaded documents
    if (documentType === 'passport' || documentType === 'license' || documentType === 'nationalId') {
      setVerificationStatus(prev => ({ ...prev, identity: 'approved' }));
    }
    if (documentType === 'proofOfAddress') {
      setVerificationStatus(prev => ({ ...prev, address: 'approved' }));
    }
  };

  const handlePhotoUpload = async (file: File) => {
    setIsUploading(true);
    
    // Simulate photo upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In a real implementation, you would upload the file to your storage service
    console.log('Uploading photo with ID:', file.name);
    
    setIsUploading(false);
    
    // Update verification status
    setVerificationStatus(prev => ({ ...prev, identity: 'approved' }));
  };

  const handlePhoneVerification = () => {
    // Simulate phone verification
    setVerificationStatus(prev => ({ ...prev, phone: 'approved' }));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-400';
      case 'rejected':
        return 'text-red-400';
      default:
        return 'text-yellow-400';
    }
  };

  const documentTypes = [
    { type: 'passport', name: t('kyc.passport'), icon: FileText },
    { type: 'license', name: t('kyc.driversLicense'), icon: FileText },
    { type: 'nationalId', name: t('kyc.nationalId'), icon: FileText },
    { type: 'proofOfAddress', name: t('kyc.proofOfAddress'), icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* KYC Header */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-emerald-400" />
              <h1 className="text-2xl font-bold text-white">{t('kyc.title')}</h1>
            </div>
            <p className="text-slate-300">
              {t('kyc.description')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Verification Status */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-6">{t('kyc.verificationStatus')}</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-blue-400" />
                    <div>
                      <h3 className="font-semibold text-white">{t('kyc.identityVerification')}</h3>
                      <p className="text-slate-400 text-sm">Upload government-issued ID</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(verificationStatus.identity)}
                    <span className={`text-sm font-medium ${getStatusColor(verificationStatus.identity)}`}>
                      {verificationStatus.identity === 'approved' ? t('kyc.approved') : 
                       verificationStatus.identity === 'rejected' ? t('kyc.rejected') : t('kyc.pending')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-purple-400" />
                    <div>
                      <h3 className="font-semibold text-white">{t('kyc.addressVerification')}</h3>
                      <p className="text-slate-400 text-sm">Proof of residence document</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(verificationStatus.address)}
                    <span className={`text-sm font-medium ${getStatusColor(verificationStatus.address)}`}>
                      {verificationStatus.address === 'approved' ? t('kyc.approved') : 
                       verificationStatus.address === 'rejected' ? t('kyc.rejected') : t('kyc.pending')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <PhoneIcon className="w-5 h-5 text-green-400" />
                    <div>
                      <h3 className="font-semibold text-white">{t('kyc.phoneVerification')}</h3>
                      <p className="text-slate-400 text-sm">SMS verification code</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(verificationStatus.phone)}
                    <span className={`text-sm font-medium ${getStatusColor(verificationStatus.phone)}`}>
                      {verificationStatus.phone === 'approved' ? t('kyc.approved') : 
                       verificationStatus.phone === 'rejected' ? t('kyc.rejected') : t('kyc.pending')}
                    </span>
                  </div>
                </div>
              </div>

              {verificationStatus.overall === 'approved' && (
                <div className="mt-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    <div>
                      <h3 className="font-semibold text-green-400">Verification Complete!</h3>
                      <p className="text-green-300 text-sm">You can now access all platform features.</p>
                    </div>
                  </div>
                </div>
              )}

              {verificationStatus.overall === 'pending' && (
                <div className="mt-6 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-yellow-400" />
                    <div>
                      <h3 className="font-semibold text-yellow-400">Verification In Progress</h3>
                      <p className="text-yellow-300 text-sm">Please complete all verification steps.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Phone Verification */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-6">{t('kyc.phoneVerification')}</h2>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-black/20 rounded-xl">
                  <PhoneIcon className="w-6 h-6 text-green-400" />
                  <div>
                    <h3 className="font-semibold text-white">Verify Your Phone Number</h3>
                    <p className="text-slate-400 text-sm">We'll send you a verification code via SMS</p>
                  </div>
                </div>

                {verificationStatus.phone === 'pending' ? (
                  <button
                    onClick={handlePhoneVerification}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <PhoneIcon className="w-5 h-5" />
                    Send Verification Code
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    <span>Phone number verified successfully!</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Photo with ID Upload */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <PhotoUpload
              title={t('kyc.uploadPhoto')}
              description={t('kyc.photoInstructions')}
              onPhotoUpload={handlePhotoUpload}
              accept="image/*"
              maxSize={10}
            />
          </div>

          {/* Document Upload */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-6">{t('kyc.uploadDocuments')}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {documentTypes.map((docType) => {
                const Icon = docType.icon;
                const isUploaded = uploadedDocuments.includes(docType.type);
                
                return (
                  <div key={docType.type} className="border border-white/10 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Icon className="w-6 h-6 text-blue-400" />
                      <h3 className="font-semibold text-white mb-2">{docType.name}</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleFileUpload(file, docType.type);
                          }
                        }}
                        className="hidden"
                        id={`upload-${docType.type}`}
                      />
                      
                      {isUploaded ? (
                        <div className="flex items-center gap-2 text-green-400">
                          <CheckCircle className="w-5 h-5" />
                          <span className="text-sm font-medium">Document uploaded successfully</span>
                        </div>
                      ) : (
                        <label
                          htmlFor={`upload-${docType.type}`}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Upload className="w-4 h-4" />
                          {isUploading ? t('kyc.uploading') : t('kyc.upload')}
                        </label>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
