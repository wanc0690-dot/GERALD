const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Serve your frontend from the /public folder
app.use(express.static(path.join(__dirname, "public")));

// Connect to SQLite database (creates wantech.db automatically)
const db = new sqlite3.Database("./wantech.db", (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("Connected to wantech.db");
  }
});

// Create the programs table if it doesn't exist
db.run(`
  CREATE TABLE IF NOT EXISTS programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    duration TEXT,
    description TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// GET all programs
app.get("/api/programs", (req, res) => {
  db.all("SELECT * FROM programs ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST a new program
app.post("/api/programs", (req, res) => {
  const { title, category, duration, description } = req.body;
  if (!title || !category || !description) {
    return res.status(400).json({ error: "Title, category, and description are required." });
  }

  const sql = `INSERT INTO programs (title, category, duration, description) VALUES (?, ?, ?, ?)`;
  db.run(sql, [title, category, duration || "", description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, title, category, duration, description });
  });
});

// DELETE a program
app.delete("/api/programs/:id", (req, res) => {
  db.run("DELETE FROM programs WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes > 0 });
  });
});

app.listen(PORT, () => {
  console.log(`WAN TECH server running at http://localhost:${PORT}`);
});