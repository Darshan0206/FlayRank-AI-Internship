// The repository is the only layer that knows tasks are stored in an array.
const store = require('../data/tasks');

module.exports = {
  findAll: store.findAll,
  findById: store.findById,
  create: store.create,
  update: store.update,
  remove: store.remove,
};
