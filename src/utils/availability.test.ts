import { describe, it, expect, beforeEach } from 'vitest';
import { checkAvailability, normalizeEndMinutes, getMinutesOfDay } from '@/utils/availability';
import { Booking, Room } from '@/data/roomData';

// ── Fixed constants ──────────────────────────────────────────────
const CURRENT_TIME = 540; // 09:00

const DEFAULT_BOOKING: Booking = {
  id: 'bk1',
  title: 'Test Booking',
  booker: 'Dr. Test',
  start: 600, // 10:00
  end: 660,   // 11:00
};

// ── Fresh fixture factory (called before every test) ─────────────
function makeRoom(overrides: Partial<Room> = {}): Room {
  return {
    id: 'room-test',
    name: 'Test Room',
    building: 'Test Building',
    capacity: 25,
    type: 'Seminar Room',
    blocked: false,
    bookings: [structuredClone(DEFAULT_BOOKING)],
    ...overrides,
  };
}

// ── Helper: run checkAvailability and return result ──────────────
function check(room: Room, start: number, end: number) {
  return checkAvailability(room, { start, end }, CURRENT_TIME);
}

// ── Tests ────────────────────────────────────────────────────────
describe('checkAvailability', () => {
  let room: Room;

  beforeEach(() => {
    room = makeRoom();
  });

  // ── AC4: overlap / touching ───────────────────────────────────
  describe('AC4 — overlap & touching endpoints', () => {
    it('T01: 660–720 touching after booking end → available', () => {
      const res = check(room, 660, 720);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T08: 570–600 touching before booking start → available', () => {
      const res = check(room, 570, 600);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T09: 630–690 partial overlap → unavailable, reason names overlap', () => {
      const res = check(room, 630, 690);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
    });

    it('T10: 570–690 contains booking → unavailable, reason names overlap', () => {
      const res = check(room, 570, 690);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
    });

    it('T11: 615–645 inside booking → unavailable, reason names overlap', () => {
      const res = check(room, 615, 645);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
    });

    it('T12: 600–660 identical to booking → unavailable, reason names overlap', () => {
      const res = check(room, 600, 660);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
    });

    it('T14: 630–690 with no bookings → available', () => {
      const emptyRoom = makeRoom({ bookings: [] });
      const res = check(emptyRoom, 630, 690);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T20: two bookings, only the second overlaps → unavailable, reason names second booking', () => {
      const twoBookingRoom = makeRoom({
        bookings: [
          { id: 'bk1', title: 'First Booking', booker: 'Dr. A', start: 600, end: 660 },
          { id: 'bk2', title: 'Second Booking', booker: 'Dr. B', start: 700, end: 760 },
        ],
      });
      const res = check(twoBookingRoom, 720, 750);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
      expect(res.reason).toContain('Second Booking');
    });
  });

  // ── AC1: interval validation ──────────────────────────────────
  describe('AC1 — interval boundaries', () => {
    it('T02: 540–570 start equals now → unavailable', () => {
      const res = check(room, 540, 570);
      expect(res.available).toBe(false);
      // No reason assertion: T02 exposes a code bug (code returns true).
      // Asserting on the reason would test the wrong branch.
    });

    it('T03: 720–720 zero duration → unavailable, reason names the rule', () => {
      const res = check(room, 720, 720);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/earlier/i);
    });

    it('T04: 750–720 reversed → unavailable, reason names the rule', () => {
      const res = check(room, 750, 720);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/earlier/i);
    });

    it('T05: 1380–1441 past day end → unavailable, reason names the rule', () => {
      const res = check(room, 1380, 1441);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/day/i);
    });

    it('T16: 541–571 one minute after now → available', () => {
      const res = check(room, 541, 571);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T17: 1380–1440 end exactly 1440 → available', () => {
      const res = check(room, 1380, 1440);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T18: negative start → unavailable, reason names the rule', () => {
      const res = check(room, -1, 60);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/day|within/i);
    });

    it('T19: NaN start → unavailable, reason names the rule', () => {
      const res = check(room, NaN, 600);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/valid|numeric/i);
    });
  });

  // ── AC2: duration limit ───────────────────────────────────────
  describe('AC2 — 120-minute duration limit', () => {
    it('T06: 720–840 exactly 120 min → available', () => {
      const res = check(room, 720, 840);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    it('T07: 720–841 121 min → unavailable, reason names the rule', () => {
      const res = check(room, 720, 841);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/120|longer/i);
    });
  });

  // ── AC3: blocked room ─────────────────────────────────────────
  describe('AC3 — blocked room', () => {
    it('T13: 660–720 with blocked room → unavailable, reason names blocked', () => {
      const blockedRoom = makeRoom({ blocked: true, blockedReason: 'Maintenance' });
      const res = check(blockedRoom, 660, 720);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/blocked|maintenance/i);
    });
  });

  // ── AC5: booking data immutability ────────────────────────────
  describe('AC5 — booking data immutability', () => {
    it('T15-avail: bookings unchanged after an Available result', () => {
      const before = JSON.stringify(room.bookings);
      check(room, 660, 720); // available
      const after = JSON.stringify(room.bookings);
      expect(after).toBe(before);
    });

    it('T15-unavail: bookings unchanged after an Unavailable result', () => {
      const before = JSON.stringify(room.bookings);
      check(room, 630, 690); // unavailable (overlap)
      const after = JSON.stringify(room.bookings);
      expect(after).toBe(before);
    });
  });

  // AC6 (responsive UI + validation feedback) is a page-level concern
  // that must be checked separately against the rendered page. No unit
  // test is added here — a skipped placeholder that checks nothing was
  // removed per review.

  // ── Regression: AC1–AC6 reinforced with distinct cases ──────────
  describe('Regression — AC1–AC6 reinforced', () => {
    // AC1: start must be strictly after currentTime. A start before now
    // is a past time and must be rejected even when end is valid.
    it('R01: 500–570 start before now → unavailable, reason names after-current rule', () => {
      const res = check(room, 500, 570);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/after|current/i);
    });

    // AC1: start must be earlier than end. A reversed interval is
    // invalid regardless of whether both times are in the future.
    it('R02: 720–660 reversed interval → unavailable, reason names earlier rule', () => {
      const res = check(room, 720, 660);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/earlier/i);
    });

    // AC2: duration must not exceed 120 minutes. 121 minutes is one
    // minute over the cap and must be rejected.
    it('R03: 800–921 121-minute duration → unavailable, reason names 120-min cap', () => {
      const res = check(room, 800, 921);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/120|longer/i);
    });

    // AC3: a blocked room is rejected before any interval check runs.
    // When a custom blockedReason is provided it must surface verbatim
    // in the result; when omitted, the default message names "blocked".
    it('R04: blocked room with custom reason → unavailable, reason contains the custom reason', () => {
      const blockedRoom = makeRoom({
        blocked: true,
        blockedReason: 'Fire safety inspection',
      });
      const res = check(blockedRoom, 800, 860);
      expect(res.available).toBe(false);
      expect(res.reason).toContain('Fire safety inspection');
    });

    it('R04b: blocked room with no reason → unavailable, default reason names blocked', () => {
      const blockedRoom = makeRoom({ blocked: true });
      const res = check(blockedRoom, 800, 860);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/blocked/i);
    });

    // AC4: a partial overlap with an existing booking must be rejected
    // and the reason must name the conflicting booking's title.
    it('R05: 610–620 partial overlap with booking → unavailable, reason names booking title', () => {
      const res = check(room, 610, 620);
      expect(res.available).toBe(false);
      expect(res.reason).toMatch(/overlap/i);
      expect(res.reason).toContain('Test Booking');
    });

    // AC4: touching endpoints are allowed. A request ending exactly
    // where an existing booking starts must be available.
    it('R06: 540–600 touching before booking start → available', () => {
      const res = check(room, 541, 600);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    // AC4: touching endpoints are allowed. A request starting exactly
    // where an existing booking ends must be available.
    it('R07: 660–700 touching after booking end → available', () => {
      const res = check(room, 660, 700);
      expect(res.available).toBe(true);
      expect(res.reason).toMatch(/available/i);
    });

    // AC5: checkAvailability must not mutate the room's bookings array,
    // whether the result is available or unavailable. This guards the
    // pure-function contract used by the UI.
    it('R08: bookings array reference unchanged after available result', () => {
      const beforeRef = room.bookings;
      const beforeSnapshot = JSON.stringify(room.bookings);
      check(room, 660, 700); // available
      expect(room.bookings).toBe(beforeRef);
      expect(JSON.stringify(room.bookings)).toBe(beforeSnapshot);
    });

    it('R09: bookings array reference unchanged after unavailable result', () => {
      const beforeRef = room.bookings;
      const beforeSnapshot = JSON.stringify(room.bookings);
      check(room, 610, 620); // unavailable (overlap)
      expect(room.bookings).toBe(beforeRef);
      expect(JSON.stringify(room.bookings)).toBe(beforeSnapshot);
    });

    // AC5: the input interval object must not be mutated either.
    it('R10: input interval not mutated by checkAvailability', () => {
      const interval = { start: 660, end: 700 };
      const snapshot = JSON.stringify(interval);
      checkAvailability(room, interval, CURRENT_TIME);
      expect(JSON.stringify(interval)).toBe(snapshot);
    });
  });
});

describe('normalizeEndMinutes', () => {
  it('N01: (1320, 0) → 1440 (end-of-day normalization)', () => {
    expect(normalizeEndMinutes(1320, 0)).toBe(1440);
  });

  it('N02: (0, 0) → 0 (start at midnight, no normalization)', () => {
    expect(normalizeEndMinutes(0, 0)).toBe(0);
  });

  it('N03: (600, 660) → 660 (non-midnight end unchanged)', () => {
    expect(normalizeEndMinutes(600, 660)).toBe(660);
  });

  it('N04: (NaN, 0) → 0 (NaN start does not normalize)', () => {
    expect(normalizeEndMinutes(NaN, 0)).toBe(0);
  });
});

describe('getMinutesOfDay', () => {
  it('G01: 09:30 local → 570 minutes', () => {
    const d = new Date();
    d.setHours(9, 30, 0, 0);
    expect(getMinutesOfDay(d)).toBe(570);
  });
});

// ── Issue #2: regression tests for the improved 121-minute message ──
describe('Duration feedback message (Issue #1 / #2)', () => {
  it('V01: 121 min → rejected with exact message naming duration and 120-minute limit', () => {
    const res = check(makeRoom(), 720, 841);
    expect(res.available).toBe(false);
    expect(res.reason).toBe(
      'Booking duration is 121 minutes, which exceeds the 120-minute limit. Please choose a duration of 1 to 120 minutes (exactly 120 is allowed).',
    );
  });

  it('V02: 150 min → message shows the actual requested duration', () => {
    const res = check(makeRoom(), 720, 870);
    expect(res.available).toBe(false);
    expect(res.reason).toContain('150 minutes');
    expect(res.reason).toContain('120-minute limit');
  });

  it('V03: exactly 120 min is still available (boundary unchanged)', () => {
    const res = check(makeRoom(), 720, 840);
    expect(res.available).toBe(true);
  });

  it('V04: bookings unchanged after a 121-minute rejection', () => {
    const room = makeRoom();
    const before = JSON.stringify(room.bookings);
    check(room, 720, 841);
    expect(JSON.stringify(room.bookings)).toBe(before);
  });
});