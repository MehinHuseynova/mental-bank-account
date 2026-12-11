/**
 * All date and time logic lives here (ARCHITECTURE §7). Framework-free, so it can be unit-tested.
 */

/** A time of day, always 24h internally: hour 0–23, minute 0–59. */
export type TimeOfDay = { hour: number; minute: number };

export type Meridiem = 'AM' | 'PM';

/** The time picker moves minutes in 5-minute steps. */
export const MINUTE_STEP = 5;

/** Modulo that stays positive for negative numbers (-1 mod 24 = 23, not -1). */
function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Moves the hour by `delta` and wraps around.
 * 24h: cycles 0–23. 12h: cycles 1–12 and never changes AM/PM, because AM/PM is its
 * own column (11 PM + 1 → 12 PM, 12 PM + 1 → 1 PM).
 */
export function stepHour(time: TimeOfDay, delta: number, uses24hourClock: boolean): TimeOfDay {
  if (uses24hourClock) {
    return { ...time, hour: wrap(time.hour + delta, 24) };
  }
  const pmOffset = time.hour >= 12 ? 12 : 0;
  return { ...time, hour: wrap(time.hour - pmOffset + delta, 12) + pmOffset };
}

/**
 * Moves the minute to the next (delta > 0) or previous (delta < 0) multiple of
 * MINUTE_STEP and wraps around (55 → 00). The hour does not change: each column is independent.
 * An off-step value (e.g. :32) snaps to :35 going up and :30 going down.
 */
export function stepMinute(time: TimeOfDay, delta: number): TimeOfDay {
  const steps = time.minute / MINUTE_STEP;
  const target = delta > 0 ? Math.floor(steps) + delta : Math.ceil(steps) + delta;
  return { ...time, minute: wrap(target * MINUTE_STEP, 60) };
}

/** Switches between AM and PM, keeping the same clock time (9:30 PM ↔ 9:30 AM). */
export function toggleMeridiem(time: TimeOfDay): TimeOfDay {
  return { ...time, hour: wrap(time.hour + 12, 24) };
}

/** The pieces a time display needs. `meridiem` is null on a 24h clock. */
export type TimeParts = { hour: string; minute: string; meridiem: Meridiem | null };

/** Splits a time for display: 21:30 → "9" "30" "PM" (12h) or "21" "30" (24h). */
export function getTimeParts(time: TimeOfDay, uses24hourClock: boolean): TimeParts {
  const minute = pad2(time.minute);
  if (uses24hourClock) {
    return { hour: pad2(time.hour), minute, meridiem: null };
  }
  return {
    hour: String(time.hour % 12 || 12),
    minute,
    meridiem: time.hour >= 12 ? 'PM' : 'AM',
  };
}

/** "9:30 PM" on a 12h clock, "21:30" on a 24h clock. */
export function formatTime(time: TimeOfDay, uses24hourClock: boolean): string {
  const { hour, minute, meridiem } = getTimeParts(time, uses24hourClock);
  return meridiem ? `${hour}:${minute} ${meridiem}` : `${hour}:${minute}`;
}

/** The local time of day of a moment, e.g. a saved `createdAt`: 21:41 → { hour: 21, minute: 41 }. */
export function toTimeOfDay(date: Date): TimeOfDay {
  return { hour: date.getHours(), minute: date.getMinutes() };
}

/**
 * The local calendar day of `date` as `YYYY-MM-DD`: the key that identifies a day (§7).
 * Uses the local getters on purpose. `toISOString()` would give the UTC day, which in
 * Germany is still yesterday between midnight and 01:00 (02:00 in summer).
 */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Today's date key. `now` is a parameter so tests can pick the moment. */
export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

/**
 * Milliseconds from `now` until the next local midnight (the start of tomorrow).
 * Built with the Date constructor (day + 1, 00:00), so month and year ends and
 * daylight-saving days (23 or 25 hours) come out right.
 */
export function msUntilNextMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return nextMidnight.getTime() - now.getTime();
}

/** True if both keys are the same day. */
export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

/** True if day `a` comes before day `b`. Keys sort like dates (`YYYY-MM-DD`), so string order works. */
export function isBeforeDay(a: string, b: string): boolean {
  return a < b;
}

/** True if day `a` comes after day `b`. */
export function isAfterDay(a: string, b: string): boolean {
  return a > b;
}

/** 21:30 → "21:30". The storage format for a time of day: always 24h `HH:mm`. */
export function toTimeKey(time: TimeOfDay): string {
  return `${pad2(time.hour)}:${pad2(time.minute)}`;
}

/** "21:30" → 21:30. Returns null for anything that isn't a valid 24h `HH:mm` time. */
export function parseTimeKey(key: string): TimeOfDay | null {
  const match = /^(\d{2}):(\d{2})$/.exec(key);
  if (!match) {
    return null;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) {
    return null;
  }
  return { hour, minute };
}

/**
 * "Friday, November 13". English (US) for now, to match the app's English text;
 * switch to the device language once German is added.
 */
export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

/** Part of the day, for the greeting on Today. */
export type GreetingPeriod = 'morning' | 'afternoon' | 'evening';

/**
 * Morning from 05:00, afternoon from 12:00, evening from 18:00. After midnight it stays
 * "evening" until 05:00: a deposit made at 00:30 is still part of the evening routine,
 * and "Good night" would sound like a goodbye.
 */
export function getGreetingPeriod(now: Date = new Date()): GreetingPeriod {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  if (hour >= 12 && hour < 18) {
    return 'afternoon';
  }
  return 'evening';
}

/** "2026-11-13" → that local day at 00:00. Expects a valid key (see toDateKey). */
export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** One day in a month calendar. */
export type CalendarDay = { key: string; day: number };

/**
 * The month of `date` as weeks, Monday first (§7). Every week has 7 slots: a day of the
 * month, or null for the empty slots before the 1st and after the last day.
 */
export function monthWeeks(date: Date): (CalendarDay | null)[][] {
  const year = date.getFullYear();
  const month = date.getMonth();
  // getDay() is 0 for Sunday; shift so Monday is 0 and Sunday is 6.
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;
  // Day 0 of the next month is the last day of this one.
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const slots: (CalendarDay | null)[] = Array.from({ length: leadingBlanks }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    slots.push({ key: toDateKey(new Date(year, month, day)), day });
  }
  while (slots.length % 7 !== 0) {
    slots.push(null);
  }

  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < slots.length; i += 7) {
    weeks.push(slots.slice(i, i + 7));
  }
  return weeks;
}

/** "November". English (US) for now, like formatLongDate. */
export function formatMonthName(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long' });
}

/** "Nov 13". English (US) for now, like formatLongDate. */
export function formatMonthDay(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** "Fri, Nov 13". English (US) for now, like formatLongDate. */
export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/**
 * The first day of the month `months` months after `date` (negative goes back).
 * Built with the Date constructor, which wraps the year (Jan − 1 → Dec of the year before).
 * Always the 1st, so moving on from Jan 31 never skips February.
 */
export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

/** True if month `a` comes before month `b` (the day of the month is ignored). */
export function isMonthBefore(a: Date, b: Date): boolean {
  return a.getFullYear() * 12 + a.getMonth() < b.getFullYear() * 12 + b.getMonth();
}

/** True if the date key (`YYYY-MM-DD`) is a day in the month of `month`. */
export function isDayInMonth(key: string, month: Date): boolean {
  return key.startsWith(`${month.getFullYear()}-${pad2(month.getMonth() + 1)}-`);
}

/** "December 2026". English (US) for now, like formatLongDate. */
export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * The reminder moments for the next `days` days at `time`, starting with today: one per
 * day, soonest first. Skips moments that are already past, and today's when
 * `skipToday` is true (today's deposit is made). Built with the Date constructor, so
 * month ends and clock-change days get the right local time.
 */
export function reminderMoments(
  now: Date,
  time: TimeOfDay,
  days: number,
  skipToday: boolean,
): Date[] {
  const moments: Date[] = [];
  for (let i = 0; i < days; i++) {
    if (i === 0 && skipToday) {
      continue;
    }
    const at = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + i,
      time.hour,
      time.minute,
    );
    if (at.getTime() > now.getTime()) {
      moments.push(at);
    }
  }
  return moments;
}

/** True if `date` falls on the local day after `now`. */
export function isTomorrow(date: Date, now: Date = new Date()): boolean {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return toDateKey(date) === toDateKey(tomorrow);
}
