export interface Booking {
  id: string;
  title: string;
  booker: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  type: string;
  blocked: boolean;
  blockedReason?: string;
  bookings: Booking[];
}

export const rooms: Room[] = [
  {
    id: 'room-101',
    name: 'Room 101',
    building: 'Engineering Block A',
    capacity: 30,
    type: 'Lecture Hall',
    blocked: false,
    bookings: [
      { id: 'b1', title: 'Intro to Algorithms', booker: 'Dr. Chen', start: 540, end: 630 },   // 09:00–10:30
      { id: 'b2', title: 'Data Structures Lab', booker: 'Prof. Smith', start: 720, end: 810 }, // 12:00–13:30
      { id: 'b3', title: 'Faculty Meeting', booker: 'Admin Office', start: 960, end: 1020 },  // 16:00–17:00
      { id: 'b4', title: 'Study Group', booker: 'Student Union', start: 1140, end: 1200 },    // 19:00–20:00
    ],
  },
  {
    id: 'room-102',
    name: 'Room 102',
    building: 'Engineering Block A',
    capacity: 20,
    type: 'Seminar Room',
    blocked: true,
    blockedReason: 'Under maintenance — HVAC repair scheduled.',
    bookings: [],
  },
];

export const CURRENT_TIME_MINUTES = 870; // 14:30 — fictional "current time"
