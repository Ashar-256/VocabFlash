const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

let pool;

async function initDb() {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'vocabflash',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  console.log("Connected to MySQL database via Pool");
}

initDb().catch(console.error);

// Utility: convert object keys to UPPERCASE so the frontend doesn't need to change
function upperKeys(obj) {
  return Object.keys(obj).reduce((acc, key) => {
    acc[key.toUpperCase()] = obj[key];
    return acc;
  }, {});
}

// 1. GET /topics
app.get("/topics", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM vw_topic_cards");
    res.json(rows.map(upperKeys));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. GET /flashcards/:topicId
app.get("/flashcards/:topicId", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM FLASHCARDS WHERE topic_id = ?", [req.params.topicId]);
    res.json(rows.map(upperKeys));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POST /flashcards 
app.post("/flashcards", async (req, res) => {
  const { topic_id, term, part_of_speech, definition, example, synonyms, difficulty } = req.body;
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
     return res.status(400).json({ error: "Invalid difficulty level. Must be easy, medium, or hard." });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO FLASHCARDS (topic_id, term, part_of_speech, definition, example, synonyms, difficulty) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [topic_id, term, part_of_speech || "", definition, example || "", synonyms || "", difficulty]
    );
    res.status(201).json({ message: "Flashcard created", card_id: result.insertId });
  } catch (err) {
    res.status(400).json({ error: err.message }); 
  }
});

// 4. GET /progress/:userId
app.get("/progress/:userId", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM PROGRESS WHERE user_id = ?", 
      [req.params.userId]
    );
    res.json(rows.map(upperKeys));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. GET /progress/:userId/:topicId
app.get("/progress/:userId/:topicId", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.progress_id, p.user_id, p.card_id, p.status, p.last_reviewed,
              f.term, f.part_of_speech, f.definition, f.example, f.synonyms, f.difficulty, f.topic_id
       FROM PROGRESS p
       JOIN FLASHCARDS f ON p.card_id = f.card_id
       WHERE p.user_id = ? AND f.topic_id = ?`,
      [req.params.userId, req.params.topicId]
    );
    res.json(rows.map(upperKeys));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. PUT /progress/:userId/:cardId
app.put("/progress/:userId/:cardId", async (req, res) => {
  const { status } = req.body;
  if (!['not_started', 'in_progress', 'mastered'].includes(status)) {
     return res.status(400).json({ error: "Invalid status" });
  }
  
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Check if progress exists
    const [progRows] = await connection.query(
      "SELECT progress_id, status FROM PROGRESS WHERE user_id = ? AND card_id = ?",
      [req.params.userId, req.params.cardId]
    );

    if (progRows.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ error: "Progress record not found." });
    }

    // 2. Update progress
    await connection.execute(
      "UPDATE PROGRESS SET status = ?, last_reviewed = CURRENT_TIMESTAMP WHERE user_id = ? AND card_id = ?",
      [status, req.params.userId, req.params.cardId]
    );

    await connection.commit();
    connection.release();
    res.json({ message: "Progress updated successfully" });

  } catch (err) {
    await connection.rollback();
    connection.release();
    res.status(500).json({ error: err.message });
  }
});

// 7. GET /reports/dashboard/:userId
app.get("/reports/dashboard/:userId", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM vw_student_progress WHERE user_id = ?",
      [req.params.userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Student not found" });
    res.json(upperKeys(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. GET /reports/student-topics
app.get("/reports/student-topics", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM vw_student_topic_progress");
    res.json(rows.map(upperKeys));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth
app.post("/auth/login", async (req, res) => {
  const { username } = req.body;
  try {
    const [rows] = await pool.query(
      "SELECT * FROM USERS WHERE username = ?",
      [username]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid username" });
    }
    res.json(upperKeys(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
