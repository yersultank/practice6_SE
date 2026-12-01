import { Booking, Room } from '@/data/roomData';

export type AvailabilityResult =
  | { available: true; reason: string }
  | { available: false; reason: string };

export interface Interval {
  start: number;
  end: number;
}

/** AC1: 0 ≤ start < end ≤ 1440 and start must be after currentTime */
function validateInterval(
  interval: Interval,
  currentTime: number,
): string | null {
  const { start, end } = interval;

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return 'Please enter valid numeric times.';
  }
  if (start < 0 || end > 1440) {
    return 'Times must be within the same day (00:00–24:00).';
  }
  if (start >= end) {
    return 'Start time must be earlier than end time.';
  }
  if (start <= currentTime) {
    return 'Start time must be after the current time.';
  }
  return null;
}

/** AC2: reject bookings longer than 120 minutes */
function validateDuration(interval: Interval): string | null {
  if (interval.end - interval.start > 120) {
        const duration = interval.end - interval.start;
        return `Booking duration is ${duration} minutes, which exceeds the 120-minute limit. Please choose a duration of 1 to 120 minutes (exactly 120 is allowed).`;
  }
  return null;
}

/** AC4: reject overlap; touching endpoints allowed (a.end === b.start is OK) */
function checkOverlap(interval: Interval, bookings: Booking[]): string | null {
  for (const b of bookings) {
    const overlaps = interval.start < b.end && b.start < interval.end;
    if (overlaps) {
      return `Overlaps with "${b.title}" (${fmtTime(b.start)}–${fmtTime(b.end)}).`;
    }
  }
  return null;
}

export function checkAvailability(
  room: Room,
  interval: Interval,
  currentTime: number,
): AvailabilityResult {
  // AC3: room blocked
  if (room.blocked) {
    return {
      available: false,
      reason: room.blockedReason ?? 'This room is currently blocked and cannot be booked.',
    };
  }

  const intervalError = validateInterval(interval, currentTime);
  if (intervalError) return { available: false, reason: intervalError };

  const durationError = validateDuration(interval);
  if (durationError) return { available: false, reason: durationError };

  const overlapError = checkOverlap(interval, room.bookings);
  if (overlapError) return { available: false, reason: overlapError };

  return {
    available: true,
    reason: `Available from ${fmtTime(interval.start)} to ${fmtTime(interval.end)} (${interval.end - interval.start} min).`,
  };
}

/**
 * Normalize an end-of-day "00:00" (0 minutes) to 1440 when the start is
 * later than 00:00, so a request running up to midnight is treated as
 * ending at the close of the day. Returns `end` unchanged otherwise.
 * Pure: does not mutate its inputs.
 */
export function normalizeEndMinutes(start: number, end: number): number {
  return end === 0 && start > 0 ? 1440 : end;
}

/**
 * Pure helper: convert a Date to minutes-of-day (0–1439).
 * Uses only the local hours and minutes; seconds/ms are ignored.
 */
export function getMinutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Convert "HH:MM" string to minutes */
export function timeStringToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** Convert minutes to "HH:MM" string */
export function fmtTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
