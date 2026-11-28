import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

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

function CommentsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/matches/${id}`)
      .then((res) => res.json())
      .then((result) => {
        setData(result);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="loading">Loading MomentumAI...</div>;

  const { match, comments } = data;

  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">Fan Comments Feed</p>
        <Link to={`/match/${id}`} className="nav-link">← Back to {match.title}</Link>
      </header>

      <section className="chart-section">
        <h3>{comments.length} Fan Reactions</h3>
        <div className="comments-feed comments-feed-full">
          {comments.map((c, i) => (
            <div
              key={i}
              className="comment-item"
              style={{ "--emotion-color": EMOTION_COLORS[c.emotion] || "#8B93A7" }}
            >
              <span className="emotion-badge" style={{ background: EMOTION_COLORS[c.emotion] || "#8B93A7" }}>
                {c.emotion}
              </span>
              <span className="comment-over">Over {c.over}</span>
              <p className="comment-text">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default CommentsPage;
