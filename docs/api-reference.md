# API reference: Book Duel API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |
| GET | `/users` | List all accounts (admin only) | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change an account role (admin only) | login | 200, 400, 401, 403, 404 |

## Question Bank

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets with pagination and sorting | nothing | 200 |
| POST | `/question-sets` | Create a new question set (host only) | login | 201, 400, 401 |
| GET | `/question-sets/{id}` | Get a single question set by ID | nothing | 200, 404 |
| PATCH | `/question-sets/{id}` | Update a question set (host only) | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}` | Delete a question set (host only) | login | 204, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question to a question set (host only) | login | 201, 400, 401, 403, 404 |
| GET | `/questions/{id}` | Get a single question by ID | nothing | 200, 404 |
| PATCH | `/questions/{id}` | Update a question (host only) | login | 200, 400, 401, 403, 404 |
| DELETE | `/questions/{id}` | Delete a question (host only) | login | 204, 401, 403, 404 |
| POST | `/choices/{questionId}/choices` | Add answer choices to a question (host only) | login | 201, 400, 401, 403, 404 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a new game session (host only) | login | 201, 400, 401, 404 |
| POST | `/sessions/join` | Join a game session by join code (player only) | login | 201, 400, 401, 404 |
| POST | `/sessions/{id}/start` | Start a game session (host only) | login | 200, 400, 401, 403, 404 |
| GET | `/sessions/{id}/rounds/current` | Get the current open round of a session | login | 200, 401, 404 |
| POST | `/sessions/{id}/rounds/{roundId}/answers` | Submit an answer for a round (player only) | login | 200, 400, 401, 404 |
| POST | `/sessions/{id}/next-round` | Advance to the next round (host only) | login | 200, 400, 401, 403, 404 |
| PATCH | `/sessions/{id}/end` | End a game session (host only) | login | 200, 400, 401, 403, 404 |

