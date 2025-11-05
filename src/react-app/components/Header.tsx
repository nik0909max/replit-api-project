import { useState } from 'react';
import { useAuthToken } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { Bell, ChevronDown, LogOut, User, Shield } from 'lucide-react';
import SearchInput from './SearchInput';
import { notifications as initialNotifications } from '../lib/data';
import LanguageSelector from './LanguageSelector';

export default function Header() {
  const { user: authUser, logout: authLogout } = useAuthToken();
  const { t } = useLanguage();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const handleLogout = async () => {
    try {
      await authLogout();
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/login';
    }
  };

  const getUserInitials = () => {
    const currentUser = authUser;
    return currentUser?.email?.substring(0, 2).toUpperCase() || 'U';
  };

  const getUserDisplayName = () => {
    const currentUser = authUser;
    return currentUser?.email || 'User';
  };

  const getUserRole = () => {
    // Check for authUser role first (from token auth)
    if (authUser?.role) {
      return authUser.role;
    }
    // Default to Client for regular users
    return 'Client';
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between p-6 bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-xl border-b border-gradient-to-r from-blue-500/20 via-purple-500/20 to-teal-500/20 shadow-2xl shadow-black/50">
      {/* Logo */}
      <div className="flex items-center gap-4">
        <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 shadow-lg shadow-blue-500/25">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10 blur-xl"></div>
          <img 
src="https://dummyimage.com/80x80/0b1220/e5e7eb.png&text=ST"
            alt="Stability Treuhand LLC"
            className="relative w-10 h-10 object-contain filter drop-shadow-lg"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent drop-shadow-lg">
            Stability Treuhand
          </h1>
          <div className="text-sm text-slate-300 tracking-wide font-medium opacity-90">{t('company.subtitle')}</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="hidden md:flex items-center max-w-md w-full mx-8">
        <SearchInput
          placeholder={t('common.search')}
          value={searchTerm}
          onChange={setSearchTerm}
          onSelect={(result) => {
            console.log('Selected:', result);
            // Handle search result selection
          }}
          size="md"
        />
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-4">
        {/* Language Selector */}
        <LanguageSelector compact />
        {/* Contact Info */}
        <div className="hidden md:flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <span>🇨🇭 +41 58 590 1123</span>
          </div>
          <div className="flex items-center gap-1">
            <span>🇺🇸 +1 646 934 8084</span>
          </div>
          <div className="flex items-center gap-1">
            <span>📧 support@stability-power-banking.com</span>
          </div>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {isNotificationOpen && (
            <div className="absolute right-0 top-12 w-80 bg-slate-800 rounded-xl shadow-xl border border-white/10 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="font-semibold text-white">{t('common.notifications')}</h3>
                <button 
                  onClick={clearAllNotifications}
                  className="text-blue-400 text-sm hover:text-blue-300"
                >
                  {t('common.clearAll')}
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No notifications</p>
                    <p className="text-slate-500 text-xs mt-1">You're all caught up!</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border-b border-white/5 ${
                        !notification.isRead ? 'bg-blue-500/10' : ''
                      }`}
                    >
                      <div className="text-white text-sm font-medium">{t(notification.title)}</div>
                      <div className="text-slate-300 text-sm mt-1">{t(notification.message)}</div>
                      <div className="text-slate-400 text-xs mt-2">{t(notification.time)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 hover:bg-white/10 rounded-lg p-2 transition-colors"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">{getUserInitials()}</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-white text-sm font-semibold">{getUserDisplayName()}</div>
              <div className={`text-xs font-medium capitalize ${
                getUserRole() === 'admin' 
                  ? 'text-red-400' 
                  : 'text-teal-400'
              }`}>
                {getUserRole()}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 top-12 w-64 bg-slate-800 rounded-xl shadow-xl border border-white/10 overflow-hidden z-50">
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold">{getUserInitials()}</span>
                  </div>
                  <div>
                    <div className="text-white font-semibold">{getUserDisplayName()}</div>
<div className="text-slate-400 text-sm">{authUser?.email}</div>
                  </div>
                </div>
              </div>
              
              <div className="p-2">
                <button 
                  onClick={() => {
                    setIsProfileOpen(false);
                    window.location.href = '/settings';
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-left"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-white">{t('auth.settings')}</span>
                </button>
                
                <button 
                  onClick={() => {
                    setIsProfileOpen(false);
                    window.location.href = '/kyc';
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-left"
                >
                  <Shield className="w-4 h-4 text-slate-400" />
                  <span className="text-white">{t('nav.kyc')}</span>
                </button>
                
                <div className="border-t border-white/10 my-2"></div>
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-red-500/20 rounded-lg transition-colors text-left text-red-400"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t('auth.logout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
