# Task API

A small task API built with Node.js and Express. It uses a layered design and
keeps data in memory only. Restarting the server restores three example tasks.

## Run locally

Requires Node.js 18 or newer. From the project directory, install dependencies
once and start the server:

```bash
npm install
npm start
```

The server listens at <http://localhost:3000>. Swagger UI is at
<http://localhost:3000/docs>. Set `PORT` to change the port (for example,
`$env:PORT=4000; npm start` in PowerShell or `PORT=4000 npm start` in macOS/Linux).

## Endpoints

| Method | Path | Success | Error responses |
| --- | --- | --- | --- |
| GET | `/tasks` | `200` list of tasks | — |
| GET | `/tasks/:id` | `200` one task | `404` unknown id |
| POST | `/tasks` | `201` created task | `400` missing or empty title, invalid JSON |
| PUT | `/tasks/:id` | `200` updated task | `400` invalid body, `404` unknown id |
| DELETE | `/tasks/:id` | `204` empty response | `404` unknown id |

Errors return JSON in the form `{ "error": "message" }`. A task has this shape:

```json
{ "id": 4, "title": "Buy milk", "done": false }
```

`POST` requires a non-empty string `title`. `PUT` accepts a non-empty string
`title`, a boolean `done`, or both. At least one valid field is required.

## Verify with curl

With the server running, this full cycle creates a task, reads it, updates it,
reads the update, and deletes it. The seed data uses IDs 1–3, so the first new
task gets ID 4. Run the block again to see the same cycle against a fresh server
process (restart `npm start` between runs).

```bash
curl -i http://localhost:3000/tasks
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Buy milk"}'
curl -i http://localhost:3000/tasks/4
curl -i -X PUT http://localhost:3000/tasks/4 -H "Content-Type: application/json" -d '{"title":"Buy oat milk","done":true}'
curl -i http://localhost:3000/tasks/4
curl -i -X DELETE http://localhost:3000/tasks/4
curl -i http://localhost:3000/tasks/4
```

Example `curl -i` output from `GET /tasks/1` (the date and ETag vary by run):

```console
$ curl -i http://localhost:3000/tasks/1
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 50
ETag: W/"32-SRKHwDuJEdRMW9LDDS3gTqWlcCY"
Date: Thu, 31 Dec 2026 13:24:26 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":1,"title":"Read the assignment","done":true}
```

## Stage 5: Swagger UI

![Swagger UI showing all five task endpoints](docs/swagger-ui.png)

Open <http://localhost:3000/docs>, expand each endpoint and select **Try it
out**. Create a task, list tasks, update the created task, and delete it using Swagger UI. The
interactive page is generated from [openapi.json](openapi.json).

## Layered structure

```text
index.js                         starts the server
src/app.js                       wires Express, routes, and middleware
src/routes/tasks.routes.js       HTTP request and response handling
src/services/tasks.service.js    validation and task rules
src/repositories/tasks.repository.js data access interface
src/data/tasks.js                in-memory list
src/middleware/                  JSON errors and unknown routes
openapi.json                     Swagger/OpenAPI definition
```

There is no database or file persistence. The repository layer can be replaced
if storage changes later while routes and business rules remain separate.
