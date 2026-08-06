import { Link } from "react-router-dom";

function HowItWorks() {
  return (
    <div className="app">
      <header className="header">
        <h1>MomentumAI</h1>
        <p className="tagline">How It Works</p>
      </header>

      <section className="match-card" style={{ textAlign: "left" }}>
        <h2 style={{ marginBottom: "20px" }}>The Pipeline</h2>

        <div className="step">
          <h3 className="step-title">1. Data Collection</h3>
          <p>Real match facts and fan comments are timestamped and tied to specific overs of the match.</p>
        </div>

        <div className="step">
          <h3 className="step-title">2. AI Sentiment Analysis</h3>
          <p>Each comment is analyzed by Google's Gemini AI, which scores it from -1 (very negative) to +1 (very positive) and labels the emotion behind it.</p>
        </div>

        <div className="step">
          <h3 className="step-title">3. Hype Detection</h3>
          <p>A custom algorithm groups comments by over and calculates reaction intensity — both strong excitement and strong heartbreak count as "hype," since both represent emotionally big moments.</p>
        </div>

        <div className="step">
          <h3 className="step-title">4. AI Recap Generation</h3>
          <p>Gemini is given the match facts and detected hype moments, then writes a natural-language recap in a sports-journalism style — referencing the emotional arc of the match, not just the final score.</p>
        </div>

        <Link to="/" className="back-link">← Back to Dashboard</Link>
      </section>
    </div>
  );
}

export default HowItWorks;