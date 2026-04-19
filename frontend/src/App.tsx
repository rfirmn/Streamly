import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { streamlyApi } from './services/api';

interface Insight {
  id: number;
  username: string;
  batch_type: string;
  content: string;
  message_count: number;
  created_at: string;
}

interface InsightsResponse {
  '5m': Insight | null;
  '20m': Insight | null;
  '45m': Insight | null;
}

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [insights, setInsights] = useState<InsightsResponse | null>(null);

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
        fetchData(cleanUsername);
      } else {
        setError(data.message || 'Gagal terhubung ke TikTok');
      }
    } catch (err) {
      setError('Backend API tidak merespon. Pastikan backend jalan di port 3000.');
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (targetUser: string) => {
    try {
      const result = await streamlyApi.getInsights(targetUser);
      if (result.status === 'success') {
        setInsights(result.data);
      }
    } catch (err) {
      console.error('Error polling insights:', err);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoggedIn) {
      const cleanUsername = username.replace('@', '').trim();
      interval = setInterval(() => fetchData(cleanUsername), 30000);
    }
    return () => clearInterval(interval);
  }, [isLoggedIn, username]);

  // UI Views (Login vs Dashboard)
  return (
    <div className="app-container">
      {!isLoggedIn ? (
        <div className="login-screen">
          <header>
            <h1>Streamly 🚀</h1>
            <p className="subtitle">Real-time AI TikTok Live Chat Analyzer</p>
          </header>
          <main className="login-box">
            <h2>Mulai Analisa Baru</h2>
            <form onSubmit={handleStartAnalysis} className="input-group">
              <input 
                type="text" 
                placeholder="Username TikTok (e.g. khabylame)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={loading || !username}>
                {loading ? 'Memproses...' : 'Mulai Analisa'}
              </button>
            </form>
            {error && <p className="error-msg">{error}</p>}
          </main>
        </div>
      ) : (
        <div className="dashboard">
          <header className="dashboard-header">
            <div>
              <h1>Dashboard Analitik</h1>
              <p className="subtitle">Monitoring: <strong>@{username.replace('@', '')}</strong></p>
            </div>
            <button onClick={() => { setIsLoggedIn(false); setInsights(null); }} className="secondary-btn">
              Ganti Target
            </button>
          </header>

          <div className="insight-grid">
            <InsightCard title="⚡ Real-time (5m)" data={insights?.['5m']} />
            <InsightCard title="📈 Tren (20m)" data={insights?.['20m']} />
            <InsightCard title="📊 Summary (45m)" data={insights?.['45m']} />
          </div>

          <footer className="status-bar">
            <div className="spinner"></div>
            Sinkronisasi otomatis aktif (30s)
          </footer>
        </div>
      )}
    </div>
  );
}

function InsightCard({ title, data }: { title: string, data: Insight | null | undefined }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {data && <span className="badge">{data.message_count} Pesan Teranalisis</span>}
      </div>
      <div className="card-content">
        {data ? (
          <ReactMarkdown>{data.content}</ReactMarkdown>
        ) : (
          <div className="empty-state">
            <p>Menunggu data masuk dari AI...</p>
            <small>Biasanya muncul dalam 5 menit pertama.</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
