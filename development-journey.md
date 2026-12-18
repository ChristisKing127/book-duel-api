# Development journey: Book Duel API

Student: Christian Mark C. Sta Ana · Section: 3-1 · Group: group 1

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 5–8 2026 · Time spent: 5 hrs
- Goal: Install the Weeks 12-18 kit and implement JWT-based authentication (register, login, me).
- What I built: Repaired user model and repository, replaced X-Demo-User middleware with JWT verification, added auth service/controller/validator/routes, bcrypt password hashing, demo seeder with real hash, constraint mapping for 409 conflicts.
- Evidence: PR feature/auth → main · commits `d050674` `793243e` `2ab84af`
- Problem I hit: `src/models/user.js` was empty/incomplete, causing `Cannot find module './user'` on server start.
- How I solved it: Rewrote `user.js` as a Sequelize model factory matching the migration, registered all models in `models/index.js` with associations, and verified `npm run db:reset` succeeds.
- Decision I made and why: Used uppercase roles (PLAYER/HOST/ADMIN) to match the OpenAPI contract instead of the migration's lowercase values; cost: had to keep migration and model consistent.
- Changes to my design set: None.
- What I would explain to a classmate: Always verify the model file actually exists and matches the migration before starting the server; a missing model file crashes the whole API.

## M2 · The question bank
- Dates worked: Dec 11–12 2026 · Time spent: 6 hrs
- Goal: Build question-bank CRUD with pagination, sorting, and picture uploads.
- What I built: Models (question-set, question, choice), repositories, services, controllers, validators, routes for /question-sets, /questions, /choices/{id}/choices, cover image upload via multer (PNG/JPEG, ≤1 MB, server-renamed), static /uploads serving.
- Evidence: PR feature/question-bank → main · commits `ca01e39` `a4396e3`
- Problem I hit: `questionRepository.findAllBySet` was defined but not exported, causing 500 on session start.
- How I solved it: Added `findAllBySet` to `module.exports` in `question.repository.js`.
- Decision I made and why: Nested question creation under `/question-sets/{setId}/questions` to enforce host ownership at the URL level.
- Changes to my design set: Added `cover_url` column to `question_sets` via new migration.
- What I would explain to a classmate: Constraint names matter — the error handler maps PostgreSQL constraint names to client-friendly 409 responses via `constraint-map.js`.

## M3 · Gameplay
- Dates worked: Dec 12 2026 · Time spent: 5 hrs
- Goal: Implement full gameplay flow: host creates session, players join by code, answer rounds, host advances/ends game.
- What I built: Session service (create, join by code, start, answer, next-round, end), server-side scoring (100 pts correct, -1 HP wrong), round lifecycle (open/closed), rejoin prevention (UNIQUE session_id+user_id), Postman collection with 46 requests.
- Evidence: PR feature/question-bank → main · commits `ca01e39` `a4396e3`
- Problem I hit: `ck_round_closed` check constraint failed because closed rounds were inserted without `closed_at`.
- How I solved it: Set `closed_at` when creating closed rounds in `startSession`.
- Decision I made and why: Answers are scored by the server (client only sends choice_id) so players cannot fabricate scores.
- Changes to my design set: None.
- What I would explain to a classmate: The server is authoritative for scoring — never trust the client to report scores or correctness.

## M4 · Automated tests and server preparation
- Dates worked: Dec 13 2026 · Time spent: 4 hrs
- Goal: Add Jest tests (≥15, ≥60% coverage), CORS, helmet, Render-ready start script.
- What I built: Unit tests for auth service (jest.mock), HTTP tests for auth (supertest), CORS + helmet middleware, test database config (`<DB_NAME>_test`), `start:render` script, `docs:dictionary` and `docs:api` scripts.
- Evidence: PR feature/tests → main · commit `41e8088`
- Problem I hit: Root-level `example.hub.api.test.js` was a model file misnamed as a test, breaking Jest.
- How I solved it: Deleted the stray file; kept the real test in `tests/api/`.
- Decision I made and why: CORS uses `env.corsOrigins` (split on commas) rather than wildcard, because logins are involved.
- Changes to my design set: None.
- What I would explain to a classmate: `npm run test:coverage` shows which src files need more tests; aim for ≥60% line coverage.

## M5 · API documentation and deployment
- Dates worked: Dec 13 2026 · Time spent: 5 hrs
- Goal: Document all endpoints in OpenAPI/Swagger, prepare Render deployment.
- What I built: Mounted `docs.routes` before `currentUser`, replaced all CHANGE_ME in openapi.yaml, documented 25 operations across Hub, Accounts, Question Bank, Gameplay, and Users tags, renamed docs test file, created render.yaml, added docs scripts to package.json.
- Evidence: PR feature/api-docs → main · commit `7126169`
- Problem I hit: `render.yaml` was missing from the repository (not included in the kit merge).
- How I solved it: Created `render.yaml` with service and database definitions, using `npm run start:render` as the start command.
- Decision I made and why: Documented all 25 operations (well above the 15 minimum) so Swagger UI covers every endpoint.
- Changes to my design set: None.
- What I would explain to a classmate: The version in `openapi.yaml` must match `package.json` (both 1.0.0) or the docs version test fails.

## M6 · The SE1 portfolio and the release
- Dates worked: Dec 13 2026 · Time spent: 3 hrs
- Goal: Create portfolio documents, data dictionary, API reference, and six diagrams.
- What I built: technical-spec.md, user-guide.md, se2-handoff.md, data-dictionary.md (generated + described by hand), api-reference.md (generated from openapi.yaml), six SVG diagrams (use-case, class, sequence, activity, erd, architecture).
- Evidence: Working tree on feature/api-docs (not yet merged)
- Problem I hit: None significant.
- How I solved it: N/A
- Decision I made and why: Used SVG for diagrams so they are version-controllable and render clearly at any size.
- Changes to my design set: None.
- What I would explain to a classmate: The data dictionary script preserves hand-written descriptions across regenerations.

## M7 · The Test Report
- Dates worked: Dec 18 2026 · Time spent: 2 hrs
- Goal: Complete the Test Report from real numbers and verify all check lines pass.
- What I built: docs/test-report.md with all 11 sections filled: build info, test plan, manual Postman tests (25 cases), collection/newman results (46 requests, 70 assertions, 0 failed), Jest unit + supertest results (22 tests, 65.99% coverage), Swagger UI verification, security checks (SEC-01 to SEC-06), GitHub Actions + Render smoke test, defect log (5 defects), and conclusion.
- Evidence: docs/test-report.md · commit `docs: add test report`
- Problem I hit: Line N failed on `npm run check` because the live API URL was not in README.md.
- How I solved it: Added `Live API: https://book-duel-api-christian.onrender.com/api/v1` to README.md and pushed.
- Decision I made and why: Used SVG diagrams and hand-filled data dictionary descriptions so the portfolio documents are complete with no placeholders.
- Changes to my design set: none.
- What I would explain to a classmate: The Test Report is the proof that every check line was verified with real numbers — Jest counts, Postman results, coverage percentages, and the automatic check scorecard all match.
