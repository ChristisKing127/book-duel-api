# User Guide — Book Duel API

## For players

### Register an account
Send `POST /api/v1/auth/register` with `school_id` (format `0000-0000`), `full_name`, `email`, and `password` (at least 8 characters, one letter and one number). New accounts are always `PLAYER` role. The response does not include the password or hash.

### Log in
Send `POST /api/v1/auth/login` with your `school_id` and `password`. You receive a JWT token. Include it in later requests as `Authorization: Bearer <token>`.

### View your account
Send `GET /api/v1/auth/me` with `Authorization: Bearer <token>`. Returns your account details without the password.

### Join a game
Ask the host for the six-digit join code. Send `POST /api/v1/sessions/join` with `Authorization: Bearer <token>`, `join_code`, and `nickname` (2-20 characters). You can rejoin with the same code and nickname without creating a second seat.

### Answer questions
When a round is open, send `POST /api/v1/sessions/{sessionId}/rounds/{roundId}/answers` with your chosen `choice_id`. Each correct answer earns 100 points; wrong answers cost 1 HP. You can only answer once per round.

## For hosts

### Create a question set
Send `POST /api/v1/question-sets` with `Authorization: Bearer <token>`, `title`, and optional `description`, `subject`, `grade_level`.

### Add questions and choices
Send `POST /api/v1/question-sets/{setId}/questions` to add a question. Then send `POST /api/v1/choices/{questionId}/choices` with an array of choices (exactly one must be marked correct).

### Upload a cover picture
Send `POST /api/v1/question-sets/{id}/cover` with `Authorization: Bearer <token>` and a PNG or JPEG file (max 1 MB) in the `cover` form field.

### Start a game
Send `POST /api/v1/sessions` with `question_set_id`. You get back a six-digit join code — share it with players. Then send `POST /api/v1/sessions/{sessionId}/start` to begin.

### Manage rounds
Send `GET /api/v1/sessions/{sessionId}/rounds/current` to see the open round. Send `POST /api/v1/sessions/{sessionId}/next-round` to close the current round and open the next. When all questions are answered, send `PATCH /api/v1/sessions/{sessionId}/end` to finish the game.

## For admins

### List accounts
Send `GET /api/v1/users` with an admin bearer token.

### Promote a user
Send `PATCH /api/v1/users/{id}/role` with `Authorization: Bearer <token>` (admin only) and `role` (`PLAYER`, `HOST`, or `ADMIN`).

## The Hub

The Library Game Hub reads finished games via `GET /api/v1/results` with the `X-Hub-Key` header. Use `?since=` to filter games ended after a date.

## Common error codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_FAILED` | 400 | A field or body rule failed |
| `INVALID_FILE_TYPE` | 400 | Upload is not PNG or JPEG |
| `FILE_TOO_LARGE` | 413 | Upload exceeds 1 MB |
| `AUTH_REQUIRED` | 401 | No token provided |
| `INVALID_TOKEN` | 401 | Token is malformed or expired |
| `INVALID_CREDENTIALS` | 401 | Wrong school ID or password (same for both) |
| `FORBIDDEN` | 403 | Logged in but not allowed |
| `NOT_FOUND` | 404 | The requested item does not exist |
| `CONFLICT` | 409 | Duplicate school ID or email |
| `SESSION_ENDED` | 400 | The game has already ended |
| `NO_OPEN_ROUND` | 400 | No round is open to answer or advance |
| `ANSWER_EXISTS` | 400 | You already answered this round |
| `INVALID_SINCE` | 400 | The `?since=` value is not a valid date |
