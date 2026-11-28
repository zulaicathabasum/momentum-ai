import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const LOADING_MESSAGES = [
  "Reconstructing the match...",
  "Simulating fan reactions...",
  "Analyzing the emotional rollercoaster...",
  "Finding the hype moments...",
  "Writing the recap...",
  "Almost there, adding final touches...",
];

function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState(null);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/api/matches`)
      .then((res) => res.json())
      .then((data) => {
        setMatches(data);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!generating) return;
    const interval = setInterval(() => {
      setLoadingMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [generating]);

  async function handleGenerate(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setGenerating(true);
    setGenError(null);
    setLoadingMsgIndex(0);

    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      navigate(`/match/${data.matchId}`);
    } catch (err) {
      setGenError(err.message);
      setGenerating(false);
    }
  }

  if (loading) return <div className="loading">Loading MomentumAI...</div>;

  if (generating) {
    return (
      <div className="app">
        <div className="generating-screen">
          <div className="generating-ball"></div>
          <p className="generating-text">{LOADING_MESSAGES[loadingMsgIndex]}</p>
          <p className="generating-subtext">This takes about a minute — AI is analyzing the match in real time.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app home-page">
      <div className="floodlight-glow"></div>

      <div className="bat-hit-scene">
        <div className="cricket-bat">
          <div className="bat-blade"></div>
          <div className="bat-handle"></div>
        </div>
        <div className="cricket-ball-hit">
          <div className="ball-trail"></div>
        </div>
        <div className="crack-text">CRACK!</div>
      </div>

      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Sports x Social Sentiment Analytics</p>
        <div className="header-nav">
          <Link to="/leaderboard" className="nav-link">Leaderboard</Link>
          <Link to="/compare" className="nav-link">Compare</Link>
          <Link to="/how-it-works" className="nav-link">How does this work? →</Link>
        </div>
      </header>

      <form className="search-bar" onSubmit={handleGenerate}>
        <input
          type="text"
          placeholder="Search any cricket match... e.g. India vs Australia 2023 World Cup Final"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">Generate ✨</button>
      </form>
      {genError && <p className="search-error">{genError}</p>}
      <p className="search-hint">AI-reconstructed matches may not be 100% accurate — best for well-known games.</p>

      <section className="matches-list">
        {matches.map((m) => (
          <Link to={`/match/${m.id}`} key={m.id} className="match-list-item">
            <div className={`match-list-format ${m.source === "ai_generated" ? "format-ai" : ""}`}>
              {m.format}
            </div>
            <h2>{m.title}</h2>
            <p className="match-list-date">{m.date}</p>
            <p className="match-list-result">{m.result}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}

export default Home;
