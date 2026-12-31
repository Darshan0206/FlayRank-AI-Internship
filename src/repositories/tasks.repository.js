// Stage 1: reads come from SQLite; writes move over in the next stages.
const db = require('../database');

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
  update(id, changes) {
    const current = this.findById(id);
    if (!current) return undefined;
    const title = changes.title ?? current.title;
    const done = changes.done ?? current.done;
    db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?').run(title, Number(done), id);
    return this.findById(id);
  },
  remove(id) {
    return db.prepare('DELETE FROM tasks WHERE id = ?').run(id).changes > 0;
  },
};
