const repository = require('../repositories/tasks.repository');
const { NotFoundError, ValidationError } = require('../errors');

function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError('Request body must be a JSON object');
  }
}

function requireId(id) {
  if (!Number.isInteger(id) || id < 1) {
    throw new NotFoundError(`Task ${id} not found`);
  }
}

function listTasks() {
  return repository.findAll();
}

function getTask(id) {
  requireId(id);
  const task = repository.findById(id);
  if (!task) throw new NotFoundError(`Task ${id} not found`);
  return task;
}

function createTask(body) {
  requireObject(body);
  if (typeof body.title !== 'string' || body.title.trim() === '') {
    throw new ValidationError('title is required and must be a non-empty string');
  }
  return repository.create({ title: body.title.trim() });
}

function updateTask(id, body) {
  requireId(id);
  requireObject(body);
  const changes = {};

  if (Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      throw new ValidationError('title must be a non-empty string');
    }
    changes.title = body.title.trim();
  }

  if (Object.hasOwn(body, 'done')) {
    if (typeof body.done !== 'boolean') {
      throw new ValidationError('done must be a boolean');
    }
    changes.done = body.done;
  }

  if (Object.keys(changes).length === 0) {
    throw new ValidationError('Provide at least one valid field: title or done');
  }

  const task = repository.update(id, changes);
  if (!task) throw new NotFoundError(`Task ${id} not found`);
  return task;
}

function deleteTask(id) {
  requireId(id);
  if (!repository.remove(id)) throw new NotFoundError(`Task ${id} not found`);
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
