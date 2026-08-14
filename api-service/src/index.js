const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 5000;
const DATA_ROOT = path.join(__dirname, "..", "..", "data-service", "data");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

function readDataFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
}

async function callGeminiJSON(prompt, retries = 4) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      let text = result.response.text().trim();
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(text);
    } catch (err) {
      const msg = String(err);
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        console.log(`Rate limited, waiting 15s (attempt ${attempt + 1}/${retries})...`);
        await new Promise((r) => setTimeout(r, 15000));
      } else {
        throw err;
      }
    }
  }
  throw new Error("Max retries exceeded due to rate limiting.");
}

async function callGeminiText(prompt, retries = 4) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      const msg = String(err);
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        console.log(`Rate limited, waiting 15s (attempt ${attempt + 1}/${retries})...`);
        await new Promise((r) => setTimeout(r, 15000));
      } else {
        throw err;
      }
    }
  }
  throw new Error("Max retries exceeded due to rate limiting.");
}

// ---------- Existing routes ----------

app.get("/api/matches", (req, res) => {
  const data = readDataFile(path.join(DATA_ROOT, "matches_index.json"));
  res.json(data);
});

app.get("/api/matches/:id", (req, res) => {
  const matchId = req.params.id;
  const matchFolder = path.join(DATA_ROOT, "matches", matchId);

  if (!fs.existsSync(matchFolder)) {
    return res.status(404).json({ error: "Match not found" });
  }

  try {
    const match = readDataFile(path.join(matchFolder, "match_data.json"));
    const hypeMoments = readDataFile(path.join(matchFolder, "hype_moments.json"));
    const comments = readDataFile(path.join(matchFolder, "comments_analyzed.json"));
    const recap = fs.readFileSync(path.join(matchFolder, "recap.txt"), "utf-8");

    res.json({ match, hypeMoments, comments, recap });
  } catch (err) {
    res.status(500).json({ error: "Failed to load match data", details: err.message });
  }
});

// ---------- New: Leaderboard ----------

app.get("/api/leaderboard", (req, res) => {
  try {
    const index = readDataFile(path.join(DATA_ROOT, "matches_index.json"));

    const leaderboard = index.map((m) => {
      const matchFolder = path.join(DATA_ROOT, "matches", m.id);
      let peakHype = 0;
      let topMoment = null;
      let totalComments = 0;

      try {
        const hypeMoments = readDataFile(path.join(matchFolder, "hype_moments.json"));
        for (const hm of hypeMoments) {
          totalComments += hm.comment_count;
          if (hm.hype_score > peakHype) {
            peakHype = hm.hype_score;
            topMoment = hm.sample_comments[0];
          }
        }
      } catch (e) {
        // if a match is missing hype data, just skip scoring it
      }

      return {
        id: m.id,
        title: m.title,
        format: m.format,
        date: m.date,
        result: m.result,
        source: m.source,
        peakHype,
        topMoment,
        totalComments,
      };
    });

    leaderboard.sort((a, b) => b.peakHype - a.peakHype);
    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ error: "Failed to build leaderboard", details: err.message });
  }
});

// ---------- AI Match Generation ----------

app.post("/api/generate", async (req, res) => {
  const { query } = req.body;
  if (!query || query.trim().length < 3) {
    return res.status(400).json({ error: "Please provide a match description." });
  }

  try {
    const matchPrompt = `You are a cricket statistics assistant. The user wants match info for: "${query}"

Respond with ONLY a JSON object (no other text) in this exact format:
{
  "title": "<short match title>",
  "date": "<YYYY-MM-DD, your best estimate>",
  "venue": "<venue name>",
  "result": "<who won and by how much>",
  "player_of_match": "<player name>",
  "innings": [
    {"team": "<team 1>", "total": "<score>", "overs": <number>},
    {"team": "<team 2>", "total": "<score>", "overs": <number>}
  ],
  "key_moments": [
    {"over": <number>, "description": "<what happened>"}
  ]
}

Include 3-5 key_moments covering the most dramatic parts of the match. If you are not fully certain of exact details, provide your best reasonable estimate based on what you know - do not refuse.`;

    const matchData = await callGeminiJSON(matchPrompt);
    const matchId = slugify(matchData.title) + "_" + Date.now().toString().slice(-5);
    matchData.match_id = matchId;

    const momentsText = matchData.key_moments
      .map((m) => `- Over ${m.over}: ${m.description}`)
      .join("\n");

    const commentsPrompt = `Simulate realistic social media fan comments for this cricket match.

MATCH: ${matchData.title}
RESULT: ${matchData.result}

KEY MOMENTS:
${momentsText}

For EACH key moment, write 2 short realistic fan comments (like Reddit/Twitter reactions) - excited, heartbroken, shocked etc. Keep them under 20 words, emotionally varied.

Respond with ONLY a JSON array, no other text:
[{"over": <number matching a key moment>, "text": "<comment>"}]`;

    let comments = await callGeminiJSON(commentsPrompt);
    const baseDate = matchData.date;
    comments = comments.map((c, i) => ({
      ...c,
      timestamp: `${baseDate}T${(19 + Math.floor(i / 10)) % 24}:${(i * 3) % 60}:00`,
    }));

    const analyzedComments = [];
    for (const c of comments) {
      const sentimentPrompt = `Analyze the sentiment of this cricket fan comment.
Respond with ONLY a JSON object: {"score": <-1 to 1>, "emotion": "<excited/heartbroken/angry/neutral/happy/shocked>"}
Comment: "${c.text}"`;
      try {
        const sentiment = await callGeminiJSON(sentimentPrompt);
        analyzedComments.push({ ...c, sentiment_score: sentiment.score, emotion: sentiment.emotion });
      } catch (e) {
        analyzedComments.push({ ...c, sentiment_score: 0, emotion: "unknown" });
      }
      await new Promise((r) => setTimeout(r, 4000));
    }

    const grouped = {};
    for (const c of analyzedComments) {
      if (!grouped[c.over]) grouped[c.over] = [];
      grouped[c.over].push(c);
    }
    const hypeMoments = Object.entries(grouped)
      .map(([over, cs]) => {
        const avg = cs.reduce((sum, c) => sum + Math.abs(c.sentiment_score), 0) / cs.length;
        return {
          over: parseFloat(over),
          hype_score: Math.round(avg * 100) / 100,
          comment_count: cs.length,
          sample_comments: cs.slice(0, 2).map((c) => c.text),
        };
      })
      .filter((m) => m.hype_score >= 0.6)
      .sort((a, b) => a.over - b.over);

    const momentsForRecap = hypeMoments
      .map((m) => `- Over ${m.over}: ${m.sample_comments[0]}`)
      .join("\n");

    const recapPrompt = `You are a sports journalist writing a short, engaging recap of a cricket match.

MATCH FACTS:
Title: ${matchData.title}
Venue: ${matchData.venue}
Date: ${matchData.date}
Result: ${matchData.result}
Player of the Match: ${matchData.player_of_match}
Innings: ${matchData.innings[0].team} ${matchData.innings[0].total}, ${matchData.innings[1].team} ${matchData.innings[1].total}

KEY MOMENTS THAT SPARKED THE BIGGEST FAN REACTIONS:
${momentsForRecap}

Write a 150-200 word recap in an engaging sports-journalism style, referencing the emotional highs and lows.`;

    const recap = await callGeminiText(recapPrompt);

    const matchFolder = path.join(DATA_ROOT, "matches", matchId);
    fs.mkdirSync(matchFolder, { recursive: true });
    fs.writeFileSync(path.join(matchFolder, "match_data.json"), JSON.stringify(matchData, null, 2));
    fs.writeFileSync(path.join(matchFolder, "comments_analyzed.json"), JSON.stringify(analyzedComments, null, 2));
    fs.writeFileSync(path.join(matchFolder, "hype_moments.json"), JSON.stringify(hypeMoments, null, 2));
    fs.writeFileSync(path.join(matchFolder, "recap.txt"), recap);

    const indexPath = path.join(DATA_ROOT, "matches_index.json");
    const index = readDataFile(indexPath);
    index.push({
      id: matchId,
      title: matchData.title,
      date: matchData.date,
      format: "AI Generated",
      result: matchData.result,
      source: "ai_generated",
    });
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));

    res.json({ success: true, matchId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate match", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`MomentumAI API running at http://localhost:${PORT}`);
});
