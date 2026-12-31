// Express only treats a middleware as an error handler when it declares four
// parameters, so `next` must stay in the signature even though it is unused.
const { NotFoundError, ValidationError } = require('../errors');

function errorHandler(err, req, res, next) {
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: err.message });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  console.error(err.stack || err);
  return res.status(500).json({ error: 'Internal Server Error' });
}

module.exports = { errorHandler };
