# LeetCode Tracker - Detailed Architecture (MVP -> V1)

## 1) Product Goal

Build a simple, editable, shared tracker for a 150-question NeetCode journey that enforces:

1. Daily retention (re-solve one random solved question).
2. Daily progress (explain two new questions).
3. Accountability (track missed explanations + sandwich penalty).

This should feel like an "Excel sheet with guardrails" and be deployable on Vercel.

---

## 2) Core Daily Loop (source of truth)

### Initial state

- Start with a solved pool of 5 questions.
- Remaining questions stay in unsolved pool.

### At the start of each day

1. Promote yesterday's explained questions into `SOLVED` pool.
2. Randomly select 1 question from current solved pool for retention attempt.
3. Select 2 new unsolved questions for explanation tasks.
4. Ensure each explanation task has a responsible person.

### During the day

- Mark explanation as `DONE` when prepared/explained.
- If someone does not explain on their turn, mark `MISSED` and generate penalty.

### Penalty rule

- On missed explanation, randomly assign another active person as recipient.
- Record: "Defaulter owes sandwich to Recipient".

---

## 3) Functional Requirements

## 3.1 Question management

- Add/edit/delete question title.
- Add/edit hyperlink.
- Assign responsible person per question.
- Inline editable table (spreadsheet-like).
- One-time seed includes all NeetCode 150 titles + links.
- Status tracking with clear pools:
  - `UNSOLVED`
  - `EXPLAINED_PENDING` (explained today, moves tomorrow)
  - `SOLVED`

## 3.2 People management

- Default seed starts with 3 members: `A`, `B`, `C`.
- Add person at any time (including mid-journey).
- New person appears immediately in assignment dropdowns.
- Deactivate person without losing history.
- Optional bulk reassignment for unstarted questions.

## 3.3 Daily planning + execution

- Automatic "Start New Day" via daily cron (with manual recovery button if needed).
- Automatically creates the day's plan (1 retention + 2 explanations).
- Main dashboard shows today's tasks and completion checkboxes.
- Review question is solved by everyone independently, with one tick per person.
- Prevent duplicate day plan for same date.

## 3.4 Accountability and penalties

- `MISSED` explanation triggers penalty creation.
- Penalty recipient is randomly selected from active people except defaulter.
- Penalty box visible on dashboard and in history.
- Track settlement (optional checkbox: "Sandwich given").

## 3.5 Views/tabs

- **Main page**: full sheet with completion ticks + today's plan + penalties.
- **Solved Pool tab**: only solved questions.
- **Unsolved Pool tab**: unsolved and explained-pending questions.
- **People tab**: participant management and fairness stats.

---

## 4) Proposed Tech Stack (Vercel friendly)

- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS.
- **UI**: shadcn/ui + data table component for spreadsheet-like editing.
- **Backend**: Next.js Route Handlers and/or Server Actions.
- **Database**: PostgreSQL (Vercel Postgres or Supabase Postgres).
- **ORM**: Prisma.
- **Validation**: Zod.
- **Hosting**: Vercel.

Rationale: minimal infra, quick deployment, easy future upgrades.

---

## 5) Data Model

## 5.1 `people`

- `id` (uuid, pk)
- `name` (text, unique, required)
- `is_active` (boolean, default true)
- `joined_at` (timestamp)
- `left_at` (timestamp, nullable)
- `created_at`, `updated_at`

## 5.2 `questions`

- `id` (uuid, pk)
- `title` (text, required)
- `url` (text, required, unique)
- `source_order` (int, nullable) // optional order in NeetCode list
- `difficulty` (enum: EASY|MEDIUM|HARD, nullable)
- `owner_person_id` (fk -> people.id, nullable)
- `pool_status` (enum: UNSOLVED|EXPLAINED_PENDING|SOLVED)
- `explained_on` (date, nullable)
- `solved_on` (date, nullable)
- `last_reviewed_on` (date, nullable)
- `created_at`, `updated_at`

## 5.3 `day_plans`

- `id` (uuid, pk)
- `plan_date` (date, unique)
- `review_question_id` (fk -> questions.id, nullable)
- `generation_source` (enum: CRON|MANUAL_RECOVERY)
- `created_at`

## 5.4 `day_tasks`

- `id` (uuid, pk)
- `day_plan_id` (fk -> day_plans.id)
- `task_type` (enum: REVIEW|EXPLAIN)
- `question_id` (fk -> questions.id)
- `assignee_person_id` (fk -> people.id, nullable; required for EXPLAIN)
- `status` (enum: PENDING|DONE|MISSED) // primarily for EXPLAIN tasks
- `completed_at` (timestamp, nullable)
- `notes` (text, nullable)

Constraints:

- unique(day_plan_id, task_type, question_id)
- max 1 REVIEW task per day plan
- target 2 EXPLAIN tasks per day plan

## 5.5 `review_completions`

- `id` (uuid, pk)
- `day_plan_id` (fk -> day_plans.id)
- `question_id` (fk -> questions.id)
- `person_id` (fk -> people.id)
- `is_done` (boolean, default false)
- `completed_at` (timestamp, nullable)
- `created_at`, `updated_at`

Constraints:

- unique(day_plan_id, question_id, person_id)

## 5.6 `penalties`

- `id` (uuid, pk)
- `day_plan_id` (fk -> day_plans.id)
- `question_id` (fk -> questions.id)
- `defaulter_person_id` (fk -> people.id)
- `recipient_person_id` (fk -> people.id, nullable)
- `reason` (text, default: "Missed explanation")
- `is_settled` (boolean, default false)
- `settled_at` (timestamp, nullable)
- `created_at`

---

## 6) State Machine

### Question lifecycle

`UNSOLVED -> EXPLAINED_PENDING -> SOLVED`

Rules:

- When EXPLAIN task marked `DONE` on day D, question becomes `EXPLAINED_PENDING` with `explained_on = D`.
- On next day start (D+1), all `EXPLAINED_PENDING` from previous days become `SOLVED`.
- REVIEW does not change `SOLVED` status, only updates `last_reviewed_on`.

### Task lifecycle

`PENDING -> DONE` or `PENDING -> MISSED`

If `MISSED` on EXPLAIN task, auto-create penalty.

### Review completion lifecycle (per person)

`NOT_DONE -> DONE`

Review ticks are stored per active person for the selected review question of that day.

---

## 7) Randomization + Fairness Logic

## 7.1 Retention question selection

- Candidate pool: all `SOLVED` questions.
- Prefer not selecting yesterday's review question to avoid immediate repeats.
- Randomly pick one and persist it in `day_plans` (do not recalc on refresh).

## 7.2 New explanation selection

- Candidate pool: `UNSOLVED` questions.
- Pick 2 that are not already in today's tasks.
- If unsolved count < 2, create as many as available.
- Assign each explain task to a random active member.
- Assignee remains editable from UI (manual override allowed).

## 7.3 Penalty recipient selection

- Candidate people: active users excluding defaulter.
- Choose randomly and persist.
- If no valid recipient exists, set recipient null and show "manual assign required".

---

## 8) UI / Navigation Architecture

## 8.1 Main page (`/`)

Sections:

1. **Today's Plan Card**
   - Review question (with link + per-member done ticks)
   - Two explain tasks (assignee, status checkbox, notes)
2. **Master Question Sheet**
   - Columns: Done, Title, Link, Pool Status, Owner, Today's Task, Penalty, Owes To
   - Inline edit for title/link/owner
3. **Penalty Board**
   - Open penalties first
   - Mark as settled

## 8.2 Unsolved tab (`/unsolved`)

- Filter: `UNSOLVED` + `EXPLAINED_PENDING`
- Quick assign owner
- Bulk import/add rows

## 8.3 Solved tab (`/solved`)

- Filter: `SOLVED`
- Show last reviewed date
- Optional sort by stale reviews

## 8.4 People tab (`/people`)

- Add/deactivate participant
- Show stats (assigned, done, missed, penalties owed/received)

---

## 9) API / Server Actions (logical contract)

- `POST /api/day/start`
  - called by Vercel cron daily (idempotent)
  - creates day plan
  - promotes pending -> solved
  - picks review + 2 explain tasks
- `PATCH /api/tasks/:id`
  - update status (`DONE`/`MISSED`)
  - if MISSED + EXPLAIN => create penalty
- `PATCH /api/review-completions`
  - mark/unmark per-person review tick for today's review question
- `POST /api/questions`
- `PATCH /api/questions/:id`
- `POST /api/people`
- `PATCH /api/people/:id`
- `PATCH /api/penalties/:id` (settle penalty)
- `POST /api/bootstrap/seed` (one-time seed for NeetCode 150 + default members A/B/C)
- `POST /api/auth/verify-passcode` (shared password gate)

All write operations should be transactional where cross-table updates are involved.

---

## 10) Consistency & Communication Controls (root problem)

To solve "consistency + communication" directly:

1. **Single daily plan record** (no ambiguity about today's tasks).
2. **Visible ownership** on each question.
3. **Explicit MISSED action** (cannot hide incomplete prep).
4. **Automatic penalty generation** (removes social friction).
5. **History trail** for tasks and penalties.

Optional phase-2 additions:

- Daily reminder notification (WhatsApp/Discord/Email).
- Weekly summary report.
- Streak leaderboard.

---

## 11) Edge Cases

1. Solved pool empty -> skip review and show warning.
2. Unsolved pool empty -> no explain tasks; tracker enters maintenance mode.
3. Only one active person -> penalty recipient cannot be random; manual assign.
4. Duplicate URLs/titles -> block or warn based on uniqueness rule.
5. Day already started -> return existing day plan, no duplicates.

---

## 12) Security / Access

Confirmed approach:

- Single shared password for app access.
- No per-user accounts; all editors are treated equally.
- Implement passcode check via middleware/session cookie.
- Store passcode in environment variable only (never hardcode).

Tradeoff:

- Good enough for private accountability tracker, but audit identity is weak.

---

## 13) Delivery Plan

## Phase 1 (MVP)

1. Scaffold Next.js app + DB schema.
2. CRUD for people and questions.
3. Main sheet with inline editing + solved/unsolved tabs.
4. Day start workflow + random review + 2 explain tasks.
5. Penalty generation + penalty board.
6. Deploy to Vercel.

## Phase 2

1. Stats and fairness dashboards.
2. Reminder automation.
3. Lightweight auth and audit identity.

## 14) Confirmed Decisions

1. Auth is shared-passcode only (no user accounts).
2. Day rollover is automatic.
3. Review question is solved by everyone and tracked via individual ticks.
4. Daily explanation questions are fully random; assignee can be overridden.
5. Penalty stays fixed as sandwich for now.

---

## 15) Remaining Clarification Questions

1. **Automatic day time + timezone:** what exact time should rollover run (e.g., 12:00 AM PKT)?
2. **NeetCode source list:** do you want strict NeetCode 150 order with your own custom titles, or exact official titles only?
3. **"Assigned to question / weekday" meaning:**
   - Option A: static owner per question only
   - Option B: day-of-week roster (e.g., A on Monday, B on Tuesday)
   - Option C: both
4. **Review ticks for late joiners:** if person joins mid-day, should they be required for today's review tick or from next day?
5. **Miss handling timing:** when does a task become `MISSED` automatically (day end), vs manually marked by someone?

---

## 16) Likely Runtime Errors in Real Usage (and Guardrails)

1. **Duplicate day plan creation** (cron retry + manual click)
   - Fix: unique constraint on `plan_date`, idempotent `POST /api/day/start`.
2. **Timezone mismatch** (server UTC vs your local timezone)
   - Fix: define one app timezone in config and compute dates from it.
3. **Random assignment to inactive person**
   - Fix: assignment query must filter `is_active = true`.
4. **No valid penalty recipient** (only one active member)
   - Fix: allow null recipient + UI alert "manual assign required".
5. **Cron misses a day**
   - Fix: manual recovery button generates missing day plan safely.
6. **Concurrent edits in sheet**
   - Fix: optimistic locking (`updated_at` check) or last-write-wins + change toast.
7. **Invalid links / duplicates in 150 seed**
   - Fix: seed validation + uniqueness checks + import report.
8. **Shared password leakage**
   - Fix: easy password rotation in env + session expiry.
9. **Accidental task status changes**
   - Fix: confirmation for marking `MISSED`; activity log for reversals.
10. **Data drift from ad-hoc manual changes**
   - Fix: constrained enums + server-side validation (Zod + Prisma schema).

