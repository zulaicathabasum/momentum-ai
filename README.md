# MomentumAI

**Sports x Social Sentiment Analytics** - an AI-powered platform that fuses cricket match data with simulated fan reactions to detect emotional "hype moments" and auto-generate AI-written match recaps.

Built as a full-stack, AI-integrated data analytics project combining Python, Node.js, React, and Google's Gemini API.

---

## What it does

MomentumAI takes a cricket match and answers a question standard scorecards can't: which moments actually made fans feel something, and how did the story of the match unfold emotionally?

For each match, the pipeline:
1. Takes real match facts (score, venue, result, key moments)
2. Analyzes fan comments using an LLM to score sentiment (-1 to +1) and label the emotion (excited, heartbroken, shocked, etc.)
3. Detects hype moments - points in the match where fan reaction intensity spiked, whether from joy or heartbreak
4. Generates a natural-language AI recap in a sports-journalism style, referencing the emotional arc of the match
5. Displays everything in an interactive dashboard: a hype timeline chart, an emotion breakdown chart, a scrollable comments feed, and the AI recap

## Key feature: AI Match Generation

Beyond the curated match library, users can type in any cricket match (e.g. "2011 World Cup Final India vs Sri Lanka") and the app will:
- Use Gemini to reconstruct the match facts and key moments
- Generate realistic simulated fan reactions
- Run the full sentiment -> hype detection -> recap pipeline on it live
- Save it as a new match, clearly tagged "AI Generated" to distinguish it from fact-checked curated matches

This turns the whole platform into a dynamic, on-demand analytics tool rather than a fixed dataset.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Data & AI Pipeline | Python, Google Gemini API | Sentiment analysis, hype detection, recap generation (offline pipeline for curated matches) |
| API | Node.js, Express, Google Gemini SDK | Serves match data; powers live AI match generation |
| Frontend | React (Vite), React Router, Recharts | Multi-page dashboard with interactive charts |
| Styling | Custom CSS, cricket-themed design system | Distinctive "stadium at night" visual identity |

---

## Architecture

```
momentum-ai/
|-- data-service/          Python: offline data pipeline for curated matches
|   |-- src/
|   |   |-- analyze_sentiment.py
|   |   |-- detect_hype.py
|   |   |-- generate_recap.py
|   |   |-- generate_comments.py
|   |-- data/
|       |-- matches_index.json
|       |-- matches/
|           |-- <match_id>/
|               |-- match_data.json
|               |-- comments_analyzed.json
|               |-- hype_moments.json
|               |-- recap.txt
|
|-- api-service/            Node/Express: REST API + live AI generation
|   |-- src/index.js
|
|-- frontend/                React (Vite) dashboard
    |-- src/
        |-- Home.jsx          Match list + AI search
        |-- MatchDetail.jsx   Charts + recap for one match
        |-- CommentsPage.jsx  Full fan comments feed
        |-- HowItWorks.jsx    Pipeline explainer
```

Data flow: Python pipeline (or the live Node `/api/generate` endpoint) produces structured JSON per match -> Node API serves it -> React fetches and visualizes it.

---

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/matches` | GET | List all matches (curated + AI-generated) |
| `/api/matches/:id` | GET | Full data for one match (facts, hype moments, comments, recap) |
| `/api/generate` | POST | Generate a new match on-demand via Gemini (`{ "query": "..." }`) |

---

## Running Locally

### 1. Data pipeline (Python) - optional, only needed to add new curated matches
```bash
cd data-service
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```
Create a `.env` file with:
```
GEMINI_API_KEY=your_key_here
```
Run the pipeline for a match:
```bash
python src/analyze_sentiment.py <match_id>
python src/detect_hype.py <match_id>
python src/generate_recap.py <match_id>
```

### 2. API server (Node)
```bash
cd api-service
npm install
```
Create a `.env` file with:
```
GEMINI_API_KEY=your_key_here
```
Run:
```bash
node src/index.js
```
Runs on `http://localhost:5000`

### 3. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

---

## Design Notes

The visual identity is a "stadium at night" theme - deep navy backgrounds, floodlight-gold accents, and cricket-specific motifs (a stitched-seam border on match cards, a bat-hits-ball animated hero on the home page). Typography mixes a condensed display face (scoreboard feel) with a monospace face for stats and data (digital-readout feel).

## Known Limitations

- AI-generated matches rely on the model's training knowledge and may occasionally contain inaccuracies for lesser-known matches - this is disclosed in the UI.
- Fan comments (for both curated and AI-generated matches) are simulated, not pulled from live social media, due to third-party API access constraints during development.

---

## Author's Note

This project was built to demonstrate a full-stack pipeline combining data engineering, custom analytics (hype-moment detection), and applied LLM usage (sentiment analysis + generative writing) in a single cohesive product - not AI for its own sake, but AI used where it's genuinely the right tool for the job.
