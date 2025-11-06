import React from 'react';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useMochaAuth';
import { useLanguage } from '../hooks/useLanguage';
import { AlertCircle, Loader, Eye, EyeOff, CheckCircle, Shield } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';
import TwoFactorVerification from '../components/TwoFactorVerification';

export default function Login() {
  const { user } = useAuth();
  const { } = useLanguage();
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [show2FA, setShow2FA] = useState(false);
  const [pending2FAUserId, setPending2FAUserId] = useState('');

  useEffect(() => {
    // FIX: Removed automatic redirect to prevent infinite redirect loop
    // The login page should only redirect AFTER a successful login action,
    // not based on checking existing authentication state
    // if (user) {
    //   window.location.href = '/';
    // }

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
      setSuccessMessage('Account created successfully! Please sign in with your credentials.');
    }

    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, [user]);

  const validateEmail = (value: string): boolean => {
    if (!value) {
      setEmailError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (value: string): boolean => {
    if (!value) {
      setPasswordError('Password is required');
      return false;
    }
    if (value.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (touched.email) {
      validateEmail(value);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (touched.password) {
      validatePassword(value);
    }
  };

  const handleEmailBlur = () => {
    setTouched({ ...touched, email: true });
    validateEmail(email);
  };

  const handlePasswordBlur = () => {
    setTouched({ ...touched, password: true });
    validatePassword(password);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setTouched({ email: true, password: true });
    
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      setError('Please fix the errors above');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      
      // Login via API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for cookies to work
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Check if 2FA is required
        if (data.requires2FA) {
          setPending2FAUserId(data.userId);
          setShow2FA(true);
          setIsLoading(false);
          return;
        }
        
        if (data.success) {
          if (rememberMe) {
            localStorage.setItem('rememberedEmail', email);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
          
          // Route based on user role
          if (data.user && data.user.role === 'admin') {
            window.location.href = '/admin';
          } else {
            window.location.href = '/portfolio';
          }
        } else {
          setError(data.error || 'Invalid email or password. Please check your credentials and try again.');
        }
      } else {
        setError(data.error || 'Invalid email or password. Please check your credentials and try again.');
      }
    } catch (error: unknown) {
      console.error('Login error:', error);
      if (error instanceof Error) {
        if (error.message.includes('network')) {
          setError('Network error. Please check your internet connection and try again.');
        } else if (error.message.includes('timeout')) {
          setError('Request timeout. Please try again.');
        } else {
          setError('Login failed. Please check your credentials and try again.');
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-['Plus_Jakarta_Sans',Helvetica,Arial,sans-serif] text-white" style={{
      background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
      backgroundColor: '#1e2129'
    }}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{
            background: 'linear-gradient(127.09deg, rgba(6, 11, 40, 0.94) 19.41%, rgba(10, 14, 35, 0.49) 76.65%)',
            border: '1px solid rgba(255, 215, 83, 0.4)',
            backdropFilter: 'blur(20px)'
          }}>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-transparent pointer-events-none" />
            
            <div className="relative p-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">Sign In</h1>
                  <p className="text-slate-300 font-light">Welcome back to Stability Power Banking</p>
                </div>
                <LanguageSelector />
              </div>

              {successMessage && (
                <div className="mb-8 p-4 rounded-2xl animate-fadeIn" style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.2)'
                }}>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-400 mt-0.5" />
                    <div>
                      <p className="text-green-400 font-medium">Account created successfully!</p>
                      <p className="text-green-300/80 text-sm mt-1">Please sign in with your credentials.</p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-8 p-4 rounded-2xl animate-fadeIn" style={{
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }} role="alert" aria-live="polite">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-red-400 mt-0.5" />
                    <div>
                      <p className="text-red-400 font-medium">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleEmailLogin} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                    disabled={isLoading}
                    className={`w-full px-4 py-3 rounded-xl bg-white/5 border ${
                      emailError && touched.email 
                        ? 'border-red-400 focus:ring-red-400/50' 
                        : 'border-white/10 focus:ring-yellow-400/50'
                    } text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:opacity-50`}
                    placeholder="your.email@example.com"
                    aria-required="true"
                    aria-invalid={!!emailError && touched.email}
                    aria-describedby={emailError && touched.email ? "email-error" : undefined}
                    autoComplete="email"
                  />
                  {emailError && touched.email && (
                    <p id="email-error" className="mt-2 text-sm text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {emailError}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                      Password
                    </label>
                    <button
                      type="button"
                      className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors"
                      onClick={() => window.location.href = '/forgot-password'}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={handlePasswordBlur}
                      disabled={isLoading}
                      className={`w-full px-4 py-3 pr-12 rounded-xl bg-white/5 border ${
                        passwordError && touched.password 
                          ? 'border-red-400 focus:ring-red-400/50' 
                          : 'border-white/10 focus:ring-yellow-400/50'
                      } text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:opacity-50`}
                      placeholder="Enter your password"
                      aria-required="true"
                      aria-invalid={!!passwordError && touched.password}
                      aria-describedby={passwordError && touched.password ? "password-error" : undefined}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {passwordError && touched.password && (
                    <p id="password-error" className="mt-2 text-sm text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {passwordError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-white/20 bg-white/5 text-yellow-400 focus:ring-yellow-400/50 focus:ring-2"
                      aria-label="Remember me"
                    />
                    <span className="text-sm text-slate-300">Remember me</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-6 rounded-xl font-semibold transition-all transform hover:scale-[1.02] disabled:transform-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:ring-offset-2 focus:ring-offset-slate-900"
                  style={{
                    background: isLoading 
                      ? 'rgba(255, 215, 83, 0.3)' 
                      : 'linear-gradient(135deg, #ffd753 0%, #ffb830 100%)',
                    boxShadow: isLoading 
                      ? 'none' 
                      : '0 8px 32px rgba(255, 215, 83, 0.3)'
                  }}
                  aria-busy={isLoading}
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

                <div className="text-center p-4 rounded-xl" style={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.2)'
                }}>
                  <p className="text-blue-300 text-sm flex items-center justify-center gap-2">
                    <Shield className="w-4 h-4" />
                    Secure authentication with encrypted password
                  </p>
                  <p className="text-blue-300/70 text-xs mt-1">
                    Your data is protected with industry-standard security
                  </p>
                </div>
              </form>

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

              <button
                type="button"
                className="w-full py-4 px-6 rounded-xl font-semibold transition-all transform hover:scale-[1.02] text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:ring-offset-2 focus:ring-offset-slate-900"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255, 215, 83, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}
                onClick={() => window.location.href = '/register'}
              >
                NEW TO STABILITY POWER? CREATE ACCOUNT
              </button>

              <div className="border-t border-white/10 pt-6 mt-6">
                <button
                  type="button"
                  className="w-full py-3 px-6 bg-transparent hover:bg-red-900/20 text-slate-400 hover:text-red-400 font-medium rounded-xl border border-slate-600 hover:border-red-500/30 transition-all text-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-red-400/50"
                  onClick={() => window.location.href = '/admin/login'}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Admin Portal Access
                </button>
              </div>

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

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-xs font-light">
              Securities and investments are protected by industry-leading security measures.
            </p>
          </div>
        </div>
      </div>
      
      {show2FA && (
        <TwoFactorVerification
          userId={pending2FAUserId}
          onSuccess={(user) => {
            // Route based on user role
            if (user.role === 'admin') {
              window.location.href = '/admin';
            } else {
              window.location.href = '/portfolio';
            }
          }}
          onCancel={() => {
            setShow2FA(false);
            setPending2FAUserId('');
            setIsLoading(false);
          }}
        />
      )}
    </div>
  );
}
