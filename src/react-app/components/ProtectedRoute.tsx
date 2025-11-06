import { ReactNode, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useDevAdmin } from './DevAdminProvider';

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: ('client' | 'admin' | 'support')[];
}

interface UserProfile {
  role: 'client' | 'admin' | 'support';
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isDevAdmin, isDevelopment } = useDevAdmin();
  const [user, setUser] = useState<{ email?: string; role?: 'client' | 'admin' | 'support' } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoadingProfile(true);

        // First check localStorage for user data
        const storedUser = localStorage.getItem('auth_user');
        const storedToken = localStorage.getItem('auth_token');

        if (storedUser && storedToken) {
          try {
            const userData = JSON.parse(storedUser);
            const tokenData = JSON.parse(storedToken);

            // Check if token is still valid
            if (tokenData.expires_at && tokenData.expires_at > Date.now()) {
              // User is authenticated via localStorage
              setUser({ email: userData.email, role: userData.role });
              const isRole = (r: unknown): r is 'client' | 'admin' | 'support' => r === 'client' || r === 'admin' || r === 'support';
              setUserProfile({ role: isRole(userData.role) ? userData.role : 'client' });
              setAuthResolved(true);
              setIsLoadingProfile(false);

              // Try to validate with server in background but don't fail if it doesn't work
              fetch('/api/auth/me', { credentials: 'include' })
                .then(res => {
                  if (res.ok) {
                    return res.json();
                  }
                  // Server validation failed but localStorage is still valid - that's OK
                  return null;
                })
                .then(data => {
                  if (data) {
                    // Update with server data
                    setUser({ email: data.email, role: data.role });
                    const isRole = (r: unknown): r is 'client' | 'admin' | 'support' => r === 'client' || r === 'admin' || r === 'support';
                    setUserProfile({ role: isRole(data.role) ? data.role : 'client' });

                    // Update localStorage with fresh data
                    localStorage.setItem('auth_user', JSON.stringify(data));
                  }
                })
                .catch(() => {
                  // Silent fail - we already have valid localStorage data
                });

              return; // Don't proceed with server check since we have valid localStorage
            } else {
              // Token expired, clear localStorage
              localStorage.removeItem('auth_user');
              localStorage.removeItem('auth_token');
            }
          } catch (e) {
            console.warn('Failed to parse localStorage auth data:', e);
            localStorage.removeItem('auth_user');
            localStorage.removeItem('auth_token');
          }
        }

        // If no valid localStorage, try server
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        console.log('🔍 ProtectedRoute: /api/auth/me response status:', res.status);
        if (res.ok) {
          const data = await res.json();
          console.log('📥 ProtectedRoute: Received user data:', data);
          setUser({ email: data.email, role: data.role });
          const isRole = (r: unknown): r is 'client' | 'admin' | 'support' => r === 'client' || r === 'admin' || r === 'support';
          setUserProfile({ role: isRole(data.role) ? data.role : 'client' });

          // Store in localStorage for next time with expiry
          localStorage.setItem('auth_user', JSON.stringify(data));
          const expiresAt = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
          localStorage.setItem('auth_token', JSON.stringify({ expires_at: expiresAt }));

          setAuthResolved(true);
          setIsLoadingProfile(false);
        } else {
          // Not authenticated - will handle redirect after state update
          console.log('❌ User not authenticated');
          setUser(null);
          setAuthResolved(true);
          setIsLoadingProfile(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);

        // Even if server fails, check localStorage as last resort
        try {
          const storedUser = localStorage.getItem('auth_user');
          const storedToken = localStorage.getItem('auth_token');

          if (storedUser && storedToken) {
            const userData = JSON.parse(storedUser);
            const tokenData = JSON.parse(storedToken);

            if (tokenData.expires_at && tokenData.expires_at > Date.now()) {
              setUser({ email: userData.email, role: userData.role });
              const isRole = (r: unknown): r is 'client' | 'admin' | 'support' => r === 'client' || r === 'admin' || r === 'support';
              setUserProfile({ role: isRole(userData.role) ? userData.role : 'client' });
              setAuthResolved(true);
              setIsLoadingProfile(false);
              return;
            }
          }
        } catch (e) {
          console.warn('Failed to use localStorage fallback:', e);
        }

        setUser(null);
        setAuthResolved(true);
        setIsLoadingProfile(false);
      }
    };

    checkAuth();
  }, []);

  // Final timeout to absolutely prevent infinite loading
  useEffect(() => {
    const absoluteTimeout = setTimeout(() => {
      setAuthResolved(true);
      setIsLoadingProfile(false);
    }, 3000); // Increased to 3 seconds for slower connections

    return () => clearTimeout(absoluteTimeout);
  }, []);

  // Show loading only for a very short time
  if (!authResolved && isLoadingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Loading Dashboard...</h2>
          <p className="text-slate-400">Setting up your workspace</p>
          <div className="mt-6">
            <button
              onClick={() => window.location.href = '/login'}
              className="text-teal-400 hover:text-teal-300 underline text-sm transition-colors"
            >
              Having trouble? Click here to login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dev admin bypass in local environment to prevent spurious logouts while debugging
  if (isDevelopment && isDevAdmin) {
    return <>{children}</>;
  }

  // Check authentication after loading is resolved
  const finalIsAuthenticated = !!user;

  // Redirect to login if not authenticated
  if (!finalIsAuthenticated) {
    console.log('🚪 Redirecting to login - no authentication found');
    // Use replace to avoid infinite redirect loops
    window.location.replace('/login');
    // Show loading state while redirecting
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Check role-based access
  if (roles && userProfile) {
    const currentRole = userProfile.role;
    const hasRequiredRole = roles.includes(currentRole);

    // Role-based access control check
    if (!hasRequiredRole) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center p-8">
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-8 border border-white/10">
              <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">Access Denied</h2>
              <p className="text-slate-400 mb-6">
                You don't have permission to access this page. Contact your administrator if you believe this is an error.
              </p>
              <div className="space-y-3">
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-red-400 text-sm">
                    Required role: {roles.join(' or ')}
                  </p>
                  <p className="text-red-400 text-sm">
                    Your role: {currentRole || 'unknown'}
                  </p>
                </div>
                <button
                  onClick={() => window.location.href = '/'}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  // User is authenticated and has required role
  return <>{children}</>;
}
