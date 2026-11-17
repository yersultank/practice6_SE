import { useMemo, useState, useEffect } from 'react';
import { Clock, MapPin, Users, Building2, CheckCircle2, XCircle, CalendarX, Info } from 'lucide-react';
import { rooms, Room } from '@/data/roomData';
import {
  checkAvailability,
  timeStringToMinutes,
  fmtTime,
  AvailabilityResult,
  normalizeEndMinutes,
  getMinutesOfDay,
} from '@/utils/availability';
import Timeline from '@/components/Timeline';

const QUICK_SLOTS = [
  { label: '15:00–16:00', start: '15:00', end: '16:00' },
  { label: '17:00–18:00', start: '17:00', end: '18:00' },
  { label: '18:30–19:30', start: '18:30', end: '19:30' },
  { label: '20:00–21:00', start: '20:00', end: '21:00' },
];

export default function RoomChecker() {
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0].id);
  const [startTime, setStartTime] = useState('15:00');
  const [endTime, setEndTime] = useState('16:00');
  const [result, setResult] = useState<AvailabilityResult | null>(null);

  // Live device clock in minutes-of-day; refreshed once per minute so the
  // "NOW" marker and AC1 past-start checks track the user's local time.
  const [nowMinutes, setNowMinutes] = useState(() => getMinutesOfDay(new Date()));
  useEffect(() => {
    const id = setInterval(() => setNowMinutes(getMinutesOfDay(new Date())), 60_000);
    return () => clearInterval(id);
  }, []);

  const room: Room = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? rooms[0],
    [selectedRoomId],
  );

  const candidateStart = useMemo(() => {
    const v = timeStringToMinutes(startTime);
    return Number.isNaN(v) ? null : v;
  }, [startTime]);

  const candidateEnd = useMemo(() => {
    const v = timeStringToMinutes(endTime);
    if (Number.isNaN(v)) return null;
    // Treat end "00:00" as 1440 (end of day) when start is later than 00:00
    return candidateStart === null ? v : normalizeEndMinutes(candidateStart, v);
  }, [endTime, candidateStart]);

  function handleCheck() {
    const start = timeStringToMinutes(startTime);
    const end = normalizeEndMinutes(start, timeStringToMinutes(endTime));
    const res = checkAvailability(room, { start, end }, nowMinutes);
    setResult(res);
  }

  function handleQuickSlot(slot: { start: string; end: string }) {
    setStartTime(slot.start);
    setEndTime(slot.end);
    setResult(null);
  }

  function handleRoomChange(id: string) {
    setSelectedRoomId(id);
    setResult(null);
  }

  const durationMin =
    candidateStart !== null && candidateEnd !== null && candidateEnd > candidateStart
      ? candidateEnd - candidateStart
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200">
      {/* Header */}
      <header className="bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500 shrink-0">
              <CalendarX className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
                Smart Campus Room Availability
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
                Check if a room is free before you book — prototype
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Room info card */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-700">Select Room</label>
              </div>
              <div className="flex flex-wrap gap-2">
                {rooms.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleRoomChange(r.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      r.id === selectedRoomId
                        ? 'bg-slate-900 text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  {room.building}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <Users className="w-4 h-4 text-slate-400" />
                  {room.capacity} seats
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {room.type}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-3 shrink-0">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <div className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">
                  Current Time
                </div>
                <div className="text-sm font-bold text-slate-700 tabular-nums">
                  {fmtTime(nowMinutes)}
                </div>
              </div>
            </div>
          </div>

          {room.blocked && (
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
              <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-700">
                <span className="font-semibold">Room blocked:</span>{' '}
                {room.blockedReason}
              </p>
            </div>
          )}
        </section>

        {/* Timeline */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <span className="inline-block w-1.5 h-5 rounded bg-emerald-500" />
            Today's Schedule — {room.name}
          </h2>
          <Timeline
            bookings={room.bookings}
            candidateStart={candidateStart}
            candidateEnd={candidateEnd}
            currentTime={nowMinutes}
            blocked={room.blocked}
          />
        </section>

        {/* Booking checker form */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <span className="inline-block w-1.5 h-5 rounded bg-sky-500" />
            Check Availability
          </h2>

          {/* Quick slots */}
          <div className="mb-5">
            <p className="text-xs text-slate-400 font-medium mb-2">Quick slots</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_SLOTS.map((slot) => (
                <button
                  key={slot.label}
                  onClick={() => handleQuickSlot(slot)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors tabular-nums"
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                Start time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setResult(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                End time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setResult(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent tabular-nums"
              />
            </div>
            <button
              onClick={handleCheck}
              className="px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-95 transition-all whitespace-nowrap"
            >
              Check
            </button>
          </div>

          {/* Duration hint */}
          {durationMin > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5" />
              Requested duration: <span className="font-semibold tabular-nums">{durationMin} min</span>
              {durationMin > 120 && (
                <span className="text-red-500 font-semibold ml-1">
                  — exceeds 120 min limit
                </span>
              )}
            </div>
          )}

          {/* Result */}
          {result && (
            <div
              className={`mt-5 rounded-xl p-4 flex items-start gap-3 transition-all ${
                result.available
                  ? 'bg-emerald-50 border border-emerald-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              {result.available ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
              )}
              <div>
                <p
                  className={`text-sm font-bold ${
                    result.available ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {result.available ? 'Available' : 'Unavailable'}
                </p>
                <p
                  className={`text-sm mt-0.5 ${
                    result.available ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {result.reason}
                </p>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  This is a check only — no booking is saved or confirmed.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Existing bookings list */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <span className="inline-block w-1.5 h-5 rounded bg-amber-500" />
            Existing Bookings — {room.name}
          </h2>
          {room.bookings.length === 0 ? (
            <p className="text-sm text-slate-400">No existing bookings for this room.</p>
          ) : (
            <div className="space-y-2">
              {room.bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 rounded-lg bg-slate-50 border border-slate-100 px-4 py-2.5"
                >
                  <div>
                    <span className="text-sm font-semibold text-slate-700">{b.title}</span>
                    <span className="text-xs text-slate-400 ml-2">by {b.booker}</span>
                  </div>
                  <span className="text-sm font-medium text-slate-600 tabular-nums">
                    {fmtTime(b.start)} – {fmtTime(b.end)}
                    <span className="text-slate-400 ml-1.5 text-xs">
                      ({b.end - b.start} min)
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
        <p className="text-center text-xs text-slate-400">
          Prototype — fictional data only. No booking is saved or confirmed.
        </p>
      </footer>
    </div>
  );
}
