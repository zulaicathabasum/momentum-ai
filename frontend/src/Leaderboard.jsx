import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/leaderboard`)
      .then((res) => res.json())
      .then((result) => {
        setData(result);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading">Loading MomentumAI...</div>;

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Most Hyped Matches</p>
        <Link to="/" className="nav-link">← All matches</Link>
      </header>

      <section className="leaderboard-list">
        {data.map((m, i) => (
          <Link to={`/match/${m.id}`} key={m.id} className="leaderboard-item">
            <div className="leaderboard-rank">
              {i < 3 ? medals[i] : `#${i + 1}`}
            </div>
            <div className="leaderboard-info">
              <div className="leaderboard-format">{m.format}</div>
              <h2>{m.title}</h2>
              <p className="leaderboard-result">{m.result}</p>
              {m.topMoment && (
                <p className="leaderboard-quote">"{m.topMoment}"</p>
              )}
            </div>
            <div className="leaderboard-score">
              <div className="leaderboard-score-number">{m.peakHype}</div>
              <div className="leaderboard-score-label">peak hype</div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}

export default Leaderboard;
