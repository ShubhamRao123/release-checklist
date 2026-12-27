# Release Checklist API

## Run locally

1. Use Node.js 22.18 or newer.
2. Create a PostgreSQL database (for example, `release_checklist`) and set its connection URL in `backend/.env` as `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE`.
3. From the `backend` directory, install dependencies with `npm install`.
4. Start the API with `npm run dev`. On startup, it creates the `releases` table if it does not exist.
5. Use the GraphQL endpoint at `http://localhost:3000/graphql`.

Run the API tests with `npm test`.

## Backend structure

```text
backend/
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

