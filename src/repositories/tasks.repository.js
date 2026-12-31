// PostgreSQL is the only module that knows about the storage engine.
// pg-native's synchronous API preserves the existing service and route contract.
const Client = require('pg-native');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL must be set before starting the API');
}

const db = new Client();
db.connectSync(connectionString);

db.querySync(`
  CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT FALSE
  )
`);

const count = db.querySync('SELECT COUNT(*)::int AS count FROM tasks')[0].count;
if (count === 0) {
  db.querySync(
    `INSERT INTO tasks (title, done) VALUES
      ($1, $2), ($3, $4), ($5, $6)`,
    [
      'Read the assignment', true,
      'Build the Task API', false,
      'Try the Swagger UI', false,
    ],
  );
}

module.exports = {
  findAll() {
    return db.querySync('SELECT id, title, done FROM tasks ORDER BY id');
  },
  findById(id) {
    return db.querySync('SELECT id, title, done FROM tasks WHERE id = $1', [id])[0];
  },
  create({ title }) {
    return db.querySync(
      'INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING id, title, done',
      [title, false],
    )[0];
  },
  update(id, changes) {
    const current = this.findById(id);
    if (!current) return undefined;
    const title = changes.title ?? current.title;
    const done = changes.done ?? current.done;
    return db.querySync(
      'UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING id, title, done',
      [title, done, id],
    )[0];
  },
  remove(id) {
    return db.querySync('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]).length > 0;
  },
};
