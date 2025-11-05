import { useState, useRef } from 'react';
import { Camera, Upload, X, Check, AlertCircle } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

interface PhotoUploadProps {
  onPhotoUpload: (file: File) => void;
  title: string;
  description: string;
  accept?: string;
  maxSize?: number; // in MB
  className?: string;
}

export default function PhotoUpload({ 
  onPhotoUpload, 
  title, 
  description, 
  accept = 'image/*',
  maxSize = 10,
  className = ''
}: PhotoUploadProps) {
  const { t } = useLanguage();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    setError(null);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, JPEG)');
      return;
    }
    
    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }
    
    setSelectedFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    try {
      await onPhotoUpload(selectedFile);
      setError(null);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
        <p className="text-slate-400 text-sm">{description}</p>
      </div>

      {/* Upload Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-xl p-6 transition-all ${
          dragOver
            ? 'border-blue-400 bg-blue-500/10'
            : selectedFile
            ? 'border-green-400 bg-green-500/10'
            : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        {preview ? (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-w-sm mx-auto rounded-lg shadow-lg"
              />
              <button
                onClick={handleRemove}
                className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-1 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="text-center">
              <p className="text-green-400 font-medium mb-2">
                <Check className="w-4 h-4 inline mr-1" />
                Photo selected: {selectedFile?.name}
              </p>
              <p className="text-slate-400 text-sm">
                Size: {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="flex justify-center items-center space-x-2 mb-4">
              <Camera className="w-8 h-8 text-slate-400" />
              <Upload className="w-8 h-8 text-slate-400" />
            </div>
            
            <div className="space-y-2">
              <p className="text-white font-medium">
                {t('kyc.selectFile')} 
              </p>
              <p className="text-slate-400 text-sm">
                {t('kyc.dragDrop')}
              </p>
              <p className="text-slate-500 text-xs">
                {t('kyc.fileTypes')}
              </p>
            </div>
            
            <button
              onClick={openFileDialog}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {t('kyc.selectFile')}
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Upload Button */}
      {selectedFile && !error && (
        <button
          onClick={handleUpload}
          disabled={isUploading}
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
            isUploading
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 transform hover:scale-105'
          } text-white`}
        >
          {isUploading ? (
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Upload className="w-5 h-5" />
          )}
          {isUploading ? t('kyc.uploading') : t('kyc.upload')}
        </button>
      )}

      {/* Instructions */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
        <h4 className="text-blue-400 font-medium mb-2">Photo Requirements:</h4>
        <ul className="text-blue-300 text-sm space-y-1">
          <li>• Hold your ID document clearly visible next to your face</li>
          <li>• Ensure good lighting and clear image quality</li>
          <li>• Your face and the ID document should be clearly readable</li>
          <li>• Avoid glare, shadows, or blurred images</li>
          <li>• File formats: PNG, JPG, JPEG (max {maxSize}MB)</li>
        </ul>
      </div>
    </div>
  );
}
