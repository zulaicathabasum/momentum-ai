const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors()); // allow requests from our React frontend later

// Helper: read a JSON file from the data-service folder
function readDataFile(filename) {
  const filePath = path.join(__dirname, "..", "..", "data-service", "data", filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

// Endpoint 1: match facts
app.get("/api/match", (req, res) => {
  const data = readDataFile("match_data.json");
  res.json(data);
});

// Endpoint 2: hype moments
// Endpoint: all analyzed comments (for the comments feed + emotion chart)
app.get("/api/comments", (req, res) => {
  const data = readDataFile("comments_analyzed.json");
  res.json(data);
});
// Endpoint 3: AI recap (this one is plain text, not JSON, so read it differently)
app.get("/api/recap", (req, res) => {
  const filePath = path.join(__dirname, "..", "..", "data-service", "data", "recap.txt");
  const recap = fs.readFileSync(filePath, "utf-8");
  res.json({ recap });
});

app.listen(PORT, () => {
  console.log(`MomentumAI API running at http://localhost:${PORT}`);
});