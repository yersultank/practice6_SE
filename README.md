# Smart Campus Room Availability

A prototype for checking campus room availability before booking. This is a frontend-only application where users select a room, specify a time interval, and immediately see whether the room is free—complete with a visual daily schedule and clear explanations for any rejections.

**This is a prototype.** All data is mock and hardcoded; no bookings are created, and nothing is persisted.

## Features

- Room selection (currently: Room 101 and Room 102).
- Visual daily schedule: a timeline displaying existing bookings, a current time marker (NOW), and the requested interval.
- Availability validation with human-readable rejection reasons (e.g., "overlaps with booking X", "exceeds the 120-minute limit").
- Quick slots (e.g., 15:00–16:00) for rapid availability checks.
- Responsive interface for both desktop and mobile devices.
- "Current time" is read from the device clock and updates once per minute.

## Validation Rules

1. Interval validity: `0 ≤ start < end ≤ 1440`, with the start time strictly later than the current time (NaN, negative, reversed, zero-duration, and past intervals are rejected).
2. Duration limit: maximum of 120 minutes (exactly 120 minutes is allowed).
3. A blocked room is rejected before running any other checks.
4. Overlaps with existing bookings are rejected; touching boundaries (requested end time = booking start time, and vice versa) are permitted.
5. The validation function does not mutate data (pure function).
6. The result is displayed in the UI as a check only—no booking is created.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Vitest (testing), ESLint
- lucide-react (icons)

## Project Structure

```text
src/
  App.tsx                    — application entry point
  components/
    RoomChecker.tsx          — main screen: room selection, form, and result
    Timeline.tsx             — visual daily schedule timeline
  data/
    roomData.ts              — mock rooms and bookings
  utils/
    availability.ts          — pure validation logic (rules 1–5)
    availability.test.ts     — unit tests
docs/
  REVIEW_CHECKLIST.md        — review checklist for background agents
AGENTS.md                    — rules and acceptance criteria for agents
```

## Getting Started

```bash
npm install
npm run dev
```

## Verification and Build

```bash
npm run test        # run tests (Vitest)
npm run typecheck   # type checking
npm run lint        # ESLint
npm run build       # production build
```

## How to Add a Room

Rooms are defined in `src/data/roomData.ts` (using the `Room` type). Booking times are specified in minutes from 00:00 (e.g., 540 = 09:00, 810 = 13:30). Setting the `blocked` field along with `blockedReason` marks a room as unavailable.

## Project Constraints

- All data is mock and hardcoded; there are no real rooms, users, or bookings.
- No backend, authentication, database, or booking persistence.
- No secrets, external network requests, or third-party services.
- Do not install new dependencies (including `@supabase/supabase-js` in `package.json`, which is intentionally unused).