# ReleaseCheck frontend

Responsive React + TypeScript single-page UI for the Release Checklist API. The layout keeps the release list and the selected release editor together on wide screens, and stacks them on smaller screens. It uses Tailwind CSS utilities for layout and typography, with a small `App.css` for reusable controls, statuses, and responsive details.

## Run locally

1. Start the PostgreSQL-backed API using the instructions in [`../backend/README.md`](../backend/README.md).
2. From this directory, install dependencies and start the UI:

   ```sh
   npm install
   npm run dev
   ```

3. Open the Vite URL shown in the terminal. By default, the UI sends GraphQL requests to `http://localhost:3000/graphql`.
4. To use another API URL, set `VITE_GRAPHQL_URL` in a `.env` file in this directory, for example:

   ```env
   VITE_GRAPHQL_URL=https://your-api.example.com/graphql
   ```

Build and lint:

```sh
npm run build
npm run lint
```

## Design and implementation decisions

- **API contract:** The frontend uses the existing GraphQL API; it does not duplicate release state locally. The endpoint is configurable with `VITE_GRAPHQL_URL`. API/GraphQL errors are displayed in the page instead of silently falling back to mock data.
- **Operations:** `releases` loads all releases; `createRelease` creates one; `setReleaseStep` updates a checklist item; `updateRelease` saves additional information; and `deleteRelease` removes a release. The backend derives status from the fixed checklist, so the UI displays status but never edits it.
- **Component boundaries:** `ReleaseList` owns release-row presentation, `ReleaseEditor` handles create/detail forms and checklist controls, and `StatusBadge` centralizes status labels. API types and request functions are kept in `src/api`.
- **Loading/performance:** The release editor is lazy-loaded and shows a lightweight suspense state. `useMemo` derives overview counts and filtered results only when their inputs change. The checklist contains eight steps per release, so virtualization is unnecessary.
- **Interaction/accessibility:** The interface includes loading and empty states, visible request errors, labeled form controls, keyboard focus styles, checkbox labels, and an in-app delete confirmation modal. Layout and controls adapt for mobile, tablet, and desktop widths.
- **Persistence:** Release data is fetched from and mutated through the backend API, which persists it in PostgreSQL. No browser storage or demo seed data is used.

The GraphQL schema, operation details, and PostgreSQL table are documented in [`../backend/README.md`](../backend/README.md).
