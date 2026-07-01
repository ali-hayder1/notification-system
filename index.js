require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
});

async function getUpcomingHighPriorityTasks() {
  const query = `
    SELECT u.name AS user_name, t.title AS task_title, t.due_date, t.priority
    FROM tasks t
    JOIN users u ON t.user_id = u.id
    WHERE t.due_date BETWEEN NOW() AND NOW() + INTERVAL '24 hours'
    AND t.status = 'pending'
    AND t.priority = 'high'
  `;

  try {
    const result = await pool.query(query);

    if (result.rows.length === 0) {
      console.log("No upcoming tasks found.");
      return;
    }
    const highPriority = result.rows.filter((task) => task.priority === "high");
    if (highPriority.length === 0) {
      console.log("No HIGH priority tasks due in the next 24 hours.");
      return;
    }
    const formatted = highPriority.map((task) => ({
      user_name: task.user_name,
      task_title: task.task_title,
      due_date: new Date(task.due_date).toLocaleString(),
      priority: task.priority,
    }));
    formatted.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    console.log("=== HIGH PRIORITY TASKS DUE IN 24 HOURS ===");
    formatted.forEach((task, i) => {
      console.log(`\n[${i + 1}] ${task.task_title}`);
      console.log(`    User:     ${task.user_name}`);
      console.log(`    Due:      ${task.due_date}`);
      console.log(`    Priority: ${task.priority.toUpperCase()}`);
    });
  } catch (err) {
    console.error("Database error:", err.message);
  } finally {
    await pool.end();
  }
}

getUpcomingHighPriorityTasks();
