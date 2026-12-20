# TokenWise Security Policy

Spend Less. Build More.

## Security Architecture

TokenWise uses layered application security to protect
anonymous sessions, optimization reports, AI intake
requests and transactional email workflows.

## Security Controls

- Helmet HTTP security headers
- Restricted CORS origins
- Anonymous HTTP-only session cookies
- Production secure cookies
- Server-side Zod validation
- Request body size restrictions
- Shared Redis rate limiting
- PostgreSQL AI budget reservations
- Session-based report ownership
- Sanitized public report snapshots
- Email recipient rate limiting
- Atomic email delivery claims
- Double opt-in pricing subscriptions
- Hashed subscription tokens
- Environment-based secret management

## AI Spending Protection

The configured AI intake ceiling is $5 per UTC day.

The default internal ledger ceiling is $4.50.
Each request reserves $0.70 before contacting Gemini.

Invalid usage metadata, timeouts and ambiguous failures
retain the reservation.

AI intake is disabled when pricing verification is stale
or the shared budget ledger is unavailable.

Manual workload configuration remains available.

The ledger covers TokenWise intake requests, not all
usage associated with the Google billing account.

## Email Protection

Email delivery is currently restricted to an explicitly
configured development test recipient.

Recipient quota: 3 requests per hour.
Global quota: 30 requests per 24-hour fixed window.

Public email delivery requires additional verification
and production abuse controls.

## Production Requirements

- HTTPS frontend and backend
- Secure session secret
- Shared Redis rate-limit storage
- PostgreSQL database
- Verified AI pricing and model availability
- Correct reverse proxy configuration
- Passing security and integration tests

## Vulnerability Reporting

Report vulnerabilities privately to the repository
maintainer using GitHub private vulnerability reporting
when available.

Do not publish credentials or private user information
in public issues.

## Validation Status

Security controls require local testing and production
deployment verification before release.