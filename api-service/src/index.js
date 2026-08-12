const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());

const DATA_ROOT = path.join(__dirname, "..", "..", "data-service", "data");

function readDataFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

// Endpoint: list all matches (for the home page)
app.get("/api/matches", (req, res) => {
  const data = readDataFile(path.join(DATA_ROOT, "matches_index.json"));
  res.json(data);
});

// Endpoint: get everything for one specific match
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

app.listen(PORT, () => {
  console.log(`MomentumAI API running at http://localhost:${PORT}`);
});
