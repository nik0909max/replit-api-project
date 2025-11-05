import React from 'react';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useMochaAuth';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function AuthCallback() {
  const { exchangeCodeForSessionToken, user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        setStatus('loading');
        await exchangeCodeForSessionToken();
        setStatus('success');
        
        // Redirect to dashboard after successful authentication
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      } catch (err) {
        console.error('Authentication error:', err);
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Authentication failed');
      }
    };

    handleCallback();
  }, [exchangeCodeForSessionToken]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="text-center">
            <Loader className="w-16 h-16 text-teal-400 animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">Authenticating...</h2>
            <p className="text-slate-400">
              Please wait while we verify your credentials and set up your account.
            </p>
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">Authentication Successful!</h2>
            <p className="text-slate-400 mb-6">
              Welcome to Stability Treuhand. You will be redirected to your dashboard shortly.
            </p>
            {user && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <p className="text-green-400 font-medium">
                  Welcome, {user.google_user_data?.name || user.email}!
                </p>
              </div>
            )}
          </div>
        );

      case 'error':
        return (
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">Authentication Failed</h2>
            <p className="text-slate-400 mb-6">
              There was an error during the authentication process. Please try again.
            </p>
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
            <button
              onClick={() => window.location.href = '/login'}
              className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl overflow-hidden bg-white/5">
            <img 
              src="https://mocha-cdn.com/019990d5-fc06-7e5d-a946-7b74d13fa266/openart-image_yN_r4eRn_1758920419400_raw.jpg" 
              alt="Stability Treuhand LLC"
              className="w-10 h-10 object-contain"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Stability Treuhand</h1>
            <div className="text-sm text-slate-400 tracking-wide">Financial Markets</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-md mx-auto">
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-8 border border-white/10">
            <div className="flex items-center justify-center mb-8">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
                <img 
                  src="https://mocha-cdn.com/019990d5-fc06-7e5d-a946-7b74d13fa266/openart-image_yN_r4eRn_1758920419400_raw.jpg" 
                  alt="Stability Treuhand LLC"
                  className="w-12 h-12 object-contain"
                />
              </div>
            </div>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
