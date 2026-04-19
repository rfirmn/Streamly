import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;

    setLoading(true);
    setError('');
    
    try {
      const cleanUsername = username.replace('@', '').trim();
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUsername })
      });
      const data = await res.json();

      if (data.status === 'success') {
        setIsLoggedIn(true);
        fetchInsights(cleanUsername);
      } else {
        setError(data.message || 'Gagal terhubung ke TikTok');
      }
    } catch (err) {
      setError('Server Backend tidak merespon.');
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = async (targetUser: string) => {
    try {
      const res = await fetch(`/api/insights?username=${targetUser}`);
      const result = await res.json();
      if (result.status === 'success') {
        setInsights(result.data);
      }
    } catch (err) {
      console.error('Error fetching insights:', err);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoggedIn) {
      interval = setInterval(() => {
        fetchInsights(username.replace('@', '').trim());
      }, 30000); // Update every 30s
    }
    return () => clearInterval(interval);
  }, [isLoggedIn, username]);

  if (!isLoggedIn) {
    return (
      <div className="app-container">
        <header>
          <h1>Streamly 🚀</h1>
          <p className="subtitle">Real-time AI TikTok Live Chat Analyzer</p>
        </header>
        
        <main className="login-box">
          <h2>Mulai Analisa Sekarang</h2>
          <p>Masukkan username TikTok yang sedang LIVE untuk memantau sentimen audiens secara otomatis.</p>
          <form onSubmit={handleLogin} className="input-group">
            <input 
              type="text" 
              placeholder="Username TikTok (e.g. khabylame)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !username}>
              {loading ? 'Menghubungkan...' : 'Mulai'}
            </button>
          </form>
          {error && <p className="error-msg">{error}</p>}
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard Analitik</h1>
            <p className="subtitle">Memantau @{username.replace('@', '')}</p>
          </div>
          <button onClick={() => setIsLoggedIn(false)} style={{ background: '#64748b' }}>
            Ganti User
          </button>
        </div>

        <div className="insight-grid">
          <Card title="⚡ Real-time (5m)" data={insights?.['5m']} />
          <Card title="📈 Tren (20m)" data={insights?.['20m']} />
          <Card title="📊 Summary (45m)" data={insights?.['45m']} />
        </div>

        <div className="status-bar">
          <div className="spinner"></div>
          Update otomatis setiap 30 detik...
        </div>
      </div>
    </div>
  );
}

function Card({ title, data }: { title: string, data: Insight | null | undefined }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {data && <span className="badge">{data.message_count} Pesan</span>}
      </div>
      <div className="card-content">
        {data ? (
          <ReactMarkdown>{data.content}</ReactMarkdown>
        ) : (
          <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>Menunggu data dari AI...</p>
        )}
      </div>
    </div>
  );
}

export default App;
