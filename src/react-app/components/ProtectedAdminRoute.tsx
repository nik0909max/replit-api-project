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
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const { isDevAdmin, isDevelopment } = useDevAdmin();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    // Check if we're in development mode
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isDevAdmin || isDevelopment || isLocalhost) {
      console.log('🛠️ Development Admin Mode - granting full admin access');
      setUserProfile({ role: 'admin' });
      setHasAccess(true);
      setIsLoading(false);
      return;
    }
    
    // Try to fetch current user
    fetchUserProfile();
    if (!userEmail) {
      // Check for admin session via cookies
      const adminSession = document.cookie.includes('admin_session=') || document.cookie.includes('dev_admin_session_');
      const userAuthenticated = document.cookie.includes('user_authenticated=true');
      const userDataCookie = document.cookie.match(/user_data=([^;]+)/);
      
      if (adminSession || (userAuthenticated && userDataCookie)) {
        try {
          const userData = userDataCookie ? JSON.parse(decodeURIComponent(userDataCookie[1])) : null;
          if (userData?.email === 'admin@admin' || adminSession) {
            setUserProfile({ role: 'admin' });
            setHasAccess(true);
          } else {
            setUserProfile({ role: 'client' });
            setHasAccess(false);
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
          setUserProfile({ role: 'client' });
          setHasAccess(false);
        }
      } else {
        setUserProfile({ role: 'client' });
        setHasAccess(false);
      }
      setIsLoading(false);
    }
  }, [userEmail]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const isDevelopment = window.location.hostname === 'localhost';
      if (isDevelopment) {
        setUserProfile({ role: 'admin' });
        setHasAccess(true);
        return;
      }
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUserEmail(userData.email || null);
        const isAdmin = userData.role === 'admin';
        setUserProfile({ role: isAdmin ? 'admin' : 'client' });
        setHasAccess(isAdmin);
      } else {
        setUserProfile({ role: 'client' });
        setHasAccess(false);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserProfile({ role: 'client' });
      setHasAccess(false);
    } finally {
      setIsLoading(false);
    }
  };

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
