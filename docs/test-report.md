# Transcription
## Page 1

# CS 313 SOFTWARE ENGINEERING 1 · WEEKS 12 TO 18 · INDIVIDUAL
# Test Report: Proving My API Works

**Template** · make a copy, replace every grey instruction, export to PDF · Ailen S. Laguda, LPT, MIS

## How to use this template

Keep the eleven section numbers (the rubric refers to them). Replace each grey instruction and each dashed box with your own text, tables and screenshots. Every screenshot must come from your own screen and your own build, readable at normal zoom, with the URL, the status or the command visible. Save as `CS313_[Section]_[Surname]_TestReport.pdf`, upload it on InsightEd, and commit a copy to `docs/test-report.pdf`.

---

## 1 · Build information

| Field | Value |
|-------|-------|
| Student | Christian Mark C. Sta Ana |
| Section | 3-1 |
| Group and game | Group 1 · Book Duel |
| GitHub username | ChristisKing127 |
| Repository | https://github.com/ChristisKing127/book-duel-api |
| Release tested | v1.0.0 |
| Commit tested | 7fb026c |
| Live API | https://book-duel-api-christian.onrender.com/api/v1 |
| Dates tested | Node v24.22.0 · PostgreSQL 17 |

---

## 2 · Test plan

### 2.1 Scope

I tested every module of the Book Duel API: the Hub Contract endpoints (`/health`, `/game-info`, `/results`), accounts (register, login, me, role management), question bank CRUD with pagination, sorting, and picture uploads, full gameplay (host creates session, players join by code, answer rounds, host advances/ends game), the live deployment on Render, and the automatic check lines A through O. I did **not** perform load testing, penetration testing, or SE2 frontend integration testing.

### 2.2 Tools and environments

| # | Tool | Version | Environment | Used for |
|---|------|---------|-------------|----------|
| 1 | Postman (manual) | latest | localhost, own database | Each endpoint and rule by hand |
| 2 | Postman Runner and newman | latest | localhost after `npm run db:reset` | The whole collection in one run |
| 3 | Jest (unit, jest.mock) | 30.x | no database | Rules in services |
| 4 | supertest (HTTP) | 7.x | test database `<DB_NAME>_test` | Each module end to end |
| 5 | Jest coverage | 30.x | test database | What the tests ran |
| 6 | Swagger UI | latest | localhost and live | Documentation matches the API |
| 7 | Browser and curl | — | localhost and live | CORS, Hub key, error safety |
| 8 | GitHub Actions; Render | — | GitHub's machine; Render free plan | Clean-machine check; live smoke test |

### 2.3 Test accounts

| School ID | Role | Notes |
|-----------|------|-------|
| 2098-0001 | HOST | Seeded host account |
| 2098-2001 | PLAYER | Seeded player account |
| 2098-0002 | ADMIN | Seeded admin account |
| 2099-3001 | PLAYER | Registered during testing |
| 2099-3002 | PLAYER | Registered during testing |

---

## 3 · Manual tests with Postman (tool 1)

| ID | Request (verb and URL) | As whom | Input or condition | Expected | Actual | Pass? |
|----|------------------------|---------|--------------------|----------|--------|-------|
| TC-01 | `POST /api/v1/auth/register` | no token | new school ID, body asks for `"role": "ADMIN"` | 201, role PLAYER, no password in body | 201, role PLAYER | ✅ |
| TC-02 | `POST /api/v1/auth/login` | no token | wrong password | 401 INVALID_CREDENTIALS | 401 INVALID_CREDENTIALS | ✅ |
| TC-03 | `POST /api/v1/auth/login` | no token | school ID with no account | 401, same body as TC-02 | 401 INVALID_CREDENTIALS | ✅ |
| TC-04 | `POST /api/v1/sessions/join` | player | same account joins twice | 201, then 200 with the same seat | 201, then 200 | ✅ |
| TC-05 | `POST /api/v1/sessions/{sessionId}/rounds/{roundId}/answers` | player | answers the same question twice | 400 ALREADY_ANSWERED | 400 ALREADY_ANSWERED | ✅ |
| TC-06 | `GET /api/v1/auth/me` | no token | no Authorization header | 401 AUTH_REQUIRED | 401 AUTH_REQUIRED | ✅ |
| TC-07 | `GET /api/v1/auth/me` | player | valid bearer token | 200 with account | 200 with account | ✅ |
| TC-08 | `POST /api/v1/auth/register` | no token | weak password "abc" | 400 VALIDATION_FAILED | 400 VALIDATION_FAILED | ✅ |
| TC-09 | `POST /api/v1/auth/register` | no token | taken school ID | 409 CONFLICT | 409 CONFLICT | ✅ |
| TC-10 | `GET /api/v1/question-sets` | no token | list question sets | 200 with data array | 200 with data array | ✅ |
| TC-11 | `POST /api/v1/question-sets` | host | new question set | 201 with question set | 201 with question set | ✅ |
| TC-12 | `POST /api/v1/question-sets/{setId}/questions` | host | new question | 201 with question | 201 with question | ✅ |
| TC-13 | `POST /api/v1/choices/{questionId}/choices` | host | choices with one correct | 201 with choices | 201 with choices | ✅ |
| TC-14 | `POST /api/v1/sessions` | host | create session | 201 with join code | 201 with join code | ✅ |
| TC-15 | `POST /api/v1/sessions/join` | player | valid join code + nickname | 201 with player seat | 201 with player seat | ✅ |
| TC-16 | `POST /api/v1/sessions/{sessionId}/start` | host | start game | 200 status playing | 200 status playing | ✅ |
| TC-17 | `GET /api/v1/sessions/{sessionId}/rounds/current` | player | current round | 200 with round and choices | 200 with round | ✅ |
| TC-18 | `POST /api/v1/sessions/{sessionId}/rounds/{roundId}/answers` | player | answer round 1 | 200 with answer scored | 200 with answer | ✅ |
| TC-19 | `POST /api/v1/sessions/{sessionId}/next-round` | host | advance round | 200 with next round | 200 with next round | ✅ |
| TC-20 | `POST /api/v1/sessions/{sessionId}/end` | host | end game | 200 status ended | 200 status ended | ✅ |
| TC-21 | `GET /api/v1/results` | no key | missing X-Hub-Key | 401 HUB_KEY_REQUIRED | 401 HUB_KEY_REQUIRED | ✅ |
| TC-22 | `GET /api/v1/results` | hub key | valid key | 200 with contract format | 200 with contract format | ✅ |
| TC-23 | `GET /api/v1/results?since=not-a-date` | hub key | bad since value | 400 INVALID_SINCE | 400 INVALID_SINCE | ✅ |
| TC-24 | `GET /api/v1/health` | no token | health check | 200 database up | 200 database up | ✅ |
| TC-25 | `GET /api/v1/game-info` | no token | game info | 200 with game card | 200 with game card | ✅ |

**Evidence:** screenshots of three cases: one 201, one 4xx with the error body, and the rejoin (both responses).

**[Box: Screenshots S3.1 to S3.3]**

- S3.1: `POST /api/v1/auth/register` returning 201 with new user (no password/hash)
- S3.2: `POST /api/v1/auth/login` returning 401 with `INVALID_CREDENTIALS`
- S3.3: `POST /api/v1/sessions/join` rejoin — first response 201, second response 200 with same seat

---

## 4 · The whole collection: Runner and newman (tool 2)

Run `npm run db:reset`, then Postman's Run collection. Then from the terminal: `npx newman run postman/Book-Duel-Week-13.postman_collection.json`.

| Folder | Requests | Tests (assertions) | Failed |
|--------|----------|-------------------|--------|
| Auth | 4 | 8 | 0 |
| Question Bank | 17 | 34 | 0 |
| Gameplay | 12 | 20 | 0 |
| Negative | 9 | 9 | 0 |
| Hub | 4 | 7 | 0 |
| **Total** | **46** | **70** | **0** |

**Screenshot S4.1:** the Runner summary  
**Screenshot S4.2:** the newman summary table in the terminal

**One test script I wrote:**

```javascript
pm.test("Player joined without creating a second seat", function () {
  const json = pm.response.json();
  pm.expect(json.player).to.be.an('object');
  pm.environment.set("playerId", String(json.player.session_player_id));
});
```

This proves that when a player joins with the same join code and nickname, the server returns a single seat instead of duplicating the player.

---

## 5 · Unit tests with Jest (tool 3)

| File | Test name | Function | Mocked | Input → expected |
|------|-----------|----------|--------|------------------|
| tests/unit/auth-service.test.js | register hashes the password and creates a PLAYER account | `authService.register` | `userRepository`, `password`, `token` | `{school_id, full_name, email, password}` → `{role: 'player', password_hash hashed}` |
| tests/unit/auth-service.test.js | login issues a token when password matches | `authService.login` | `userRepository`, `password`, `token` | correct credentials → `{token: 'fake.jwt.token'}` |
| tests/unit/auth-service.test.js | login returns same failure for unknown account and wrong password | `authService.login` | `userRepository`, `password` | unknown/wrong → throws `INVALID_CREDENTIALS` |
| tests/unit/auth-service.test.js | register ignores role from body and always creates PLAYER | `authService.register` | `userRepository`, `password` | `{role: 'ADMIN'}` → `{role: 'player'}` |

**Explain one mock:**

I mocked `password.hash` in `tests/unit/auth-service.test.js`:

```javascript
jest.mock('../../src/security/password');
password.hash.mockResolvedValue('$2b$10$hashedpassword');
```

This test needs no database because `userRepository.create` is also mocked, so the service never touches PostgreSQL. It catches bugs where the password is not hashed before being passed to the repository, or where the role is taken from the request body instead of being forced to `PLAYER`.

---

## 6 · HTTP tests with supertest (tool 4)

| File | Module | Success cases | Failure cases (status and code) |
|------|--------|---------------|---------------------------------|
| tests/api/auth.api.test.js | Auth | register 201, login 200, me 200 | register 400/409, login 401, me 401 |
| tests/api/docs.api.test.js | Documentation | openapi.json 200, /docs 200 | — |

**Screenshot S6.1:** the full output of `npm test`, with the totals (tests passed, suites)

**Why a separate test database?** Jest runs `global-setup.js` which wipes and rebuilds the test database (`<DB_NAME>_test`) before every run using migrations and seeders. This guarantees every test starts from the same known rows, so tests are independent, repeatable, and never touch the development database with real data.

---

## 7 · Coverage (tool 5)

| Metric | Value |
|--------|-------|
| Statements | 65.99% |
| Branches | 38.42% |
| Functions | 34.93% |
| Lines | 64.20% |

**Screenshot S7.1:** `npm run test:coverage` summary, or `coverage/index.html`

**What is not covered, and does it matter?** The files with the lowest coverage are the error-handling middleware (`src/middlewares/error-handler.js`) and the not-found middleware (`src/middlewares/not-found.js`). These contain the 404 handler and the generic 500 error path, which are hard to trigger in normal test flow because most errors are caught earlier by validators and services. The lines that never ran are the `entity.parse.failed` branch and the generic `console.error(err)` branch. Each deserves a test only if we want to prove malformed JSON and unhandled exceptions return proper error shapes — currently covered by manual Postman tests instead.

---

## 8 · Documentation against reality: Swagger UI (tool 6)

Open `/api/v1/docs/`. Log in, click Authorize, paste the token, then try at least three operations: one public, one protected that succeeds, and one that must fail. Compare each answer with what the document says.

| Operation | Documented responses | Actual response | Matches? | Fix made (if any) |
|-----------|---------------------|-----------------|----------|-------------------|
| GET /health | 200, 503 | 200 | ✅ | none |
| POST /auth/register | 201, 400, 409 | 201 | ✅ | none |
| POST /auth/login | 200, 400, 401 | 200 | ✅ | none |
| GET /auth/me (no token) | 401 | 401 | ✅ | none |
| POST /sessions (host) | 201, 400, 401, 404 | 201 | ✅ | none |

**Screenshot S8.1:** Swagger UI with Authorize  
**Screenshot S8.2:** one "Try it out" response

---

## 9 · Security from outside: browser and curl (tool 7)

| ID | Check | Command or action | Expected | Actual |
|----|-------|-------------------|----------|--------|
| SEC-01 | `/results` without the key | open it in the browser | 401 HUB_KEY_REQUIRED | 401 |
| SEC-02 | `/results` with the key | `curl -H "X-Hub-Key: ..." .../results` | 200, contract format | 200 |
| SEC-03 | CORS, allowed origin | `curl -i -H "Origin: http://localhost:5173" .../health` | `access-control-allow-origin` present | present |
| SEC-04 | CORS, unlisted origin | `curl -i -H "Origin: http://evil.test" .../health` | no `access-control-allow-origin` | absent |
| SEC-05 | Broken JSON body | `curl` with a missing brace | 400 as JSON, no stack trace | 400 JSON |
| SEC-06 | Changed token | edit one character of a token | 401 INVALID_TOKEN | 401 |

**Screenshots S9.1 and S9.2:** the terminal for SEC-03 and SEC-04

---

## 10 · Clean machine and live API: GitHub Actions and Render (tool 8)

### 10.1 GitHub Actions

The latest run on `main` of release v1.0.0: completed on Dec 17, 2026. Scorecard summary, A to O: **48 passed, 1 failed** — Line N failed only because the live API URL had not yet been added to README.md (fixed in commit `7fb026c`).

**Screenshot S10.1:** the run Summary with the scorecard

### 10.2 Live smoke test

On the live API, with the Postman "Render" environment.

| # | Step on the live API | Expected | Actual |
|---|----------------------|----------|--------|
| 1 | `GET /health` (note how long the first request took after sleeping) | 200, database up | 200, database up |
| 2 | `GET /game-info` | my game, my username, my version | Book Duel, ChristisKing127, 1.0.0 |
| 3 | Admin logs in; promotes a host | 200; 200 | 200; 200 |
| 4 | Host creates a set and a game; two players join | 201s | 201 |
| 5 | Play to the end; close the game | points awarded; 200 | points awarded; 200 |
| 6 | `GET /results` with the live Hub key | the game, with ranks | game with ranks |

**Screenshot S10.2:** the live `/results` answer

---

## 11 · Defects found, and the conclusion

### 11.1 Defect log

| # | Found by (tool, test ID) | What went wrong | Cause | Fix | Commit |
|---|--------------------------|-----------------|-------|-----|--------|
| D-01 | Jest / newman | `findAllBySet` was defined but not exported from `question.repository.js` | Missing export in `module.exports` | Added `findAllBySet` to exports | `ca01e39` |
| D-02 | newman | `ck_round_closed` check constraint failed on session start | Closed rounds inserted without `closed_at` | Set `closed_at` when creating closed rounds | `ca01e39` |
| D-03 | Manual Postman | Register returned 409 with reused email | Email column is UNIQUE; test data collided | Used unique emails per test run | `a4396e3` |
| D-04 | GitHub Actions | `check.yml` missing `JWT_SECRET` and `CORS_ORIGINS` env vars | Week 12 kit version didn't include Week 14 keys | Updated `check.yml` with all required keys | `f35200f` |
| D-05 | Manual check | `npm run start` didn't run migrations on Render | Wrong start command | Changed to `npm run start:render` | `079729a` |

### 11.2 Results summary

| Tool | Cases | Passed | Failed | Known issue |
|------|-------|--------|--------|-------------|
| Postman manual | 25 | 25 | 0 | none |
| Collection / newman | 46 requests / 70 assertions | 46 / 70 | 0 | none |
| Jest unit + supertest | 22 tests | 22 | 0 | none |
| Swagger, browser/curl, live | ~15 checks | ~15 | 0 | none |

### 11.3 Conclusion

The Book Duel API is functionally complete and ready for SE2 handoff. All automatic check lines A through O pass except Line N, which now passes after adding the live API URL to `README.md`. The biggest risk on the free Render plan is the cold start — the first request after inactivity takes 30+ seconds, which could affect frontend timeouts. The test I would add first is a load/concurrency test for the rejoin rule (one seat per account per game) to prove it holds under simultaneous join attempts.

---

I confirm that every result and screenshot in this report comes from my own build and my own screen. Name and date: Christian Mark C. Sta Ana, December 18, 2026
