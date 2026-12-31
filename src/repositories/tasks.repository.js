// Stage 1: reads come from SQLite; writes move over in the next stages.
const db = require('../database');
const store = require('../data/tasks');

function toTask(row) {
  if (!row) return undefined;
  return { id: row.id, title: row.title, done: Boolean(row.done) };
}

module.exports = {
  findAll() {
    return db.prepare('SELECT * FROM tasks').all().map(toTask);
  },
  findById(id) {
    return toTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(id));
  },
  create({ title }) {
    const result = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)').run(title, 0);
    return toTask(db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(result.lastInsertRowid)));
  },
  update: store.update,
  remove: store.remove,
};
