import React, { createContext, useContext, ReactNode } from 'react';

interface DevAdminContextType {
  isDevAdmin: boolean;
  isDevelopment: boolean;
}

const DevAdminContext = createContext<DevAdminContextType>({
  isDevAdmin: false,
  isDevelopment: false,
});

export const useDevAdmin = () => useContext(DevAdminContext);

interface DevAdminProviderProps {
  children: ReactNode;
}

export default function DevAdminProvider({ children }: DevAdminProviderProps) {
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  // Disable automatic admin bypass so real roles are always honored
  const isDevAdmin = false;

  React.useEffect(() => {
    if (isDevAdmin) {
      // Only log once per session to avoid spam
      if (!sessionStorage.getItem('dev_admin_logged')) {
        console.log('🛠️ Development Admin Mode Active - All features unlocked');
        sessionStorage.setItem('dev_admin_logged', 'true');
      }
      
      // Set development admin flags
      window.localStorage.setItem('dev_admin_mode', 'true');
      window.localStorage.setItem('force_admin_access', 'true');
      
      // Set admin cookies for compatibility
      document.cookie = 'dev_admin_session=true; path=/; max-age=86400';
      document.cookie = 'admin_access=true; path=/; max-age=86400';
    }
  }, [isDevAdmin]);

  return (
    <DevAdminContext.Provider value={{ isDevAdmin, isDevelopment }}>
      {children}
    </DevAdminContext.Provider>
  );
}
