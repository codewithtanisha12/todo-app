const express = require("express");
const cors = require("cors");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Open the database file (creates it the first time)
const db = new DatabaseSync("todo.db");

// Create the tasks table, only if it doesn't exist yet
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT    NOT NULL,
    done INTEGER NOT NULL DEFAULT 0
  )
`);

// SQLite saves true/false as 1/0. This turns a database row back into our task format.
function toTask(row) {
  return { id: row.id, text: row.text, done: row.done === 1 };
}

app.get("/", function (req, res) {
  res.send("The to-do backend is running!");
});

app.get("/hello", function (req, res) {
  res.send("Hello, Yash!");
});

// READ: get all tasks
app.get("/tasks", function (req, res) {
  const rows = db.prepare("SELECT * FROM tasks ORDER BY id").all();
  res.json(rows.map(toTask));
});

// CREATE: add a task
app.post("/tasks", function (req, res) {
  const text = req.body.text;
  if (typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ error: "Task text is required" });
  }

  const result = db.prepare("INSERT INTO tasks (text) VALUES (?)").run(text.trim());
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(result.lastInsertRowid);

  console.log("New task saved:", toTask(row));
  res.status(201).json(toTask(row));
});

// UPDATE: mark done or not done
app.patch("/tasks/:id", function (req, res) {
  const id = Number(req.params.id);
  if (typeof req.body.done !== "boolean") {
    return res.status(400).json({ error: "done must be true or false" });
  }

  const result = db.prepare("UPDATE tasks SET done = ? WHERE id = ?").run(req.body.done ? 1 : 0, id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Task not found" });
  }

  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  console.log("Task updated:", toTask(row));
  res.json(toTask(row));
});

// DELETE: remove a task
app.delete("/tasks/:id", function (req, res) {
  const id = Number(req.params.id);
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Task not found" });
  }

  console.log("Task deleted:", id);
  res.status(204).end();
});

app.listen(PORT, function () {
  console.log("Server running at http://localhost:" + PORT);
});