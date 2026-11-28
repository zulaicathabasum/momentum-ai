import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const EMOTION_COLORS = {
  excited: "#F4C430",
  happy: "#4CAF50",
  heartbroken: "#E63946",
  shocked: "#9C6ADE",
  angry: "#FF6B35",
  neutral: "#8B93A7",
  unknown: "#4A5568",
};

function MatchDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_BASE}/api/matches/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Match not found");
        return res.json();
      })
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="loading">Loading MomentumAI...</div>;
  if (error) return (
    <div className="app">
      <div className="loading">Match not found. <Link to="/" className="nav-link">← Back to matches</Link></div>
    </div>
  );

  const { match, hypeMoments, comments, recap } = data;

  const emotionCounts = comments.reduce((acc, c) => {
    acc[c.emotion] = (acc[c.emotion] || 0) + 1;
    return acc;
  }, {});
  const emotionData = Object.entries(emotionCounts).map(([emotion, count]) => ({
    name: emotion,
    value: count,
  }));

  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Sports x Social Sentiment Analytics</p>
        <Link to="/" className="nav-link">← All matches</Link>
      </header>

      <section className="match-card">
        <h2>{match.title}</h2>
        <p>{match.venue} — {match.date}</p>
        <p className="result">{match.result}</p>
        <p>Player of the Match: <strong>{match.player_of_match}</strong></p>
      </section>

      <section className="chart-section">
        <h3>Hype Moments Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={hypeMoments}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A3348" />
            <XAxis dataKey="over" label={{ value: "Over", position: "insideBottom", offset: -5 }} stroke="#8B93A7" />
            <YAxis domain={[0, 1]} label={{ value: "Hype Score", angle: -90, position: "insideLeft" }} stroke="#8B93A7" />
            <Tooltip contentStyle={{ background: "#141B2E", border: "1px solid #F4C430" }} />
            <Line type="monotone" dataKey="hype_score" stroke="#F4C430" strokeWidth={3} dot={{ r: 6, fill: "#F4C430" }} />
          </LineChart>
        </ResponsiveContainer>
      </section>

      <section className="chart-section">
        <h3>Emotion Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={emotionData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
              {emotionData.map((entry, i) => (
                <Cell key={i} fill={EMOTION_COLORS[entry.name] || "#8B93A7"} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#141B2E", border: "1px solid #F4C430" }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </section>

      <Link to={`/match/${id}/comments`} className="view-comments-link">
        View all {comments.length} fan comments →
      </Link>

      <section className="recap-card">
        <h3>AI-Generated Recap</h3>
        {recap.split("**").map((part, i) =>
          i % 2 === 1 ? (
            <p key={i} className="recap-headline">{part}</p>
          ) : (
            part.trim() && <p key={i}>{part.trim()}</p>
          )
        )}
      </section>
    </div>
  );
}

export default MatchDetail;
