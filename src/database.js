const path = require('node:path');
const Database = require('better-sqlite3');

const databasePath = path.join(__dirname, '..', 'tasks.db');
const db = new Database(databasePath);

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT 0
  )
`);

const count = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
if (count === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  const seed = db.transaction(() => {
    insert.run('Read the assignment', 1);
    insert.run('Build the Task API', 0);
    insert.run('Try the Swagger UI', 0);
  });
  seed();
}

module.exports = db;
