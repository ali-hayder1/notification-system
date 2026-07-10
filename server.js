require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
const PORT = 3001;

// ── Database Connection ──────────────────────────────
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
});

// ── Root Route ───────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "🚀 Notification System API is running!",
    endpoints: [
      "GET /tasks/overdue",
      "GET /tasks/upcoming",
      "GET /tasks/high-priority",
      "GET /users/pending",
    ],
  });
});

// ── 1. Overdue Tasks ─────────────────────────────────
app.get("/tasks/overdue", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id, t.title, t.due_date, t.status, t.priority,
        u.name AS user_name, u.email AS user_email
      FROM tasks t
      JOIN users u ON t.user_id = u.id
      WHERE t.due_date < NOW() AND t.status = 'pending'
      ORDER BY t.due_date ASC
    `);

    if (result.rows.length === 0) {
      return res.json({ message: "No overdue tasks found.", data: [] });
    }

    res.json({
      message: `Found ${result.rows.length} overdue task(s)`,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── 2. Upcoming Tasks (next 24 hours) ────────────────
app.get("/tasks/upcoming", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id, t.title, t.due_date, t.status, t.priority,
        u.name AS user_name, u.email AS user_email
      FROM tasks t
      JOIN users u ON t.user_id = u.id
      WHERE t.due_date BETWEEN NOW() AND NOW() + INTERVAL '24 hours'
      AND t.status = 'pending'
      ORDER BY t.due_date ASC
    `);

    if (result.rows.length === 0) {
      return res.json({
        message: "No upcoming tasks in next 24 hours.",
        data: [],
      });
    }

    res.json({
      message: `Found ${result.rows.length} upcoming task(s)`,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── 3. High Priority Overdue Tasks ───────────────────
app.get("/tasks/high-priority", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id, t.title, t.due_date, t.status, t.priority,
        u.name AS user_name, u.email AS user_email
      FROM tasks t
      JOIN users u ON t.user_id = u.id
      WHERE t.due_date < NOW() 
      AND t.status = 'pending'
      AND t.priority = 'high'
      ORDER BY t.due_date ASC
    `);

    if (result.rows.length === 0) {
      return res.json({
        message: "No high priority overdue tasks found.",
        data: [],
      });
    }

    // Sort in JavaScript as well
    const sorted = result.rows.sort(
      (a, b) => new Date(a.due_date) - new Date(b.due_date),
    );

    res.json({
      message: `Found ${sorted.length} high priority overdue task(s)`,
      count: sorted.length,
      data: sorted,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── 4. Users With 3+ Pending Tasks ───────────────────
app.get("/users/pending", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id, u.name, u.email,
        COUNT(t.id) AS pending_task_count
      FROM users u
      JOIN tasks t ON t.user_id = u.id
      WHERE t.status = 'pending'
      GROUP BY u.id, u.name, u.email
      HAVING COUNT(t.id) > 3
      ORDER BY pending_task_count DESC
    `);

    if (result.rows.length === 0) {
      return res.json({
        message: "No users with more than 3 pending tasks.",
        data: [],
      });
    }

    res.json({
      message: `Found ${result.rows.length} user(s) with 3+ pending tasks`,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start Server ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   GET http://localhost:${PORT}/tasks/overdue`);
  console.log(`   GET http://localhost:${PORT}/tasks/upcoming`);
  console.log(`   GET http://localhost:${PORT}/tasks/high-priority`);
  console.log(`   GET http://localhost:${PORT}/users/pending`);
});
