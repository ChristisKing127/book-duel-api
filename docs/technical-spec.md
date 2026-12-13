# Technical Specification — Book Duel API

## Purpose and scope

Book Duel is a library tournament/trivia game API built for the CS 313 Software Engineering 1 course. The API provides Hub Contract endpoints for the Library Game Hub, account registration and login with JWT authentication, question-bank CRUD with picture uploads, and full gameplay (host starts a session, players join by code, answer rounds, host closes the game, results are reported).

The API is a RESTful JSON service built with Node.js, Express 5, and PostgreSQL via Sequelize. It is designed to be deployed on Render and consumed by a frontend client and the Library Game Hub.

## Architecture

The API follows a layered architecture:

| Layer | Responsibility | Example files |
|---|---|---|
| Routes | URL-to-controller mapping, middleware | `src/routes/*.js` |
| Controllers | HTTP request/response translation | `src/controllers/*.js` |
| Services | Business rules and orchestration | `src/services/*.js` |
| Repositories | Database queries | `src/repositories/*.js` |
| Models | Sequelize table definitions | `src/models/*.js` |
| Middlewares | Cross-cutting concerns (auth, validation, errors, CORS) | `src/middlewares/*.js` |
| Config | Environment, database, game info | `src/config/*.js` |
| Errors | Shared error classes and helpers | `src/errors/*.js` |

## Data and constraints

The database has 8 tables: users, question_sets, questions, choices, sessions, session_players, rounds, answers.

Key constraints:
- `users.school_id` is UNIQUE — one account per school ID.
- `session_players` has UNIQUE(session_id, user_id) — one seat per account per game.
- `session_players` has UNIQUE(session_id, nickname) — no duplicate nicknames in a session.
- `sessions.join_code` is UNIQUE and must match `^[1-9][0-9]{5}$`.
- `questions` has UNIQUE(question_set_id, position).
- `choices` has UNIQUE(question_id, position) and a partial UNIQUE index for one correct choice per question.
- `answers` has UNIQUE(round_id, session_player_id) — one answer per player per round.

See `docs/data-dictionary.md` for full column-level descriptions.

## Security decisions

- Passwords are stored as bcrypt hashes (10 rounds); the hash is hidden from default model serialization.
- Login uses `findForLogin` scope to load the hash only for authentication.
- JWTs are HS256 signed with a 64-character hex secret, 1-hour expiry.
- Tokens carry `user_id` and `role`; `currentUser` middleware loads `req.user` from the Bearer token.
- `X-Demo-User` header is rejected in production (returns 401).
- Role-based authorization via `requireUser(role)` middleware: ADMIN for user management, HOST for question-set/session mutation.
- CORS is restricted to origins listed in `CORS_ORIGINS`; no wildcard.
- Helmet sets secure HTTP headers.
- Hub Contract `/results` requires `X-Hub-Key` header.

## Quality numbers

- Jest tests: 22 passing (unit + HTTP), 65.99% line coverage of `src`.
- Postman collection: 46 requests, 70 tests, 0 failed on a fresh database.
- Automatic check: lines A–M pass.

## Deployment

The API is deployed on Render using a blueprint (`render.yaml`). The build uses `npm ci`, starts with `npm run start:render` (migrate + create-admin + server), and health-checks `/api/v1/health`. Environment variables (`HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, `ADMIN_PASSWORD`) are set in the Render dashboard and never written to files.

The free plan cold-starts after inactivity; the first request after a pause is slow.

## Decisions with reasons and rejected alternatives

| Decision | Reason | Cost |
|---|---|---|
| Express 5 | Latest stable, matches kit | Some middleware APIs changed from v4 |
| Sequelize ORM | Kit standard, migrations + seeders | More boilerplate than raw SQL |
| bcryptjs + JWT | Industry-standard auth | Token revocation not supported (short expiry mitigates) |
| multer disk storage | Simple file uploads | Files persist on server filesystem; no cloud storage |
| 6-digit join codes | Easy to type, 900k codes available | Collision loop on creation |
| 100 points per correct answer | Simple scoring | No time-based or difficulty-based scoring |

Rejected alternatives:
- Password reset flow: not in scope for Milestone 1; accounts can be recreated.
- Refresh tokens: access tokens expire in 1h; clients re-login.
- Cloud image storage (S3): disk storage is sufficient for a class project; no AWS account needed.

## Design set changes

- ERD updated: added `cover_url` to `question_sets` for picture uploads.
- Endpoint table: added gameplay routes (`/sessions/{id}/start`, `/rounds/current`, `/rounds/{roundId}/answers`, `/next-round`, `/end`) and question-bank routes (`/question-sets`, `/questions/{id}`, `/choices/{questionId}/choices`).
- Roles changed from lowercase (`host`/`player`) to uppercase (`HOST`/`PLAYER`/`ADMIN`) to match OpenAPI contract.

## What I would explain to a classmate

The most important idea is the separation between the service layer (business rules, e.g., scoring answers, enforcing one seat per user per game) and the controller layer (HTTP translation). Services throw `AppError` instances that the central error handler turns into a consistent JSON error shape, so every failing request answers `{ "error": { "code", "message" } }`.
