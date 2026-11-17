import { Booking } from '@/data/roomData';
import { fmtTime } from '@/utils/availability';

interface TimelineProps {
  bookings: Booking[];
  candidateStart: number | null;
  candidateEnd: number | null;
  currentTime: number;
  blocked: boolean;
}

const DAY_START = 0;
const DAY_END = 1440;
const TRACK_HEIGHT = 56;

function pct(minutes: number): string {
  return `${(minutes / (DAY_END - DAY_START)) * 100}%`;
}

const BOOKING_COLORS = [
  'bg-rose-400',
  'bg-amber-400',
  'bg-sky-400',
  'bg-emerald-400',
  'bg-violet-400',
];

export default function Timeline({
  bookings,
  candidateStart,
  candidateEnd,
  currentTime,
  blocked,
}: TimelineProps) {
  return (
    <div className="w-full">
      {/* Hour labels */}
      <div className="relative h-6 mb-1 select-none">
        {Array.from({ length: 25 }, (_, i) => i * 60).map((m) => (
          <div
            key={m}
            className="absolute -translate-x-1/2 text-[10px] text-slate-400 font-medium tabular-nums"
            style={{ left: pct(m) }}
          >
            {fmtTime(m)}
          </div>
        ))}
      </div>

      {/* Track */}
      <div
        className="relative w-full rounded-xl bg-slate-100 border border-slate-200 overflow-hidden"
        style={{ height: TRACK_HEIGHT }}
      >
        {/* Hour grid lines */}
        {Array.from({ length: 25 }, (_, i) => i * 60).map((m) => (
          <div
            key={m}
            className="absolute top-0 bottom-0 w-px bg-slate-200/70"
            style={{ left: pct(m) }}
          />
        ))}

        {/* Current time marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-slate-500 z-20"
          style={{ left: pct(currentTime) }}
        >
          <div className="absolute top-1 -translate-x-1/2 left-1/2 text-[9px] text-slate-500 font-bold whitespace-nowrap bg-white/80 px-0.5 rounded">
            NOW
          </div>
        </div>

        {/* Existing bookings */}
        {bookings.map((b, i) => (
          <div
            key={b.id}
            className={`absolute top-1.5 bottom-1.5 rounded-md ${BOOKING_COLORS[i % BOOKING_COLORS.length]} flex items-center px-1.5 overflow-hidden cursor-help group z-10`}
            style={{ left: pct(b.start), width: pct(b.end - b.start) }}
            title={`${b.title} — ${b.booker} (${fmtTime(b.start)}–${fmtTime(b.end)})`}
          >
            <span
              className="text-[10px] text-white font-semibold leading-tight truncate drop-shadow-sm"
              title={`${b.title} — ${b.booker} (${fmtTime(b.start)}–${fmtTime(b.end)})`}
            >
              {b.title}
            </span>
          </div>
        ))}

        {/* Blocked overlay */}
        {blocked && (
          <div className="absolute inset-0 bg-red-500/20 z-30 flex items-center justify-center">
            <span className="text-xs font-bold text-red-700 bg-white/80 px-2 py-0.5 rounded-full">
              ROOM BLOCKED
            </span>
          </div>
        )}

        {/* Candidate interval */}
        {candidateStart !== null && candidateEnd !== null && candidateStart < candidateEnd && !blocked && (
          <div
            className="absolute top-1.5 bottom-1.5 rounded-md border-2 border-dashed border-slate-600 bg-slate-600/15 flex items-center justify-center z-15"
            style={{
              left: pct(candidateStart),
              width: pct(candidateEnd - candidateStart),
            }}
          >
            <span className="text-[9px] text-slate-700 font-bold whitespace-nowrap bg-white/70 px-1 rounded">
              {candidateEnd - candidateStart}m
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded bg-slate-400" />
          Existing booking
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded border-2 border-dashed border-slate-600 bg-slate-600/15" />
          Your request
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-0.5 h-3 bg-slate-500" />
          Current time
        </span>
      </div>
    </div>
  );
}
