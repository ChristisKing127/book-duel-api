# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-13, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | PK | Unique identifier for each answer record. |
| `round_id` | integer | no |  | FK REFERENCES rounds(round_id) ON DELETE CASCADE; UNIQUE (uq_one_answer) | The round this answer belongs to. |
| `session_player_id` | integer | no |  | FK REFERENCES session_players(session_player_id) ON DELETE CASCADE; UNIQUE (uq_one_answer) | The player who gave this answer. |
| `choice_id` | integer | yes |  | FK REFERENCES choices(choice_id) ON DELETE RESTRICT; CHECK (ck_answer_pair); CHECK (ck_correct_choice) | The choice the player picked, null if not answered. |
| `is_correct` | boolean | yes | `false` | CHECK (ck_correct_choice); CHECK (ck_correct_safe); CHECK (ck_score_correct) | Whether the picked choice was correct. |
| `damage_taken` | smallint | yes | `0` | CHECK (ck_damage); CHECK (ck_correct_safe) | HP damage taken (0 for correct, 1-2 for wrong). |
| `score_earned` | integer | yes | `0` | CHECK (ck_score_earned); CHECK (ck_score_correct) | Points earned for this answer. |
| `answered_at` | timestamp with time zone | yes |  | CHECK (ck_answer_pair) | When the answer was submitted, null if unanswered. |

### `choices`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | PK | Unique identifier for each answer choice. |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id) ON DELETE CASCADE; UNIQUE (uq_choice_position) | The question this choice belongs to. |
| `text` | character varying(120) | no |  | CHECK (ck_choice_text) | The answer choice text. |
| `position` | smallint | no |  | CHECK (ck_choice_pos); UNIQUE (uq_choice_position) | Display position of the choice (0-3). |
| `is_correct` | boolean | no | `false` |  | Whether this choice is the correct answer. |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_set_id` | integer | no | auto number | PK | Unique identifier for each question set. |
| `host_id` | integer | no |  | FK REFERENCES users(user_id) ON DELETE CASCADE | The host account that owns this set. |
| `title` | character varying(80) | no |  | CHECK (ck_set_title) | The display title of the question set. |
| `description` | character varying(255) | yes |  |  | Optional description of the set. |
| `subject` | character varying(60) | yes |  |  | Academic subject (e.g., English, Science). |
| `grade_level` | character varying(30) | yes |  |  | Target grade level. |
| `created_at` | timestamp with time zone | yes | `now()` |  | When the set was created. |
| `cover_url` | character varying(300) | yes |  |  | URL to the uploaded cover image. |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | PK | Unique identifier for each question. |
| `question_set_id` | integer | no |  | FK REFERENCES question_sets(question_set_id) ON DELETE CASCADE; UNIQUE (uq_question_position) | The question set this question belongs to. |
| `text` | text | no |  | CHECK (ck_question_text) | The question text. |
| `type` | character varying(15) | no |  | CHECK (ck_question_type) | Question type: multiple_choice or true_false. |
| `time_limit_sec` | smallint | no | `20` | CHECK (ck_question_time) | Time limit in seconds (5-60). |
| `position` | smallint | no |  | CHECK (ck_question_pos); UNIQUE (uq_question_position) | Position within the question set (1-50). |

### `rounds`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `round_id` | integer | no | auto number | PK | Unique identifier for each round. |
| `session_id` | integer | no |  | FK REFERENCES sessions(session_id) ON DELETE CASCADE; UNIQUE (uq_round_no); UNIQUE (uq_round_question) | The session this round belongs to. |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id) ON DELETE RESTRICT; UNIQUE (uq_round_question) | The question asked in this round. |
| `round_no` | smallint | no |  | UNIQUE (uq_round_no); CHECK (ck_round_no) | Sequential round number within the session. |
| `status` | character varying(6) | no | `'open'` | CHECK (ck_round_status); CHECK (ck_round_closed); CHECK (ck_round_voided) | Round status: open or closed. |
| `is_voided` | boolean | yes | `false` | CHECK (ck_round_voided) | Whether the round was voided. |
| `started_at` | timestamp with time zone | yes | `now()` | CHECK (ck_round_deadline) | When the round started. |
| `deadline_at` | timestamp with time zone | no |  | CHECK (ck_round_deadline) | When the round answers are due. |
| `closed_at` | timestamp with time zone | yes |  | CHECK (ck_round_closed) | When the round was closed. |

### `session_players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_player_id` | integer | no | auto number | PK | Unique identifier for each player seat. |
| `session_id` | integer | no |  | FK REFERENCES sessions(session_id) ON DELETE CASCADE; UNIQUE (uq_one_seat); UNIQUE (uq_player_nickname) | The session this player joined. |
| `user_id` | integer | no |  | FK REFERENCES users(user_id) ON DELETE RESTRICT; UNIQUE (uq_one_seat) | The user account behind this seat. |
| `nickname` | character varying(20) | no |  | UNIQUE (uq_player_nickname); CHECK (ck_player_nickname) | Display nickname in the game. |
| `hp` | smallint | no | `5` | CHECK (ck_player_hp); CHECK (ck_eliminated_hp) | Remaining health points (0-5). |
| `score` | integer | no | `0` | CHECK (ck_player_score) | Total score earned. |
| `is_eliminated` | boolean | yes | `false` | CHECK (ck_eliminated_hp); CHECK (ck_winner_alive) | Whether the player is eliminated (hp = 0). |
| `is_winner` | boolean | yes | `false` | CHECK (ck_winner_alive) | Whether this player won the game. |
| `joined_at` | timestamp with time zone | yes | `now()` |  | When the player joined the session. |

### `sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | PK | Unique identifier for each game session. |
| `host_id` | integer | no |  | FK REFERENCES users(user_id) ON DELETE RESTRICT | The host account that created the session. |
| `question_set_id` | integer | no |  | FK REFERENCES question_sets(question_set_id) ON DELETE RESTRICT | The question set used in this session. |
| `join_code` | character varying(6) | no |  | UNIQUE (uq_session_join_code); CHECK (ck_join_code) | Six-digit code players use to join. |
| `status` | character varying(10) | no | `'waiting'` | CHECK (ck_session_status); CHECK (ck_ended_reason); CHECK (ck_ended_at) | Session status: waiting, playing, or ended. |
| `end_reason` | character varying(25) | yes |  | CHECK (ck_end_reason); CHECK (ck_ended_reason) | Why the session ended (host_ended, etc.). |
| `created_at` | timestamp with time zone | yes | `now()` |  | When the session was created. |
| `started_at` | timestamp with time zone | yes |  |  | When the host started the game. |
| `ended_at` | timestamp with time zone | yes |  | CHECK (ck_ended_at) | When the host ended the game. |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Unique identifier for each account. |
| `school_id` | character varying(20) | no |  | UNIQUE (uq_user_school_id) | Unique school ID (e.g., 2099-0001). |
| `full_name` | character varying(100) | no |  | CHECK (ck_user_full_name) | The person's full name. |
| `username` | character varying(40) | no |  | UNIQUE (uq_user_username); CHECK (ck_user_username) | Unique username. |
| `email` | character varying(100) | no |  | UNIQUE (uq_user_email) | Email address. |
| `password_hash` | character varying(60) | yes |  |  | bcrypt hash of the password. |
| `role` | character varying(10) | no |  | CHECK (ck_user_role) | Account role: PLAYER, HOST, or ADMIN. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the account was created. |
