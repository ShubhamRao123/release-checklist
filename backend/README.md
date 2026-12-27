# Release Checklist API

## Run locally

1. Use Node.js 22.18 or newer.
2. Create a PostgreSQL database (for example, `release_checklist`) and set its connection URL in `backend/.env` as `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE`.
3. From the `backend` directory, install dependencies with `npm install`.
4. Start the API with `npm run dev`. On startup, it creates the `releases` table if it does not exist.
5. Use the GraphQL endpoint at `http://localhost:3000/graphql`.

Run the API tests with `npm test`.

## Run with Docker

From the `backend` directory, run:

```sh
docker compose up --build
```

This starts the API at `http://localhost:3000/graphql` and a PostgreSQL database. The database is kept in a Docker volume between runs. The default database credentials are for local development only. You can override them with `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`; set `HOST_PORT` to change the host port.

Stop the services with `docker compose down`. This leaves the database volume intact.

## Backend structure

```text
backend/
  Dockerfile
  docker-compose.yaml
  api/       PostgreSQL-backed release resolvers and release logic
  schema/    GraphQL types and the DateTime scalar
  routes/    Apollo GraphQL route mounted at /graphql
  index.js   PostgreSQL connection, table setup, and server startup
```

## GraphQL operations

- `releases` and `release(id)` read releases.
- `createRelease(input: { name, date, additionalInfo })` creates a release.
- `updateRelease(id, input: { additionalInfo })` updates or clears its additional information.
- `setReleaseStep(releaseId, stepId, completed)` checks or unchecks one of the eight fixed steps.
- `deleteRelease(id)` deletes a release and returns whether one was found.

Release status (`planned`, `ongoing`, or `done`) is derived from the completed steps and cannot be set directly.

