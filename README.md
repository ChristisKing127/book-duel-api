# Book Duel API

Backend API for **Book Duel**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Christian Mark C. Sta Ana (ChristisKing127), BSCS [3-1]
- Group and game concept: [Group 1]

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| JWT_SECRET | (random secret) | Secret used to sign access tokens. Keep it private. |
| JWT_EXPIRES_IN | 1h | Access-token lifetime |
| CORS_ORIGINS | http://localhost:5173 | Comma-separated browser origins allowed by the API |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |
| POST | /auth/register | Create a player account; passwords are stored as bcrypt hashes | 201 |
| POST | /auth/login | Exchange a school ID and password for a bearer token | 200 |
| GET | /auth/me | Return the authenticated account; requires a bearer token | 200 |
| GET | /users | List accounts; administrator bearer token required | 200 |
| PATCH | /users/:id/role | Change an account role; administrator bearer token required | 200 |

### Local demo accounts

The database seeders create these local demo accounts. They all use the password
`Aklat-Demo-2026`; do not use these credentials in a deployed environment.

| Role | School ID |
|---|---|
| Administrator | `2098-0002` |
| Host | `2098-0001` |
| Player | `2098-2001` through `2098-2005` |

Newly registered accounts are always players. Send the JWT returned by login as
`Authorization: Bearer <token>` when calling authenticated endpoints.

## What "completed" means in my game

["When a player survives or has more health points by the time limits"]

## Tables

[#	Table	Rows
0	answers	8
1	choices	6
2	question_sets	1
3	questions	2
4	rounds	2
5	session_players	4
6	sessions	1
7	users	6]

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Live API

Deployed on Render via blueprint (`render.yaml`). The live URL is added here after deployment:
- Live API: (add `https://<service>.onrender.com/api/v1` after Render deployment)

The service uses `npm ci` to build, `npm run start:render` to start, and `/api/v1/health` as its health check. On the free plan, the first request after a pause is slow (cold start).
