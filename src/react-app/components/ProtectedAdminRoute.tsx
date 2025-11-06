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

  useEffect(() => {
    // Always check actual user authentication and role
    fetchUserProfile();
  }, [isDevAdmin, isDevelopment]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      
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
            const isAdmin = userData.role === 'admin';
            setUserProfile({ role: userData.role || 'client' });
            setHasAccess(isAdmin);
            
            // Still try to validate with server but don't redirect if it fails
            fetch('/api/auth/me', { credentials: 'include' })
              .then(response => {
                if (response.ok) {
                  return response.json();
                }
                // If server validation fails but we have valid localStorage, keep the user logged in
                console.log('Server validation failed but localStorage is valid');
                return null;
              })
              .then(serverData => {
                if (serverData) {
                  // Update with server data if available
                  const isAdmin = serverData.role === 'admin';
                  setUserProfile({ role: serverData.role || 'client' });
                  setHasAccess(isAdmin);
                  
                  // Update localStorage with fresh data
                  localStorage.setItem('auth_user', JSON.stringify(serverData));
                }
              })
              .catch(err => {
                console.warn('Failed to validate with server, using localStorage:', err);
                // Keep using localStorage data
              });
            
            setIsLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Failed to parse localStorage auth data:', e);
        }
      }
      
      // If no valid localStorage, try server
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        const isAdmin = userData.role === 'admin';
        setUserProfile({ role: userData.role || 'client' });
        setHasAccess(isAdmin);
        
        // Store in localStorage for next time
        localStorage.setItem('auth_user', JSON.stringify(userData));
      } else {
        setUserProfile({ role: 'client' });
        setHasAccess(false);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      
      // Even if server fails, check localStorage
      try {
        const storedUser = localStorage.getItem('auth_user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          const isAdmin = userData.role === 'admin';
          setUserProfile({ role: userData.role || 'client' });
          setHasAccess(isAdmin);
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.warn('Failed to use localStorage fallback:', e);
      }
      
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
