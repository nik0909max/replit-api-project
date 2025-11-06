import { ReactNode, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: ('client' | 'admin' | 'support')[];
}

interface UserProfile {
  role: 'client' | 'admin' | 'support';
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const [user, setUser] = useState<{ email?: string; role?: 'client'|'admin'|'support' } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoadingProfile(true);

        // Try to fetch current session user
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setUser({ email: data.email, role: data.role });
          const isRole = (r: unknown): r is 'client'|'admin'|'support' => r === 'client' || r === 'admin' || r === 'support';
          setUserProfile({ role: isRole(data.role) ? data.role : 'client' });
          setAuthResolved(true);
          setIsLoadingProfile(false);
        } else {
          // Not authenticated - redirect to login
          console.log('❌ User not authenticated - redirecting to login');
          setUser(null);
          setAuthResolved(true);
          setIsLoadingProfile(false);
          // Redirect to login if not on login page already
          if (window.location.pathname !== '/login' && 
              window.location.pathname !== '/register/client' && 
              window.location.pathname !== '/forgot-password' &&
              !window.location.pathname.startsWith('/reset-password')) {
            window.location.href = '/login';
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setUser(null);
        setAuthResolved(true);
        setIsLoadingProfile(false);
        // Redirect to login on error
        if (window.location.pathname !== '/login' && 
            window.location.pathname !== '/register/client' && 
            window.location.pathname !== '/forgot-password' &&
            !window.location.pathname.startsWith('/reset-password')) {
          window.location.href = '/login';
        }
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

  // Check authentication after loading is resolved
  const finalIsAuthenticated = !!user;
  
  // Redirect to login if not authenticated
  if (!finalIsAuthenticated) {
    // Don't redirect if already on login, register, or password reset pages
    if (window.location.pathname === '/login' || 
        window.location.pathname === '/register/client' || 
        window.location.pathname === '/forgot-password' ||
        window.location.pathname.startsWith('/reset-password')) {
      return null; // Allow access to auth pages
    }
    
    console.log('🚪 Redirecting to login - no authentication found');
    window.location.href = '/login';
    return null;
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
