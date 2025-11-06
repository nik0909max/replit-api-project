import { useState, useEffect } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';
import { useDevAdmin } from './DevAdminProvider';

interface UserProfile {
  role: 'client' | 'admin' | 'support';
}

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

export default function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps) {
  const { isDevAdmin, isDevelopment } = useDevAdmin();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  // Dev admin bypass for local development: always allow admin views
  if (isDevelopment && isDevAdmin) {
    return <>{children}</>;
  }

  useEffect(() => {
    // Always check actual user authentication and role against the backend
    const fetchUserProfile = async () => {
      try {
        setIsLoading(true);

        const response = await fetch('/api/auth/me', { credentials: 'include' });
        if (response.ok) {
          const userData = await response.json();
          const isAdmin = userData.role === 'admin';

          setUserProfile({ role: (userData.role as UserProfile['role']) || 'client' });
          setHasAccess(isAdmin);

          // Keep localStorage in sync but never trust it over the server
          localStorage.setItem('auth_user', JSON.stringify(userData));
        } else {
          // Not authenticated or not admin
          setUserProfile({ role: 'client' });
          setHasAccess(false);

          // Clear any stale local auth data that might incorrectly show admin role
          localStorage.removeItem('auth_user');
          localStorage.removeItem('auth_token');
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile({ role: 'client' });
        setHasAccess(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Verifying Access...</h2>
          <p className="text-slate-400">Checking permissions</p>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-8 border border-red-500/20 max-w-md text-center">
          <div className="flex items-center justify-center w-16 h-16 bg-red-500/20 rounded-full mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Access Denied</h2>
          <p className="text-slate-300 mb-6">
            You don't have permission to access this admin feature. Only administrators can manage companies, stocks, and system settings.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <Shield className="w-4 h-4" />
            <span>Current role: {userProfile?.role || 'client'}</span>
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => window.location.href = '/admin/login'}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              Admin Login
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              Client Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
