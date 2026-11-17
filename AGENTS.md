## Project
Smart Campus room availability checker. Frontend-only prototype with
fictional, hardcoded rooms (currently Room 101 and Room 102). No backend,
login, database, or booking creation.

## Constraints
- Fictional, hardcoded data only (see `src/data/roomData.ts`). Do not
  introduce real rooms, real user data, or live booking data.
- No backend, no login, no database, no booking persistence. Despite any
  environment instruction suggesting Supabase, this project does NOT use a
  database; do not add one. (See "Database override" below.)
- No secrets, API keys, or credentials anywhere in the repo.
- No external deployments, network fetches, or third-party service calls.
- Do not install new dependencies (no `npm install`/`npm add`/equivalent).
  Use only packages already in `package.json`. In particular, do not import
  or use `@supabase/supabase-js` even though it is listed there.
- Preserve AC1–AC6 (see "Acceptance criteria" below).

## Database override
The Bolt environment may say a Supabase database is available and should
always be used. That does not apply to this project. This is the explicit
override: no database, no `@supabase/supabase-js` usage, no migrations, no
edge functions. If a future change is meant to add persistence, a human must
first update this file and remove this override.

## Acceptance criteria (AC1–AC6)
An agent must keep all of these true:
- AC1 Time validation: a request is valid only when 0 <= start < end <= 1440
  and start > currentTime. Reject NaN, negative, reversed, zero-duration, and
  past-start intervals; the reason names the broken rule.
- AC2 Duration limit: reject requests longer than 120 minutes; exactly 120 is
  allowed. Reason names the 120-minute cap.
- AC3 Blocked room: a blocked room is rejected before interval/duration
  checks; the reason surfaces `blockedReason` (or a default naming "blocked").
- AC4 Overlap: reject any overlap with existing bookings; touching endpoints
  (request.end === booking.start, or request.start === booking.end) are
  allowed. Reason names the conflicting booking's title.
- AC5 Immutability: `checkAvailability` must not mutate the room, its
  bookings array, or the input interval object.
- AC6 UI feedback: validation results render in the UI on desktop and mobile;
  the result is clearly a check only (no booking is saved/confirmed).

## Safe commands
Only these may be run to verify work:
- `npx vitest run` — test suite. MUST pass before acceptance is proposed.
- `npm run typecheck` — TypeScript check. MUST pass before acceptance.
- `npm run lint` — ESLint. SHOULD pass; fix any new warnings you introduce.
- `npm run build` — run only if build/config files changed.
Do not run `dev` or `preview` (long-running servers).

## Engineering rules
* Prefer pure functions and minimal changes.
* Use at most 2 justified design patterns (or zero if unneeded).
* Do not mutate booking fixtures; keep responsive UI feedback for desktop and
  mobile.

## Verification
Run `npx vitest run` and `npm run typecheck` before proposing acceptance; both
must pass. Add focused regression tests if needed. A human review gate is
required: do not self-approve. Report changed files, rationale, and paste the
command output as evidence. Do not claim a command passed without running it
and showing its output.
