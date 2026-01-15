
export type YearMode = 'FirstYear' | 'NonFirstYear';

export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface SlotInstance {
  day: Day;
  start: string; // HH:mm format
  end: string;   // HH:mm format
}

export interface Course {
  id: string;
  name: string;
  slots: string[];
  color: string;
}

export interface SlotMapping {
  [slotName: string]: SlotInstance[];
}

export interface TimetableEntry {
  course: Course;
  slot: string;
  instance: SlotInstance;
}

export interface Clash {
  day: Day;
  time: string;
  courses: string[];
}
