import React from 'react';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useMochaAuth';
import { useAuthToken } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { Eye, EyeOff, AlertCircle, Loader, Shield, Lock } from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';

export default function AdminLogin() {
  const { user, isPending } = useAuth();
  const { isAuthenticated, isLoading: authLoading } = useAuthToken();
  const { } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // FIX: Removed automatic redirect to prevent infinite redirect loop
    // The admin login page should only redirect AFTER a successful login action,
    // not based on checking existing authentication state
    // if ((user || isAuthenticated)) {
    //   // Check if user has admin role
    //   const userData = JSON.parse(localStorage.getItem('auth_user') || '{}');
    //   if (userData.role === 'admin') {
    //     window.location.href = '/admin';
    //   } else {
    //     // Not an admin, redirect to regular login
    //     window.location.href = '/login';
    //   }
    // }
  }, [user, isAuthenticated]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setError('');
    
    try {
      console.log('🔐 Attempting admin login...');
      
      // Call the real backend API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // Important for cookies to work
        body: JSON.stringify({ email, password })
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('🚨 Failed to parse admin login response as JSON:', parseError);
        if (!response.ok) {
          setError(`Admin login failed (status ${response.status}). Please check that the backend is running.`);
          return;
        }
      }

      if (response.ok && data?.success) {
        console.log('✅ Admin login successful');
        
        // Check if 2FA is required
        if (data.requires2FA) {
          setError('2FA is required. Please use the regular login page.');
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
          return;
        }

        // Check if user is admin
        if (data.user && data.user.role !== 'admin') {
          setError('Access denied. Admin privileges required.');
          return;
        }

        // Store user data in localStorage for compatibility
        const adminToken = {
          access_token: `session_${Date.now()}`,
          token_type: 'Bearer' as const,
          expires_at: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
        };
        
        // Clear any existing auth data first
        try {
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith('dev_admin_') || key.includes('auth')) {
              localStorage.removeItem(key);
            }
          });
        } catch (e) {
          console.warn('Failed to clear old auth data');
        }
        
        // Store session in localStorage
        localStorage.setItem('auth_token', JSON.stringify(adminToken));
        localStorage.setItem('auth_user', JSON.stringify(data.user));
        
        console.log('🎉 Admin session created, redirecting...');
        
        // Add a small delay to ensure cookie is properly set
        setTimeout(() => {
          // Redirect to admin dashboard
          window.location.replace('/admin');
        }, 100);
        return;
      } else {
        // Show error from backend with status context
        if (response.status === 401) {
          setError(data?.error || 'Invalid admin credentials');
        } else if (response.status >= 500) {
          setError(data?.error || 'Admin login failed on server. Please try again or check the backend logs.');
        } else {
          setError(data?.error || `Admin login failed (status ${response.status}).`);
        }
      }
      
    } catch (error) {
      console.error('🚨 Admin login error:', error);
      setError('Admin login failed. Could not reach the server. Please ensure the backend is running and try again.');
    }
  };

  if (isPending || authLoading) {
    return (
      <div className="min-h-screen font-['Plus_Jakarta_Sans',Helvetica,Arial,sans-serif] text-white" style={{
        background: 'linear-gradient(127.09deg, rgba(40, 6, 11, 0.94) 19.41%, rgba(35, 10, 14, 0.49) 76.65%)',
        backgroundColor: '#1a1214'
      }}>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-white text-xl flex items-center gap-3">
            <Loader className="w-6 h-6 animate-spin" />
            Loading Admin Portal...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-['Plus_Jakarta_Sans',Helvetica,Arial,sans-serif] text-white" style={{
      background: 'linear-gradient(127.09deg, rgba(40, 6, 11, 0.94) 19.41%, rgba(35, 10, 14, 0.49) 76.65%)',
      backgroundColor: '#1a1214'
    }}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          {/* Admin Login Card */}
          <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{
            background: 'linear-gradient(127.09deg, rgba(40, 6, 11, 0.94) 19.41%, rgba(35, 10, 14, 0.49) 76.65%)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            backdropFilter: 'blur(20px)'
          }}>
            <div className="absolute inset-0 bg-gradient-to-br from-red-400/5 to-transparent pointer-events-none" />
            
            <div className="relative p-10">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-white">Admin Portal</h1>
                      <p className="text-slate-300 font-light">Restricted Access Only</p>
                    </div>
                  </div>
                </div>
                <LanguageSelector />
              </div>

              {/* Security Notice */}
              <div className="mb-8 p-4 rounded-2xl" style={{
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}>
                <div className="flex items-start gap-3">
                  <Lock className="w-6 h-6 text-red-400 mt-0.5" />
                  <div>
                    <p className="text-red-400 font-medium">Secure Admin Access</p>
                    <p className="text-slate-400 text-sm mt-1">This portal is restricted to authorized administrators only.</p>
                  </div>
                </div>
              </div>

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

              {/* Admin Login Form */}
              <form onSubmit={handleAdminLogin} className="space-y-6">
                {/* Development Credentials Notice */}
                <div className="mb-6 p-4 rounded-2xl" style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
                  border: '1px solid rgba(34, 197, 94, 0.2)'
                }}>
                  <div className="text-center">
                    <p className="text-green-400 font-medium text-sm">Development Access</p>
                    <p className="text-slate-300 text-xs mt-1">Email: admin@stability.com</p>
                    <p className="text-slate-300 text-xs">Password: admin@2024!</p>
                  </div>
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-300">Admin Email</label>
                  <input
                    type="email"
                    placeholder="admin@admin"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-4 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400/50 transition-all"
                    style={{
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      backdropFilter: 'blur(10px)'
                    }}
                    disabled={authLoading}
                  />
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-300">Admin Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="admin123"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-4 pr-12 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400/50 transition-all"
                      style={{
                        background: 'rgba(15, 23, 42, 0.6)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        backdropFilter: 'blur(10px)'
                      }}
                      disabled={authLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-red-400 transition-colors"
                      disabled={authLoading}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Admin Login Button */}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-4 px-6 rounded-xl font-semibold transition-all transform hover:scale-[1.02] disabled:transform-none flex items-center justify-center gap-3 text-white"
                  style={{
                    background: authLoading 
                      ? 'rgba(239, 68, 68, 0.3)' 
                      : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    boxShadow: authLoading 
                      ? 'none' 
                      : '0 8px 32px rgba(239, 68, 68, 0.3)'
                  }}
                >
                  {authLoading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Shield className="w-5 h-5" />
                      ACCESS ADMIN PORTAL
                    </>
                  )}
                </button>

                {/* Client Portal Link */}
                <div className="border-t border-white/10 pt-6">
                  <button
                    type="button"
                    className="w-full py-3 px-6 bg-transparent hover:bg-white/5 text-slate-400 hover:text-white font-medium rounded-xl border border-slate-600 hover:border-slate-500 transition-all text-sm"
                    onClick={() => window.location.href = '/login'}
                  >
                    ← Back to Client Portal
                  </button>
                </div>
              </form>

              {/* Company Logo */}
              <div className="mt-10 text-center">
                <div className="flex items-center justify-center mb-4">
                  <img 
                    src="https://mocha-cdn.com/019990d5-fc06-7e5d-a946-7b74d13fa266/openart-image_yN_r4eRn_1758920419400_raw.jpg" 
                    alt="Stability Power Banking - Admin"
                    className="w-16 h-16 object-contain opacity-60"
                  />
                </div>
                <p className="text-slate-300 font-medium">Stability Power Banking</p>
                <p className="text-slate-400 text-sm mt-1">Administrative Dashboard</p>
              </div>
            </div>
          </div>

          {/* Security Footer */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 text-xs font-light">
              ⚠️ Unauthorized access is prohibited and monitored. All activities are logged.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
