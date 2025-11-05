import { useState, useEffect, useCallback } from 'react';
import { useStabilityTreuhand } from '../hooks/useStabilityTreuhand';
import { 
  Wifi, RefreshCw, CheckCircle, AlertCircle, 
  Settings, RotateCw, Database
} from 'lucide-react';

export default function StabilityApiStatus() {
  const { 
    connectionStatus, 
    isLoading, 
    error, 
    testConnection, 
    syncProfile,
    clearError 
  } = useStabilityTreuhand();
  
  const [lastTestTime, setLastTestTime] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleTestConnection = useCallback(async () => {
    const success = await testConnection();
    setLastTestTime(new Date());
    if (success) {
      clearError();
    }
  }, [testConnection, clearError]);

  useEffect(() => {
    // Test connection on component mount
    handleTestConnection();
  }, [handleTestConnection]);

  const handleSyncProfile = async () => {
    try {
      setIsSyncing(true);
      await syncProfile();
    } catch (error) {
      console.error('Profile sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const getStatusIcon = () => {
    if (isLoading) {
      return <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />;
    }
    
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Wifi className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'border-green-500/30 bg-green-500/10';
      case 'failed':
        return 'border-red-500/30 bg-red-500/10';
      default:
        return 'border-slate-500/30 bg-slate-500/10';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected to Stability Treuhand API';
      case 'failed':
        return 'Failed to connect to Stability Treuhand API';
      default:
        return 'Checking connection...';
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">API Integration Status</h2>
        </div>
        <button
          onClick={handleTestConnection}
          disabled={isLoading}
          className="flex items-center gap-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          Test
        </button>
      </div>

      {/* Connection Status */}
      <div className={`border rounded-xl p-4 mb-6 ${getStatusColor()}`}>
        <div className="flex items-center gap-3 mb-2">
          {getStatusIcon()}
          <span className="font-semibold text-white">{getStatusText()}</span>
        </div>
        
        {lastTestTime && (
          <div className="text-sm text-slate-400">
            Last tested: {lastTestTime.toLocaleTimeString()}
          </div>
        )}
        
        {error && (
          <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
              <div>
                <div className="text-red-400 font-medium">Connection Error</div>
                <div className="text-red-300 text-sm mt-1">{error}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* API Features */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Available Features</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Wifi className="w-4 h-4 text-green-400" />
              <span className="text-white font-medium">Market Data</span>
            </div>
            <div className="text-sm text-slate-400">
              Real-time stock prices and market information
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-4 h-4 text-blue-400" />
              <span className="text-white font-medium">Portfolio Sync</span>
            </div>
            <div className="text-sm text-slate-400">
              Synchronize portfolio data and holdings
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Settings className="w-4 h-4 text-purple-400" />
              <span className="text-white font-medium">Trade Execution</span>
            </div>
            <div className="text-sm text-slate-400">
              Submit and manage trading orders
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <RotateCw className="w-4 h-4 text-orange-400" />
              <span className="text-white font-medium">Profile Sync</span>
            </div>
            <div className="text-sm text-slate-400">
              Keep user profiles synchronized
            </div>
          </div>
        </div>
      </div>

      {/* Sync Actions */}
      {connectionStatus === 'connected' && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Profile Synchronization</h4>
              <p className="text-sm text-slate-400">Sync your profile with Stability Treuhand API</p>
            </div>
            <button
              onClick={handleSyncProfile}
              disabled={isSyncing}
              className="flex items-center gap-2 bg-orange-600/20 hover:bg-orange-600/40 text-orange-400 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <RotateCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
          </div>
        </div>
      )}

      {/* Configuration Note */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <div className="flex items-start gap-2">
          <Settings className="w-4 h-4 text-blue-400 mt-0.5" />
          <div>
            <div className="text-blue-400 font-medium">Configuration Required</div>
            <div className="text-blue-300 text-sm mt-1">
              Ensure STABILITY_TREUHAND_API_URL and STABILITY_TREUHAND_API_KEY are properly configured in your environment settings.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
