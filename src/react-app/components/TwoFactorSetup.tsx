import React, { useState } from 'react';
import { Shield, Loader, AlertCircle, CheckCircle, Copy, Key, Download } from 'lucide-react';

interface TwoFactorSetupProps {
  onClose?: () => void;
}

export default function TwoFactorSetup({ onClose }: TwoFactorSetupProps) {
  const [step, setStep] = useState<'setup' | 'verify' | 'complete'>('setup');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [password, setPassword] = useState('');
  const [isDisabling, setIsDisabling] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  const setupTwoFactor = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setQrCode(data.qrCode);
        setSecret(data.manualEntryKey);
        setBackupCodes(data.backupCodes);
        setStep('verify');
      } else {
        setError(data.error || 'Failed to setup 2FA. Please try again.');
      }
    } catch (error) {
      console.error('2FA setup error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyTwoFactor = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await fetch('/api/auth/2fa/verify-setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ code: verificationCode }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setBackupCodes(data.backupCodes);
        setStep('complete');
        setIs2FAEnabled(true);
      } else {
        setError(data.error || 'Invalid verification code. Please try again.');
      }
    } catch (error) {
      console.error('2FA verification error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const disableTwoFactor = async () => {
    if (!password) {
      setError('Password is required to disable 2FA');
      return;
    }

    try {
      setIsDisabling(true);
      setError('');
      
      const response = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setIs2FAEnabled(false);
        setStep('setup');
        setPassword('');
        setError('');
      } else {
        setError(data.error || 'Failed to disable 2FA. Please check your password.');
      }
    } catch (error) {
      console.error('Disable 2FA error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsDisabling(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadBackupCodes = () => {
    const content = `Stability Treuhand - 2FA Backup Codes\n\nIMPORTANT: Keep these codes in a safe place.\nEach code can only be used once.\n\n${backupCodes.join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stability-2fa-backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-slate-700">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center">
          <Shield className="w-6 h-6 text-black" />
        </div>
        <h3 className="text-xl font-bold text-white">Two-Factor Authentication</h3>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-xl" style={{
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        </div>
      )}

      {step === 'setup' && !is2FAEnabled && (
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            Enhance your account security with two-factor authentication. You'll need an authenticator app like Google Authenticator or Authy.
          </p>
          
          <button
            onClick={setupTwoFactor}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black font-semibold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader className="animate-spin mr-2 h-5 w-5" />
                <span>Setting up...</span>
              </>
            ) : (
              <>
                <Shield className="mr-2 h-5 w-5" />
                <span>Enable Two-Factor Authentication</span>
              </>
            )}
          </button>
        </div>
      )}

      {step === 'setup' && is2FAEnabled && (
        <div className="space-y-4">
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-400 mt-0.5" />
              <div>
                <p className="text-green-400 font-medium">2FA is currently enabled</p>
                <p className="text-green-300/80 text-sm mt-1">Your account is protected with two-factor authentication.</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="text-slate-300 text-sm">To disable 2FA, enter your password:</p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent"
              placeholder="Enter your password"
            />
            <button
              onClick={disableTwoFactor}
              disabled={isDisabling || !password}
              className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center border border-red-500/30"
            >
              {isDisabling ? (
                <>
                  <Loader className="animate-spin mr-2 h-5 w-5" />
                  <span>Disabling...</span>
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-5 w-5" />
                  <span>Disable Two-Factor Authentication</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {step === 'verify' && (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-slate-300 text-sm mb-4">
              Scan this QR code with your authenticator app:
            </p>
            {qrCode && (
              <img src={qrCode} alt="2FA QR Code" className="mx-auto rounded-xl" />
            )}
          </div>
          
          <div className="p-4 bg-slate-700/50 rounded-xl">
            <p className="text-slate-400 text-xs mb-2">Can't scan? Enter this code manually:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-yellow-400 text-sm font-mono break-all">{secret}</code>
              <button
                onClick={() => copyToClipboard(secret)}
                className="p-2 hover:bg-slate-600/50 rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-slate-300 text-sm">Enter the 6-digit code from your authenticator app:</p>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setVerificationCode(value);
              }}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent text-center text-xl tracking-widest"
              placeholder="000000"
              maxLength={6}
            />
            <button
              onClick={verifyTwoFactor}
              disabled={isLoading || verificationCode.length !== 6}
              className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black font-semibold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader className="animate-spin mr-2 h-5 w-5" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify & Enable 2FA</span>
              )}
            </button>
          </div>
        </div>
      )}

      {step === 'complete' && (
        <div className="space-y-6">
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-400 mt-0.5" />
              <div>
                <p className="text-green-400 font-medium">2FA Successfully Enabled!</p>
                <p className="text-green-300/80 text-sm mt-1">Your account is now protected with two-factor authentication.</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <Key className="w-6 h-6 text-yellow-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-yellow-400 font-medium mb-3">Backup Codes</p>
                <p className="text-yellow-300/80 text-sm mb-3">
                  Save these codes in a secure place. Each code can only be used once.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {backupCodes.map((code, index) => (
                    <code key={index} className="text-xs text-slate-300 bg-slate-800/50 px-2 py-1 rounded font-mono">
                      {code}
                    </code>
                  ))}
                </div>
                <button
                  onClick={downloadBackupCodes}
                  className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Backup Codes</span>
                </button>
              </div>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300"
            >
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}