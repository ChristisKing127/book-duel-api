# SE2 Handoff — Book Duel API

## Base URLs

- Local development: `http://localhost:3001/api/v1`
- Live Render service: (deployed via Render blueprint — add the live URL here after deployment)

## CORS origin to add

The frontend origin must be listed in the `CORS_ORIGINS` environment variable. Locally: `http://localhost:5173`. On Render, set `CORS_ORIGINS` to your frontend's URL in the dashboard.

## Login and 401 handling

Clients log in with `POST /api/v1/auth/login` (school ID + password) and receive a JWT. Include the token as `Authorization: Bearer <token>` on authenticated requests. A missing, expired, or invalid token returns 401 with code `AUTH_REQUIRED` or `INVALID_TOKEN`. The `X-Demo-User` header is not accepted (returns 401).

## Cold start

The live Render service runs on the free plan. After a period of inactivity, the first request takes longer as Render spins up the service. Subsequent requests are fast. Plan for this in any frontend timeout or retry logic.

## Screen-to-endpoint table

| Screen | Endpoint | Method | Auth |
|---|---|---|---|
| Login | /api/v1/auth/login | POST | none |
| Register | /api/v1/auth/register | POST | none |
| My account | /api/v1/auth/me | GET | bearer token |
| Browse question sets | /api/v1/question-sets | GET | none |
| Create question set | /api/v1/question-sets | POST | bearer token (host) |
| Upload cover | /api/v1/question-sets/{id}/cover | POST | bearer token (host) |
| Create session | /api/v1/sessions | POST | bearer token (host) |
| Join session | /api/v1/sessions/join | POST | bearer token (player) |
| Start game | /api/v1/sessions/{id}/start | POST | bearer token (host) |
| Current round | /api/v1/sessions/{id}/rounds/current | GET | bearer token |
| Answer | /api/v1/sessions/{id}/rounds/{roundId}/answers | POST | bearer token (player) |
| Next round | /api/v1/sessions/{id}/next-round | POST | bearer token (host) |
| End game | /api/v1/sessions/{id}/end | PATCH | bearer token (host) |
| Results (Hub) | /api/v1/results | GET | X-Hub-Key |

## Known limits

- Join codes are 6 digits (900,000 possible); collisions trigger a retry loop.
- Scoring is fixed at 100 points per correct answer; no time-based or difficulty-based scoring.
- One seat per account per game (UNIQUE on session_id + user_id).
- Access tokens expire after 1 hour; clients must re-login.
- Uploaded images are stored on the server filesystem (`uploads/covers/`); no cloud backup.
- Render free plan cold-starts after inactivity.
