import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import CryptoTradingInterface from '../components/CryptoTradingInterface';

export default function Crypto() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-orange-500/5 via-yellow-500/3 to-transparent blur-3xl animate-pulse"></div>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-bl from-purple-500/5 via-orange-500/3 to-transparent blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-to-tr from-yellow-500/5 via-orange-500/3 to-transparent blur-3xl animate-pulse"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] opacity-30"></div>
      
      <div className="relative z-10">
        <Header />
        
        <div className="flex gap-8 p-8">
          <Sidebar />
          
          <main className="flex-1">
            <CryptoTradingInterface />
          </main>
        </div>
      </div>
    </div>
  );
}
