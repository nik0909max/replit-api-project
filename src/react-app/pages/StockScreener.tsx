import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StockScreener from '../components/StockScreener';

export default function StockScreenerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1">
          <StockScreener />
        </main>
      </div>
    </div>
  );
}
