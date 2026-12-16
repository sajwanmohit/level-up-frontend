# Level Up

**Train. Track. Progress.**

A responsive fitness tracker for daily workouts, exercise/set history, training programmes, personal records, body-weight check-ins, daily nutrition totals, and backend-powered progress analytics.

## Stack

- React 19, TypeScript, and Vite
- Tailwind CSS and a small responsive product style system
- React Router
- TanStack Query for server-state caching
- Axios API client
- Recharts for backend-provided analytics
- ESLint and Vitest with Testing Library

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

The app always uses the backend for training data; it does not include a demo-data fallback. The default local backend is `http://localhost:8080`. Configure `VITE_API_BASE_URL` to the backend origin for the environment you want to use; `/api/v1` is added automatically, and a value that already ends in `/api/v1` is also accepted. Sign up at `/auth` and then log in. Login expects `{ user: { id, name, email }, accessToken }`; the access token and profile are kept in session storage and the token is sent on API requests. A 401 clears the session and redirects to login. A 403 indicates that the authenticated user cannot access that resource. App routes require a local signed-in session, but token validity and access control must be enforced by the backend on every API request. API requests are centralized under `src/api/`; React pages do not make fetch/Axios requests directly.

## Commands

```sh
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

## Environment and deployment

`VITE_API_BASE_URL` is a public frontend setting, not a place for credentials or secrets.

- `.env.example` is the safe local template.
- `.env.local` is ignored by Git.
- `.env.production.example` documents the production URL format. Set `VITE_API_BASE_URL` to the production backend origin in your deployment environment (for example, Vercel project settings); the value is embedded at build time. If unset, the app uses `http://localhost:8080`.

The intended public repository is [`sajwanmohit/level-up`](https://github.com/sajwanmohit/level-up). Create the GitHub repository with that name, then connect and push this local project.

## Application structure

```text
src/
  api/          typed API services and backend client
  components/   shared shell, charts, and UI primitives
  features/
    analytics/
    dashboard/
    exercises/
    prs/
    auth/
    workouts/
```

Routes include `/auth`, `/dashboard`, `/workouts`, `/workouts/new`, `/workouts/:workoutId`, `/schedule`, `/programmes`, `/profile` (also `/settings`), `/exercises`, `/exercises/:exerciseId`, `/prs`, `/analytics`, `/nutrition`, and `/body-weight`.

## Backend integration

The API client uses the existing `/users/me`, `/profile`, `/programmes`, `/schedules`, `/nutrition`, `/body-weight`, `/exercises`, `/workouts`, `/exercise-sessions`, `/sets`, `/prs`, and `/analytics` endpoints. The workout composer supports multiple exercises and sets, and existing drafts remain editable. Completed workout history, profile fields not edited in the UI, and backend analytics are retained rather than reconstructed in the browser. Nutrition is one daily aggregate; there are no meal entities or meal-level food logs.

Login obtains the authenticated user from `GET /users/me`; user IDs are only added to endpoints whose contract requires them. The backend supplies date-bucket workout analytics, nutrition averages and missing-day gaps, dashboard trends, exercise progression, and PR values. The UI renders those responses directly.
