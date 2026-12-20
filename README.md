# TokenWise

TokenWise estimates LLM workload costs and compares optimization strategies across providers. It includes a React/Vite frontend and an Express/Prisma API backed by PostgreSQL.

## Run locally

- API: `cd server`, configure `server/.env`, run `npm install`, `npm run db:generate`, then `npm run dev`.
- Client: `cd client`, run `npm install` and `npm run dev`.
- Production API build: `npm run build`; start with `npm start`.
- Tests: see [TESTS.md](TESTS.md).

## Deployment

The API is deployed on Render and the frontend on Vercel. Set `VITE_API_URL` to the API base `/api`, allow the frontend origin with `CLIENT_URL`, and configure production secrets in the hosting provider. Apply Prisma migrations with `npm run db:deploy`.

## Documentation

See [ARCHITECTURE.md](ARCHITECTURE.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), and [SECURITY.md](SECURITY.md).
