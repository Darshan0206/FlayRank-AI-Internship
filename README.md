# Task API

A layered Express CRUD API with SQLite persistence. Tasks survive server restarts.

## Run locally

Requires Node.js 22 or newer. From the project directory, run:

```bash
npm install
npm start
```

The API listens at <http://localhost:3000> and Swagger UI is at
<http://localhost:3000/docs>. On startup, the app creates `tasks.db` in the
project root, creates the `tasks` table if needed, and inserts the three sample
tasks when the table is empty. SQLite needs no separate server, so it keeps
local development and clean-machine setup simple. The database file is ignored
by Git; every clone creates its own on first start.

## Endpoints

| Method | Path | Success | Error responses |
| --- | --- | --- | --- |
| GET | `/tasks` | `200` list of tasks | — |
| GET | `/tasks/:id` | `200` one task | `404` unknown id |
| POST | `/tasks` | `201` created task | `400` missing or empty title, invalid JSON |
| PUT | `/tasks/:id` | `200` updated task | `400` invalid body, `404` unknown id |
| DELETE | `/tasks/:id` | `204` empty response | `404` unknown id |

Errors return JSON in the form `{ "error": "message" }`. `POST` requires a
non-empty string `title`. `PUT` accepts a non-empty string `title`, a boolean
`done`, or both; at least one valid field is required.

## Verify with curl

Create a task and keep the `id` returned in the response for the remaining
requests. After restarting the server, repeat `GET /tasks/:id` to confirm the
task persisted.

```bash
curl -i http://localhost:3000/tasks
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'
curl -i http://localhost:3000/tasks/4
curl -i -X PUT http://localhost:3000/tasks/4 -H "Content-Type: application/json" -d '{"title":"Buy oat milk","done":true}'
curl -i http://localhost:3000/tasks/4
curl -i -X DELETE http://localhost:3000/tasks/4
curl -i http://localhost:3000/tasks/4
```

The first create in a new database receives ID `4`. The expected success codes
are `200`, `201`, `200`, and `204`; reading the deleted task returns `404` with
JSON error text.

Example `curl -i` response from creating a task:

```console
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":4,"title":"Buy milk","done":false}
```

## Stage 4: SQLite query

The query below was run directly against `tasks.db` with the SQLite CLI. It
returned the three seeded rows, and direct SQL updates/deletes were reflected by
`GET /tasks` immediately.

```sql
SELECT * FROM tasks;
```

The full Stage 4 query list is in [`docs/stage4-queries.sql`](docs/stage4-queries.sql).

## Swagger UI

![Swagger UI showing all five task endpoints](docs/swagger-ui.png)

Open <http://localhost:3000/docs> and use **Try it out** to create, list, update,
and delete a task.

## Layered structure

```text
index.js                              starts the server and database initialization
src/app.js                            wires Express, routes, and middleware
src/routes/tasks.routes.js            HTTP request and response handling
src/services/tasks.service.js         validation and task rules
src/repositories/tasks.repository.js  parameterized SQLite queries
src/database.js                       database file, schema, and initial seed
openapi.json                          Swagger/OpenAPI definition
```
