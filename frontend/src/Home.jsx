import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_BASE = "http://localhost:5000";

function Home() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/matches`)
      .then((res) => res.json())
      .then((data) => {
        setMatches(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading">Loading MomentumAI...</div>;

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
        <Link to="/how-it-works" className="nav-link">How does this work? →</Link>
      </header>

      <section className="matches-list">
        {matches.map((m) => (
          <Link to={`/match/${m.id}`} key={m.id} className="match-list-item">
            <div className="match-list-format">{m.format}</div>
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
