import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

function MiniMatchPanel({ matchId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!matchId) return;
    fetch(`${API_BASE}/api/matches/${matchId}`)
      .then((res) => res.json())
      .then(setData);
  }, [matchId]);

  if (!matchId) return <div className="compare-panel compare-panel-empty">Select a match</div>;
  if (!data) return <div className="compare-panel compare-panel-empty">Loading...</div>;

  const { match, hypeMoments, comments } = data;
  const peakHype = hypeMoments.reduce((max, m) => Math.max(max, m.hype_score), 0);
  const emotionCounts = comments.reduce((acc, c) => {
    acc[c.emotion] = (acc[c.emotion] || 0) + 1;
    return acc;
  }, {});
  const topEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="compare-panel">
      <h2>{match.title}</h2>
      <p className="compare-meta">{match.venue} — {match.date}</p>
      <p className="compare-result">{match.result}</p>

      <div className="compare-stats">
        <div className="compare-stat">
          <div className="compare-stat-value">{peakHype.toFixed(2)}</div>
          <div className="compare-stat-label">Peak Hype</div>
        </div>
        <div className="compare-stat">
          <div className="compare-stat-value">{hypeMoments.length}</div>
          <div className="compare-stat-label">Hype Moments</div>
        </div>
        <div className="compare-stat">
          <div className="compare-stat-value">{comments.length}</div>
          <div className="compare-stat-label">Comments</div>
        </div>
        <div className="compare-stat">
          <div className="compare-stat-value">{topEmotion ? topEmotion[0] : "-"}</div>
          <div className="compare-stat-label">Top Emotion</div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={hypeMoments}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3348" />
          <XAxis dataKey="over" stroke="#8B93A7" fontSize={11} />
          <YAxis domain={[0, 1]} stroke="#8B93A7" fontSize={11} />
          <Tooltip contentStyle={{ background: "#141B2E", border: "1px solid #F4C430" }} />
          <Line type="monotone" dataKey="hype_score" stroke="#F4C430" strokeWidth={2} dot={{ r: 4, fill: "#F4C430" }} />
        </LineChart>
      </ResponsiveContainer>

      <Link to={`/match/${match.match_id}`} className="nav-link">View full match →</Link>
    </div>
  );
}

function Compare() {
  const [matches, setMatches] = useState([]);
  const [matchA, setMatchA] = useState("");
  const [matchB, setMatchB] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/matches`)
      .then((res) => res.json())
      .then(setMatches);
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Compare Matches</p>
        <Link to="/" className="nav-link">← All matches</Link>
      </header>

      <div className="compare-selectors">
        <select value={matchA} onChange={(e) => setMatchA(e.target.value)}>
          <option value="">Select match A</option>
          {matches.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>
        <span className="compare-vs">VS</span>
        <select value={matchB} onChange={(e) => setMatchB(e.target.value)}>
          <option value="">Select match B</option>
          {matches.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>
      </div>

      <div className="compare-grid">
        <MiniMatchPanel matchId={matchA} />
        <MiniMatchPanel matchId={matchB} />
      </div>
    </div>
  );
}

export default Compare;
