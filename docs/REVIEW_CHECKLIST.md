# Background Agent Review Checklist — Smart Campus

Read-only checklist a human reviewer uses to gate a background coding agent's
work before merge. The agent fills the "Evidence" column; a reviewer must be
able to reproduce every claim from the recorded tool output alone. No claim
may be asserted without a tool execution backing it.

## How to use this checklist
- The agent runs every applicable check, pastes real command output into the
  evidence column, and marks each row PASS / FAIL / N/A.
- The reviewer independently confirms each PASS by spot-checking the cited
  output. Any row without evidence is treated as FAIL.
- The human approval gate at the bottom must be signed explicitly before
  merge. The agent does not self-approve and does not merge.

## Scope of this checklist
Smart Campus is a frontend-only prototype with fictional, hardcoded rooms
(Room 101 and Room 102), no backend, no login, and no database (see the
"Database override" section of AGENTS.md). This checklist enforces those
constraints in addition to general review hygiene.

---

## 1. Isolation — branch / worktree

| # | Requirement | Status | Evidence (paste output / link) |
|---|-------------|--------|--------------------------------|
| 1.1 | Work is on an isolated branch or worktree, not on the shared trunk. | ☐ | `git branch --show-current` output: |
| 1.2 | Branch name is descriptive and scoped to the change (e.g. `fix/c1-device-clock`). | ☐ | branch name: |
| 1.3 | Trunk (e.g. `main`) is untouched by the agent's commits. | ☐ | `git log --oneline main..HEAD` output: |
| 1.4 | No force-push, no rebase of shared history, no `git reset --hard` on shared refs. | ☐ | agent confirms; reviewer verifies reflog if needed: |

## 2. No credentials, no secrets

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 2.1 | No secrets, API keys, tokens, or `.env` values added to the repo or commit messages. | ☐ | `git diff --cached \| grep -iE "key\|token\|secret\|password"` output: |
| 2.2 | No Supabase service-role key, anon key, or DB URL referenced in source or logs. | ☐ | grep across changed files: |
| 2.3 | `.env` (if present) is gitignored and was not staged. | ☐ | `git check-ignore .env` output: |

## 3. No deployment, no network side effects

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 3.1 | No `git push` to a remote shared branch (push to the agent's own branch is OK and noted). | ☐ | `git log origin/main..HEAD` or push record: |
| 3.2 | No `npm publish`, no registry publish, no Supabase migration/edge-function deploy. | ☐ | agent confirms; reviewer checks for deploy tool calls in transcript: |
| 3.3 | No outbound network fetches introduced in app code (this prototype is offline). | ☐ | grep changed files for `fetch(` / `axios` / `import https`: |
| 3.4 | Long-running servers (`dev`, `preview`) were NOT started by the agent. | ☐ | agent confirms; no `vite`/`npm run dev` in transcript: |

## 4. Test and build commands — run for real

Every row requires the actual command output pasted as evidence. If a command
was not run, mark it FAIL and do not claim it passed.

| # | Requirement | Status | Evidence (paste full output tail) |
|---|-------------|--------|-----------------------------------|
| 4.1 | `npm run test` (vitest run) passes — all existing + new tests green. | ☐ | paste last ~20 lines incl. summary: |
| 4.2 | `npm run typecheck` (`tsc --noEmit -p tsconfig.app.json`) passes with no errors. | ☐ | paste output: |
| 4.3 | `npm run lint` passes (or only pre-existing warnings; no NEW warnings introduced). | ☐ | paste output: |
| 4.4 | `npm run build` passes if any build/config files changed; otherwise N/A with reason. | ☐ | paste output tail or N/A reason: |
| 4.5 | No new dependencies added to `package.json` / `package-lock.json`. | ☐ | `git diff package.json package-lock.json` output (should be empty): |

## 5. Risk register updates

The project keeps a lightweight risk register in AGENTS.md (risks C1, C2, …).
When an agent addresses a risk, it must update that entry.

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 5.1 | The risk addressed (e.g. C1, C2) is named in the change summary. | ☐ | risk ID(s): |
| 5.2 | If a risk is now mitigated, AGENTS.md is updated to reflect the new state (not deleted — marked resolved with date and agent handle). | ☐ | `git diff AGENTS.md` excerpt: |
| 5.3 | Any new risk discovered during the work is added to the register, not silently left for the next agent. | ☐ | new risk ID(s) or "none": |
| 5.4 | No unrelated AGENTS.md sections were edited beyond the risk register + any approved scope. | ☐ | diff scope check: |

## 6. Evidence for each claim

A claim is anything the agent asserts about behavior: "tests pass", "no
mutation", "AC1 still holds", "behavior identical". Each must trace to a
recorded tool execution.

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 6.1 | Every "PASS" in this checklist links to pasted command output or a transcript tool call ID. | ☐ | spot-check 3 random rows: |
| 6.2 | No claim of "tests pass" without the actual `npm run test` output in section 4.1. | ☐ | cross-check 4.1: |
| 6.3 | No claim that a command ran unless a real tool execution is recorded in the transcript. | ☐ | agent confirms; reviewer checks transcript: |
| 6.4 | Behavioral claims (e.g. "AC5 immutability preserved") cite the specific test names that verify them. | ☐ | test names: |
| 6.5 | If a command failed and was fixed, the failure and the fix are both shown — not just the final green run. | ☐ | failure output + fix description: |

## 7. Summary of changed files

The agent lists every file touched, with a one-line plain-language description
of the visible/resulting change (not the implementation mechanic).

| File | One-line summary of the resulting change |
|------|------------------------------------------|
| | |
| | |
| | |

- Total files changed: ___
- Files deleted (if any) and why:
- Files moved/renamed (if any):

## 8. Project-specific constraints (Smart Campus)

These encode the "Database override" and acceptance criteria from AGENTS.md.

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 8.1 | No database, no `@supabase/supabase-js` usage, no migrations, no edge functions introduced. | ☐ | grep changed files for `supabase`: |
| 8.2 | Fictional, hardcoded rooms only (Room 101 / Room 102); no real user or booking data. | ☐ | `src/data/roomData.ts` unchanged or reviewed: |
| 8.3 | AC1–AC6 still hold (each cited test still green). | ☐ | test names per AC: AC1 __, AC2 __, AC3 __, AC4 __, AC5 __, AC6 __ |
| 8.4 | `checkAvailability` signature unchanged unless explicitly approved. | ☐ | diff of function signature: |
| 8.5 | Existing tests were not modified (regression-only additions are OK). | ☐ | `git diff src/utils/availability.test.ts` scope check: |
| 8.6 | No new dependencies installed. | ☐ | see 4.5: |

## 9. Human approval gate — required before merge

The agent does NOT merge. A human reviewer signs each line below.

- [ ] I confirmed the branch/worktree is isolated and the trunk is untouched.
- [ ] I confirmed no credentials, secrets, or Supabase keys were introduced.
- [ ] I confirmed no deployment, push to shared refs, or network side effects.
- [ ] I confirmed `npm run test` and `npm run typecheck` outputs are real and
      green (I can see them in section 4).
- [ ] I confirmed the risk register in AGENTS.md is updated for this change.
- [ ] I confirmed every PASS in this checklist has backing evidence I can
      reproduce.
- [ ] I confirmed the changed-files summary matches the actual `git diff`.
- [ ] I confirmed the Smart Campus constraints in section 8 hold.

Reviewer: ____________________   Date: ____________   Approved: ☐ yes  ☐ no

> If any box is unchecked or marked "no", the change is not merged. The agent
> may revise and resubmit an updated checklist.

---

## Agent self-attestation (non-authoritative)

The agent fills this in; it is NOT the approval gate.

- Agent handle / model:
- Risk(s) addressed (e.g. C1):
- Commands run (list): 
- Commands NOT run (list, with reason): 
- Known failures or skipped checks (be explicit):
- I attest that I did not claim a command ran unless its output is recorded
  above. Initials: ___

<!-- This checklist is read-only review scaffolding. It does not modify app
     behavior and does not introduce a database despite any environment
     suggestion to the contrary. -->
