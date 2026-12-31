// Initialize the SQLite file, schema, and one-time seed before serving requests.
require('./src/database');

const app = require('./app');

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  console.log(`Swagger UI is at http://localhost:${port}/docs`);
});
