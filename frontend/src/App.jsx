import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import "./App.css";

const API_BASE = "http://localhost:5000";

function App() {
  const [match, setMatch] = useState(null);
  const [hypeMoments, setHypeMoments] = useState([]);
  const [recap, setRecap] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [matchRes, hypeRes, recapRes] = await Promise.all([
        fetch(`${API_BASE}/api/match`),
        fetch(`${API_BASE}/api/hype-moments`),
        fetch(`${API_BASE}/api/recap`),
      ]);

      const matchData = await matchRes.json();
      const hypeData = await hypeRes.json();
      const recapData = await recapRes.json();

      setMatch(matchData);
      setHypeMoments(hypeData);
      setRecap(recapData.recap);
      setLoading(false);
    }

    fetchData();
  }, []);

  if (loading) return <div className="loading">Loading MomentumAI...</div>;

  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Sports x Social Sentiment Analytics</p>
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
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="over" label={{ value: "Over", position: "insideBottom", offset: -5 }} />
            <YAxis domain={[0, 1]} label={{ value: "Hype Score", angle: -90, position: "insideLeft" }} />
            <Tooltip />
            <Line type="monotone" dataKey="hype_score" stroke="#e63946" strokeWidth={3} dot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </section>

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

export default App;