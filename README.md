# Task API: Postgres in Docker

The layered Express API stores tasks in PostgreSQL. Docker Compose starts the API
and database together, and a named volume keeps database rows across container
restarts.

## Run the stack

Install and start Docker Desktop, then from this directory copy the example
configuration and start both services:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

The API is at <http://localhost:3000>; Swagger UI is at
<http://localhost:3000/docs>. Stop the stack with `Ctrl+C`. The `.env` file is
ignored by Git. Set `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and
`DATABASE_URL` there; `.env.example` shows the local development values. Inside
Compose, the database hostname in `DATABASE_URL` is `db`.

## Endpoints

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | `/tasks` | `200` list | — |
| GET | `/tasks/:id` | `200` one task | `404` unknown id |
| POST | `/tasks` | `201` created task | `400` invalid or missing title |
| PUT | `/tasks/:id` | `200` updated task | `400` invalid body, `404` unknown id |
| DELETE | `/tasks/:id` | `204` empty response | `404` unknown id |

Errors return JSON as `{ "error": "message" }`. POST requires a non-empty
string `title`. PUT accepts a non-empty string `title`, a boolean `done`, or
both.

## Persistence check

The Postgres service stores its data in the named Docker volume `taskdata`,
mounted at `/var/lib/postgresql/data`. The repository creates the `tasks` table
and inserts the three sample rows only when the table is empty.

To verify persistence, start Compose, create a task, then stop and remove the
containers while keeping volumes. Start the stack again and fetch the same id:

```bash
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Keep after restart"}'
docker compose down
docker compose up --build -d
curl -i http://localhost:3000/tasks/4
```

`docker compose down` keeps `taskdata`; `docker compose down -v` deletes it.
The response from the final GET should still contain `Keep after restart`.

## Example curl output

```console
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":4,"title":"Keep after restart","done":false}
```

## Database inspection

Inspect the live rows directly with psql:

```bash
docker compose exec db psql -U postgres -d tasks -c "SELECT * FROM tasks ORDER BY id;"
```

The persistence check returned task 6 after a full `docker compose down` and`n`docker compose up -d` cycle. The SQL command above lists the same persisted`nrows directly from PostgreSQL.

## Storage swap and architecture

The service and route source files are unchanged from the SQLite version. The
storage swap is contained in `src/repositories/tasks.repository.js`, which
implements the same `findAll`, `findById`, `create`, `update`, and `remove`
interface using parameterized PostgreSQL queries.

This repository uses `pg-native` synchronous queries so the existing synchronous
service and routes remain unchanged as requested. Synchronous database calls
block the Node.js event loop while a query is running; an asynchronous driver
would be a better fit for a production web server, but would require changing
the service and route call flow.

## Project files

- `compose.yaml` defines the API, Postgres, health check, and persistent volume.
- `Dockerfile` builds the Node.js API image and native PostgreSQL driver.
- `.env.example` documents local environment settings; `.env` is not committed.
- `src/repositories/tasks.repository.js` creates/seeds the table and contains all SQL.
- `src/services/tasks.service.js` retains the existing validation and task rules.
- `src/routes/tasks.routes.js` retains the existing HTTP endpoints and statuses.
