// In-memory data only. Restarting the process resets these seed tasks.
const tasks = [
  { id: 1, title: 'Read the assignment', done: true },
  { id: 2, title: 'Build the Task API', done: false },
  { id: 3, title: 'Try the Swagger UI', done: false },
];

let nextId = 4;

function findAll() {
  return tasks;
}

function findById(id) {
  return tasks.find((task) => task.id === id);
}

function create({ title }) {
  const task = { id: nextId++, title, done: false };
  tasks.push(task);
  return task;
}

function update(id, changes) {
  const task = findById(id);
  if (!task) return undefined;
  Object.assign(task, changes);
  return task;
}

function remove(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

module.exports = { findAll, findById, create, update, remove };
