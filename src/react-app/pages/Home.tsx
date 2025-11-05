import React from 'react';
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useMochaAuth';
import { useNavigate } from 'react-router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ClientTradingInterface from '../components/ClientTradingInterface';
import EnhancedAdminDashboard from '../components/EnhancedAdminDashboard';
import { TrendingUp, Wallet, PieChart, Shield, DollarSign } from 'lucide-react';

interface UserProfile {
  role: 'client' | 'admin' | 'support';
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    } else {
      // Check for admin session via cookies
      const adminSession = document.cookie.includes('admin_session=');
      const userAuthenticated = document.cookie.includes('user_authenticated=true');
      const userDataCookie = document.cookie.match(/user_data=([^;]+)/);
      
      if (adminSession || (userAuthenticated && userDataCookie)) {
        try {
          const userData = userDataCookie ? JSON.parse(decodeURIComponent(userDataCookie[1])) : null;
          if (userData?.email === 'admin@admin.co' || adminSession) {
            setUserProfile({ role: 'admin' });
          } else {
            setUserProfile({ role: 'client' });
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
          setUserProfile({ role: 'client' });
        }
      } else {
        setUserProfile({ role: 'client' });
      }
      setIsLoading(false);
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const userData = await response.json();
        const isAdminEmail = user?.email === 'admin@admin.co';
        if (isAdminEmail && (!userData.profile || userData.profile.role !== 'admin')) {
          setUserProfile({ role: 'admin' });
        } else {
          setUserProfile(userData.profile || { role: 'client' });
        }
      } else {
        // Fallback: check if this is admin email
        const isAdminEmail = user?.email === 'admin@admin.co';
        setUserProfile({ role: isAdminEmail ? 'admin' : 'client' });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      const isAdminEmail = user?.email === 'admin@admin.co';
      setUserProfile({ role: isAdminEmail ? 'admin' : 'client' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-teal-400 border-t-transparent rounded-full mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Loading Dashboard...</h2>
          <p className="text-slate-400">Setting up your workspace</p>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (userProfile?.role === 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-500/5 via-purple-500/3 to-transparent blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-bl from-teal-500/5 via-green-500/3 to-transparent blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-to-tr from-purple-500/5 via-pink-500/3 to-transparent blur-3xl animate-pulse"></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] opacity-30"></div>
        
        <div className="relative z-10">
          <Header />
          
          <div className="flex gap-8 p-8">
            <Sidebar />
            
            <main className="flex-1">
              <EnhancedAdminDashboard />
            </main>
          </div>
        </div>
      </div>
    );
  }

  // Client Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-500/5 via-purple-500/3 to-transparent blur-3xl animate-pulse"></div>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-bl from-teal-500/5 via-green-500/3 to-transparent blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-to-tr from-purple-500/5 via-pink-500/3 to-transparent blur-3xl animate-pulse"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] opacity-30"></div>
      
      <div className="relative z-10">
        <Header />
        
        <div className="flex gap-8 p-8">
          <Sidebar />
          
          <main className="flex-1 space-y-8">
            {/* Welcome Section */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-teal-400" />
                <h1 className="text-2xl font-bold text-white">Welcome to Your Trading Portal</h1>
              </div>
              <p className="text-slate-300 mb-4">
                Buy and sell assets, manage your portfolio, and track your investments all in one secure platform.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-blue-500/10 px-3 py-2 rounded-lg">
                  <Wallet className="w-4 h-4 text-blue-400" />
                  <span className="text-blue-400 text-sm">Secure Trading</span>
                </div>
                <div className="flex items-center gap-2 bg-green-500/10 px-3 py-2 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 text-sm">Real-time Prices</span>
                </div>
                <div className="flex items-center gap-2 bg-purple-500/10 px-3 py-2 rounded-lg">
                  <PieChart className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-400 text-sm">Portfolio Tracking</span>
                </div>
              </div>
            </div>

            {/* Portfolio Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <Wallet className="w-5 h-5 text-blue-400" />
                  <span className="text-sm text-slate-400">Available Cash</span>
                </div>
                <div className="text-2xl font-bold text-white">$10,000.00</div>
                <div className="text-sm text-green-400">Ready to invest</div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <PieChart className="w-5 h-5 text-purple-400" />
                  <span className="text-sm text-slate-400">Portfolio Value</span>
                </div>
                <div className="text-2xl font-bold text-white">$5,250.00</div>
                <div className="text-sm text-slate-400">Total holdings</div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-slate-400">Today's P&L</span>
                </div>
                <div className="text-2xl font-bold text-green-400">+$250.00</div>
                <div className="text-sm text-green-400">+4.8% today</div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <DollarSign className="w-5 h-5 text-orange-400" />
                  <span className="text-sm text-slate-400">Total Value</span>
                </div>
                <div className="text-2xl font-bold text-white">$15,250.00</div>
                <div className="text-sm text-slate-400">All assets</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button 
                  type="button"
                  onClick={() => navigate('/stocks')}
                  className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 px-4 py-6 rounded-xl font-medium transition-all hover:scale-105"
                >
                  <TrendingUp className="w-6 h-6 mx-auto mb-2" />
                  Trade Stocks
                </button>
                <button 
                  type="button"
                  onClick={() => navigate('/crypto')}
                  className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 px-4 py-6 rounded-xl font-medium transition-all hover:scale-105"
                >
                  <Wallet className="w-6 h-6 mx-auto mb-2" />
                  Trade Crypto
                </button>
                <button 
                  type="button"
                  onClick={() => navigate('/forex')}
                  className="bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 px-4 py-6 rounded-xl font-medium transition-all hover:scale-105"
                >
                  <PieChart className="w-6 h-6 mx-auto mb-2" />
                  Trade Forex
                </button>
                <button 
                  type="button"
                  onClick={() => navigate('/investor-portal')}
                  className="bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 text-orange-400 px-4 py-6 rounded-xl font-medium transition-all hover:scale-105"
                >
                  <Shield className="w-6 h-6 mx-auto mb-2" />
                  Add Funds
                </button>
              </div>
            </div>

            {/* Trading Interface */}
            <ClientTradingInterface />
          </main>
        </div>
      </div>
    </div>
  );
}
