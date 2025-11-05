import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import MarketOverview from '../components/MarketOverview';

export default function Markets() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Header />
      
      <div className="flex gap-6 p-6">
        <Sidebar />
        
        <main className="flex-1">
          <MarketOverview />
        </main>
      </div>
    </div>
  );
}
