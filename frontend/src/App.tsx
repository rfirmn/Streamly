import React, { useState } from 'react';
import { streamlyApi } from './services/api';
import { ChannelFilterSection } from './ChannelFilterSection';
import { LiveInsightsSection } from './LiveInsightsSection';

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStartAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;

    setLoading(true);
    setError('');
    
    try {
      const cleanUsername = username.replace('@', '').trim();
      const data = await streamlyApi.startScraper(cleanUsername);

      if (data.status === 'success') {
        setIsLoggedIn(true);
      } else {
        setError(data.message || 'Gagal terhubung ke TikTok');
      }
    } catch (err) {
      setError('Backend API tidak merespon. Pastikan backend jalan di port 3000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-['Plus_Jakarta_Sans']">
      {!isLoggedIn ? (
        <div className="login-screen w-full max-w-md">
          <header className="text-center mb-10">
            <h1 className="text-4xl font-bold text-rose-500 mb-2">Streamly 🚀</h1>
            <p className="text-slate-500">Real-time AI TikTok Live Chat Analyzer</p>
          </header>
          <main className="login-box bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Mulai Analisa Baru</h2>
            <form onSubmit={handleStartAnalysis} className="flex flex-col gap-4">
              <input 
                type="text" 
                placeholder="Username TikTok (e.g. khabylame)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
              />
              <button 
                type="submit" 
                disabled={loading || !username}
                className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-slate-300 text-white font-bold py-3 px-4 rounded-xl transition-all"
              >
                {loading ? 'Memproses...' : 'Mulai Analisa'}
              </button>
            </form>
            {error && <p className="text-red-500 mt-4 text-sm font-medium">{error}</p>}
          </main>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="flex w-[449px] h-[850px] items-start justify-center p-4 relative bg-white rounded-[30px] shadow-xl border-[8px] border-slate-800 overflow-hidden">
            <ChannelFilterSection />
            <LiveInsightsSection username={username.replace('@', '').trim()} />
          </div>
          <button 
            onClick={() => setIsLoggedIn(false)} 
            className="mt-8 text-slate-500 hover:text-slate-800 font-medium transition-colors"
          >
            ← Kembali ke Menu Awal
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
