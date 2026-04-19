import { useState } from 'react';
import { Frame } from './index';

function App() {
  const [username, setUsername] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: input })
      });
      const data = await res.json();
      if (data.status === "success" || res.ok) {
        // According to contract, success is returned as { status: "success", username }
        setUsername(input);
      } else {
        setError(data.message || "Failed to start scraper");
      }
    } catch (err) {
      setError("Network error. Backend might be offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center py-10 font-[Plus_Jakarta_Sans-Regular]">
      {!username ? (
        <form onSubmit={handleLogin} className="flex flex-col gap-4 p-8 bg-slate-800 rounded-3xl w-full max-w-sm border border-slate-700 shadow-xl">
          <h1 className="text-2xl font-[Plus_Jakarta_Sans-Bold] font-bold text-slate-50 mb-2">Streamly</h1>
          <p className="text-slate-400 text-sm mb-4 font-[Plus_Jakarta_Sans-Regular]">Log in to start tracking the live stream insights.</p>
          {error && <div className="text-red-400 text-sm bg-red-950/50 p-3 rounded-lg border border-red-900/50 font-[Plus_Jakarta_Sans-Medium]">{error}</div>}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-[Plus_Jakarta_Sans-Bold] font-bold text-slate-300">TikTok Username</label>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. khabylame"
              className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-50 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 transition-all font-[Plus_Jakarta_Sans-Regular]"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="mt-4 w-full bg-teal-500 hover:bg-teal-400 text-slate-900 font-[Plus_Jakarta_Sans-Bold] font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? "Starting Scraper..." : "Start Scraper"}
          </button>
        </form>
      ) : (
        <Frame username={username} />
      )}
    </div>
  )
}

export default App;
