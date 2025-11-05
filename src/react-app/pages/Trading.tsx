import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import TradingAlgorithms from '../components/TradingAlgorithms';

export default function Trading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1">
          <TradingAlgorithms />
        </main>
      </div>
    </div>
  );
}
