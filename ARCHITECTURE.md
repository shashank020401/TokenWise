# Architecture

## Components

- `client/` contains the React 19, TypeScript, Vite and Tailwind application. React Router provides pages; Motion and Recharts provide animation and charts.
- `server/` contains the Express API, deterministic optimization engine, input schemas, provider catalog, Prisma repositories and integrations.
- PostgreSQL via Neon stores sessions, reports, subscriptions, email delivery records and AI intake budget reservations.
- Upstash Redis backs shared request limiting in production. Gemini powers optional AI workload intake. Resend sends email.

## Main flows

The client loads `/api/models`, validates workload input, and submits optimization requests. Preview is stateless. Analyze creates a private report tied to an anonymous session. Sharing creates a public projection with revocation support. AI intake reserves budget before requesting Gemini and returns a draft for review.

## Deployment

The API runs as a Node web service on Render. The static Vite client deploys to Vercel. Production CORS uses `CLIENT_URL`. `VITE_API_URL` must point to the API `/api` base. Migrations are applied with `prisma migrate deploy`.
