import React from 'react';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useMochaAuth';
import { useLanguage } from '../hooks/useLanguage';
import { AlertCircle, Loader } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';

export default function Login() {
  const { user, isPending, login } = useAuth();
  const { } = useLanguage();
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Redirect if already logged in
    if (user) {
      window.location.href = '/';
    }

    // Check for registration success message
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
      setSuccessMessage('Account created successfully! Please sign in with your credentials.');
    }
  }, [user]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      
      const success = await login(email, password);
      
      if (success) {
        // Redirect to dashboard or home
        window.location.href = '/';
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Login failed. Please check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Temporarily disable loading check to show login form immediately
  // if (isPending) {
  //   return (
  //     <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
  //       <div className="animate-spin w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full mx-auto mb-4" />
  //       <div className="text-white text-xl font-light">Loading...</div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen font-['Plus_Jakarta_Sans',Helvetica,Arial,sans-serif] text-white" style={{
      background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
      backgroundColor: '#1e2129'
    }}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          {/* Sign In Card */}
          <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{
            background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
            border: '1px solid rgba(255, 215, 83, 0.4)',
            backdropFilter: 'blur(20px)'
          }}>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-transparent pointer-events-none" />
            
            <div className="relative p-10">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">Sign In</h1>
                  <p className="text-slate-300 font-light">Welcome back to Stability Power Banking</p>
                </div>
                <LanguageSelector />
              </div>

          {/* Success Message */}
              {successMessage && (
                <div className="mb-8 p-4 rounded-2xl" style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.2)'
                }}>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mt-0.5">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    <div>
                      <p className="text-green-400 font-medium">Account created successfully!</p>
                      <p className="text-green-300/80 text-sm mt-1">Please sign in with your credentials.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mb-8 p-4 rounded-2xl" style={{
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }}>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-red-400 mt-0.5" />
                    <div>
                      <p className="text-red-400 font-medium">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleEmailLogin} className="space-y-6">
                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent transition-all disabled:opacity-50"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-transparent transition-all disabled:opacity-50"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-6 rounded-xl font-semibold transition-all transform hover:scale-[1.02] disabled:transform-none flex items-center justify-center gap-3 text-white"
                  style={{
                    background: isLoading 
                      ? 'rgba(255, 215, 83, 0.3)' 
                      : 'linear-gradient(135deg, #ffd753 0%, #ffb830 100%)',
                    boxShadow: isLoading 
                      ? 'none' 
                      : '0 8px 32px rgba(255, 215, 83, 0.3)'
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'SIGN IN'
                  )}
                </button>

                {/* Security Notice */}
                <div className="text-center p-4 rounded-xl" style={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.2)'
                }}>
                  <p className="text-blue-300 text-sm">
                    🔒 Secure authentication with encrypted password
                  </p>
                  <p className="text-blue-300/70 text-xs mt-1">
                    Your data is protected with industry-standard security
                  </p>
                </div>
              </form>

              {/* Divider */}
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 text-slate-400" style={{ background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)' }}>
                    New to Stability Power Banking?
                  </span>
                </div>
              </div>

              {/* Create Account Button */}
              <button
                type="button"
                className="w-full py-4 px-6 rounded-xl font-semibold transition-all transform hover:scale-[1.02] text-white"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255, 215, 83, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}
                onClick={() => window.location.href = '/register'}
              >
                NEW TO STABILITY POWER? CREATE ACCOUNT
              </button>

              {/* Admin Portal Link */}
              <div className="border-t border-white/10 pt-6 mt-6">
                <button
                  type="button"
                  className="w-full py-3 px-6 bg-transparent hover:bg-red-900/20 text-slate-400 hover:text-red-400 font-medium rounded-xl border border-slate-600 hover:border-red-500/30 transition-all text-sm flex items-center justify-center gap-2"
                  onClick={() => window.location.href = '/admin/login'}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Admin Portal Access
                </button>
              </div>

              {/* Company Logo */}
              <div className="mt-10 text-center">
                <div className="flex items-center justify-center mb-4">
                  <img 
                    src="https://mocha-cdn.com/019990d5-fc06-7e5d-a946-7b74d13fa266/openart-image_yN_r4eRn_1758920419400_raw.jpg" 
                    alt="Stability Power Banking"
                    className="w-16 h-16 object-contain opacity-80"
                  />
                </div>
                <p className="text-slate-300 font-medium">Stability Power Banking</p>
                <p className="text-slate-400 text-sm mt-1">Your trusted financial partner</p>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 text-xs font-light">
              Securities and investments are protected by industry-leading security measures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
