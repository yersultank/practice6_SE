# Project memory

## Product intent & audience

- Prototype app for checking classroom/auditorium availability before booking.
- All data is fictional/mock; no real reservations are created.
- User-facing language: Russian.

## Brand personality & voice

- Practical, informational tone suited for a prototype/demo.
- Documentation and UI text written in Russian.

## Visual design & UX direction

- Visual schedule with a "NOW" marker showing current device time.
- Quick-slot selection for available times.
- Clear rejection-reason messaging when a booking request is denied.
- Room selection UI as primary entry point.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Tailwind CSS (template-provided).
- No backend, no database, no secrets.
- Supabase package exists in project but is intentionally unused — no additional dependencies should be added.
- Validation rules (6 total) govern request acceptance/rejection: interval constraints, 120-minute max duration, blocking, booking overlap, etc.
- Room data stored in a local data file; time values expressed in minutes from start of day.
- Available scripts: `dev`, `test`, `typecheck`, `lint`, `build`.
- README.md created in project root documenting features, rules, structure, and limitations.

## Open questions & assumptions

- Whether this prototype will evolve into a real booking system with backend integration.
- Whether Supabase package will be used in the future or should be removed.
- Source of real room/schedule data when moving beyond mock data.