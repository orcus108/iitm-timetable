
import { SlotMapping } from './types';

// Standard distinct colors for course blocks (accessible on white/light backgrounds)
export const COLORS = [
  '#DBEAFE', // blue-100
  '#FEE2E2', // red-100
  '#FEF3C7', // amber-100
  '#DCFCE7', // green-100
  '#F3E8FF', // purple-100
  '#FFEDD5', // orange-100
  '#E0F2FE', // sky-100
  '#CCFBF1', // teal-100
  '#EDE9FE', // violet-100
  '#FCE7F3', // pink-100
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

// Explicit buckets for grid tracks
export const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:30', '17:00'
];

export const FIRST_YEAR_SLOTS: SlotMapping = {
  'A1': [ { day: 'Mon', start: '08:00', end: '08:50' }, { day: 'Thu', start: '11:00', end: '11:50' }, { day: 'Fri', start: '10:00', end: '10:50' } ],
  'B1': [ { day: 'Mon', start: '09:00', end: '09:50' }, { day: 'Tue', start: '08:00', end: '08:50' }, { day: 'Fri', start: '11:00', end: '11:50' } ],
  'C1': [ { day: 'Mon', start: '10:00', end: '10:50' }, { day: 'Tue', start: '09:00', end: '09:50' }, { day: 'Wed', start: '08:00', end: '08:50' } ],
  'D1': [ { day: 'Mon', start: '11:00', end: '11:50' }, { day: 'Tue', start: '10:00', end: '10:50' }, { day: 'Wed', start: '09:00', end: '09:50' } ],
  'E1': [ { day: 'Tue', start: '11:00', end: '11:50' }, { day: 'Wed', start: '10:00', end: '10:50' }, { day: 'Thu', start: '08:00', end: '08:50' } ],
  'F1': [ { day: 'Wed', start: '11:00', end: '11:50' }, { day: 'Thu', start: '09:00', end: '09:50' }, { day: 'Fri', start: '08:00', end: '08:50' } ],
  'G1': [ { day: 'Thu', start: '10:00', end: '10:50' }, { day: 'Fri', start: '09:00', end: '09:50' } ],
  'A2': [ { day: 'Tue', start: '13:00', end: '13:50' }, { day: 'Thu', start: '16:00', end: '16:50' }, { day: 'Fri', start: '15:00', end: '15:50' } ],
  'B2': [ { day: 'Mon', start: '14:00', end: '14:50' }, { day: 'Wed', start: '13:00', end: '13:50' }, { day: 'Fri', start: '16:00', end: '16:50' } ],
  'C2': [ { day: 'Mon', start: '16:00', end: '16:50' }, { day: 'Tue', start: '14:00', end: '14:50' }, { day: 'Fri', start: '13:00', end: '13:50' } ],
  'D2': [ { day: 'Tue', start: '15:00', end: '15:50' }, { day: 'Wed', start: '14:00', end: '14:50' }, { day: 'Thu', start: '13:00', end: '13:50' } ],
  'E2': [ { day: 'Mon', start: '15:00', end: '15:50' }, { day: 'Tue', start: '16:00', end: '16:50' }, { day: 'Wed', start: '15:00', end: '15:50' } ],
  'F2': [ { day: 'Wed', start: '16:00', end: '16:50' }, { day: 'Thu', start: '14:00', end: '14:50' }, { day: 'Fri', start: '14:00', end: '14:50' } ],
  'G2': [ { day: 'Mon', start: '13:00', end: '13:50' }, { day: 'Thu', start: '15:00', end: '15:50' } ],
  'P': [ { day: 'Mon', start: '14:00', end: '16:50' } ],
  'Q': [ { day: 'Tue', start: '14:00', end: '16:50' } ],
  'R': [ { day: 'Wed', start: '14:00', end: '16:50' } ],
  'S': [ { day: 'Thu', start: '14:00', end: '16:50' } ],
  'T': [ { day: 'Fri', start: '14:00', end: '16:50' } ],
};

export const NON_FIRST_YEAR_SLOTS: SlotMapping = {
  // Common Theory Slots
  'A': [ { day: 'Mon', start: '08:00', end: '08:50' }, { day: 'Tue', start: '13:00', end: '13:50' }, { day: 'Thu', start: '11:00', end: '11:50' }, { day: 'Fri', start: '10:00', end: '10:50' } ],
  'B': [ { day: 'Mon', start: '09:00', end: '09:50' }, { day: 'Tue', start: '08:00', end: '08:50' }, { day: 'Wed', start: '13:00', end: '13:50' }, { day: 'Fri', start: '11:00', end: '11:50' } ],
  'C': [ { day: 'Mon', start: '10:00', end: '10:50' }, { day: 'Tue', start: '09:00', end: '09:50' }, { day: 'Wed', start: '08:00', end: '08:50' }, { day: 'Fri', start: '13:00', end: '13:50' } ],
  'D': [ { day: 'Mon', start: '11:00', end: '11:50' }, { day: 'Tue', start: '10:00', end: '10:50' }, { day: 'Wed', start: '09:00', end: '09:50' }, { day: 'Thu', start: '13:00', end: '13:50' } ],
  
  // Evening Theory Slots (Fixed to 17:00 as per screenshot)
  'E': [ { day: 'Tue', start: '11:00', end: '11:50' }, { day: 'Wed', start: '10:00', end: '10:50' }, { day: 'Thu', start: '08:00', end: '08:50' }, { day: 'Fri', start: '17:00', end: '17:50' } ],
  'F': [ { day: 'Wed', start: '11:00', end: '11:50' }, { day: 'Thu', start: '09:00', end: '09:50' }, { day: 'Fri', start: '08:00', end: '08:50' }, { day: 'Tue', start: '17:00', end: '17:50' } ],
  'G': [ { day: 'Thu', start: '10:00', end: '10:50' }, { day: 'Fri', start: '09:00', end: '09:50' }, { day: 'Mon', start: '13:00', end: '13:50' }, { day: 'Wed', start: '17:00', end: '17:50' } ],
  
  // Specific Theory Slots H-M (Mapped to afternoon/evening segments)
  'H': [ { day: 'Mon', start: '14:00', end: '15:15' }, { day: 'Tue', start: '15:30', end: '16:45' }, { day: 'Thu', start: '17:00', end: '17:50' } ],
  'J': [ { day: 'Mon', start: '17:00', end: '17:50' }, { day: 'Wed', start: '14:00', end: '15:15' }, { day: 'Thu', start: '15:30', end: '16:45' } ],
  'K': [ { day: 'Wed', start: '15:30', end: '16:45' }, { day: 'Fri', start: '14:00', end: '15:15' } ],
  'L': [ { day: 'Thu', start: '14:00', end: '15:15' }, { day: 'Fri', start: '15:30', end: '16:45' } ],
  'M': [ { day: 'Mon', start: '15:30', end: '16:45' }, { day: 'Tue', start: '14:00', end: '15:15' } ],

  // Common Lab Slots (Spanning multiple tracks)
  'P': [ { day: 'Mon', start: '14:00', end: '16:50' } ],
  'Q': [ { day: 'Tue', start: '14:00', end: '16:50' } ],
  'R': [ { day: 'Wed', start: '14:00', end: '16:50' } ],
  'S': [ { day: 'Thu', start: '14:00', end: '16:50' } ],
  'T': [ { day: 'Fri', start: '14:00', end: '16:50' } ],
};
