import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router';
import * as Icons from 'lucide-react';
import { navigationSections } from '../lib/data';
import { useLanguage } from '../hooks/useLanguage';

interface UserProfile {
  role: 'client' | 'admin' | 'support';
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Map sections to routes
  const sectionRoutes = {
    dashboard: '/',
    portfolio: '/portfolio',
    markets: '/markets',
    trading: '/trading',
    stocks: '/stocks',
    crypto: '/crypto',
    forex: '/forex',
    commodities: '/commodities',
    'ipo-market': '/ipo-market',
    'digital-assets': '/digital-assets',
    'investor-portal': '/investor-portal',
    algorithms: '/algorithms',
    research: '/research',
    screener: '/screener',
    leads: '/leads',
    'new-lead': '/new-lead',
    companies: '/companies',
    'stock-management': '/stock-management',
    admin: '/admin',
    kyc: '/kyc',
    settings: '/settings',
    support: '/support',
    contact: '/contact'
  };

  const fetchUserProfile = useCallback(async () => {
    // Grant admin access in development mode only
    const isDev = import.meta.env.DEV || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isDev) {
      setUserProfile({ role: 'admin' });
      return;
    }
    
    try {
      const response = await fetch('/api/auth/me', { credentials: 'include' });
      if (response.ok) {
        const userData = await response.json();
        setUserProfile({ role: userData.role || 'client' });
      } else {
        setUserProfile({ role: 'client' });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserProfile({ role: 'client' });
    }
  }, []);

  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  // Update active section based on current path
  useEffect(() => {
    const currentPath = location.pathname;
    const sectionEntry = Object.entries(sectionRoutes).find(([, route]) => route === currentPath);
    if (sectionEntry) {
      setActiveSection(sectionEntry[0]);
    }
  }, [location.pathname]);

  const getIcon = (iconName: string) => {
    const IconComponent = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
    return IconComponent ? <IconComponent className="w-5 h-5" /> : null;
  };

  const handleNavigation = (section: string) => {
    const route = sectionRoutes[section as keyof typeof sectionRoutes];
    if (route) {
      navigate(route);
      setActiveSection(section);
    }
  };

  const hasAccess = (item: { roles?: UserProfile['role'][] }) => {
    if (!item.roles) return true; // No role restriction
    if (!userProfile) return false; // User profile not loaded
    return item.roles.includes(userProfile.role);
  };

  return (
    <aside className="w-72 bg-gradient-to-b from-slate-900/60 via-slate-800/50 to-slate-900/60 backdrop-blur-xl rounded-3xl p-8 flex flex-col gap-8 h-fit border border-white/10 shadow-2xl shadow-black/50">
      {navigationSections.map((section) => {
        // Filter items based on user role
        const accessibleItems = section.items.filter(hasAccess);
        
        // Don't render section if no accessible items
        if (accessibleItems.length === 0) return null;
        
        return (
          <div key={section.title} className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-white/10 pb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {t(section.titleKey || section.title)}
            </h3>
            <nav className="space-y-2">
              {accessibleItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.section)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
                    activeSection === item.section
                      ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 text-white shadow-2xl shadow-blue-500/30 transform scale-105'
                      : 'text-slate-300 hover:bg-gradient-to-r hover:from-white/5 hover:to-white/10 hover:text-white hover:shadow-lg hover:shadow-white/5 hover:transform hover:scale-102'
                  }`}
                >
                  <div className={`relative z-10 transition-all duration-300 ${
                    activeSection === item.section ? 'text-white drop-shadow-lg' : 'text-slate-400 group-hover:text-white'
                  }`}>
                    {getIcon(item.icon)}
                  </div>
                  <span className="relative z-10 transition-all duration-300">{t(item.labelKey || item.label)}</span>
                  {activeSection === item.section && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-teal-600/20 blur-xl"></div>
                  )}
                </button>
              ))}
            </nav>
          </div>
        );
      })}
    </aside>
  );
}
