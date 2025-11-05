import { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import AccountManagement from '../components/AccountManagement';
import FundsManagement from '../components/FundsManagement';
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Wallet } from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('account');
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    portfolioAlerts: true,
    marketUpdates: true,
    darkMode: true,
    language: 'en',
    currency: 'USD',
    twoFactorAuth: false
  });

  const handleToggle = (setting: string) => {
    setSettings(prev => ({ ...prev, [setting]: !prev[setting as keyof typeof prev] }));
  };

  const handleSelect = (setting: string, value: string) => {
    setSettings(prev => ({ ...prev, [setting]: value }));
  };

  const settingsTabs = [
    { id: 'account', label: 'Account Management', icon: User },
    { id: 'funds', label: 'Funds & Payments', icon: Wallet },
    { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1 space-y-6">
          {/* Settings Header */}
          <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <SettingsIcon className="w-6 h-6 text-blue-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-slate-300 mt-1">
                  Manage your account, payments, and application preferences.
                </p>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-2">
              {settingsTabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'account' && <AccountManagement />}
          
          {activeTab === 'funds' && <FundsManagement />}

          {activeTab === 'preferences' && (
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <SettingsIcon className="w-5 h-5 text-blue-400" />
                <h2 className="text-xl font-bold text-white">General Preferences</h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="language-preferences" className="block text-sm font-medium text-slate-300 mb-2">Language</label>
                    <select
                      id="language-preferences"
                      value={settings.language}
                      onChange={(e) => handleSelect('language', e.target.value)}
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    >
                      <option value="en">English</option>
                      <option value="de">Deutsch</option>
                      <option value="fr">Français</option>
                      <option value="es">Español</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="currency-preferences" className="block text-sm font-medium text-slate-300 mb-2">Currency</label>
                    <select
                      id="currency-preferences"
                      value={settings.currency}
                      onChange={(e) => handleSelect('currency', e.target.value)}
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="timezone-preferences" className="block text-sm font-medium text-slate-300 mb-2">Time Zone</label>
                    <select id="timezone-preferences" className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors">
                      <option>UTC-5 (Eastern Time)</option>
                      <option>UTC-8 (Pacific Time)</option>
                      <option>UTC+0 (London)</option>
                      <option>UTC+1 (Central Europe)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <Bell className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Notification Settings</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div>
                    <h3 className="font-medium text-white">Email Notifications</h3>
                    <p className="text-sm text-slate-400">Receive updates via email</p>
                  </div>
                  <button
                    onClick={() => handleToggle('emailNotifications')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.emailNotifications ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div>
                    <h3 className="font-medium text-white">SMS Notifications</h3>
                    <p className="text-sm text-slate-400">Receive alerts via SMS</p>
                  </div>
                  <button
                    onClick={() => handleToggle('smsNotifications')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.smsNotifications ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.smsNotifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div>
                    <h3 className="font-medium text-white">Portfolio Alerts</h3>
                    <p className="text-sm text-slate-400">Get notified of significant portfolio changes</p>
                  </div>
                  <button
                    onClick={() => handleToggle('portfolioAlerts')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.portfolioAlerts ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.portfolioAlerts ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div>
                    <h3 className="font-medium text-white">Market Updates</h3>
                    <p className="text-sm text-slate-400">Daily market summaries and analysis</p>
                  </div>
                  <button
                    onClick={() => handleToggle('marketUpdates')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.marketUpdates ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.marketUpdates ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-5 h-5 text-green-400" />
                <h2 className="text-xl font-bold text-white">Security Settings</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl">
                  <div>
                    <h3 className="font-medium text-white">Two-Factor Authentication</h3>
                    <p className="text-sm text-slate-400">Add an extra layer of security to your account</p>
                  </div>
                  <button
                    onClick={() => handleToggle('twoFactorAuth')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.twoFactorAuth ? 'bg-green-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 bg-black/20 rounded-xl">
                  <h3 className="font-medium text-white mb-2">Change Password</h3>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                    Update Password
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <Palette className="w-5 h-5 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Appearance & Preferences</h2>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="language-appearance" className="block text-sm font-medium text-slate-300 mb-2">Language</label>
                    <select
                      id="language-appearance"
                      value={settings.language}
                      onChange={(e) => handleSelect('language', e.target.value)}
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                    >
                      <option value="en">English</option>
                      <option value="de">Deutsch</option>
                      <option value="fr">Français</option>
                      <option value="es">Español</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="currency-appearance" className="block text-sm font-medium text-slate-300 mb-2">Currency</label>
                    <select
                      id="currency-appearance"
                      value={settings.currency}
                      onChange={(e) => handleSelect('currency', e.target.value)}
                      className="w-full bg-black/25 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Changes */}
          {(activeTab === 'preferences' || activeTab === 'notifications' || activeTab === 'security' || activeTab === 'appearance') && (
            <div className="flex gap-3">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Save Changes
              </button>
              <button className="bg-white/5 hover:bg-white/10 text-slate-300 px-6 py-3 rounded-lg font-medium transition-colors">
                Reset to Defaults
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
