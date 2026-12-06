import { isAfterDay, isBeforeDay, isSameDay, type CalendarDay } from '@/lib/dates';

/**
 * How a day looks in the Deposits calendar:
 * - `deposited`: has a deposit
 * - `missed`: a past day without one ("Nothing deposited")
 * - `open`: today, not deposited yet
 * - `future`: later this month
 * - `beforeStart`: before the user's first deposit. Shown neutral, not as missed, so
 *   someone who starts on the 20th doesn't see 19 missed days.
 */
export type DayState = 'deposited' | 'missed' | 'open' | 'future' | 'beforeStart';

export type CalendarContext = {
  /** Today's date key. */
  today: string;
  /** Date keys that have a deposit. */
  depositedDays: ReadonlySet<string>;
  /** Date key of the first deposit ever, or null if there is none yet. */
  firstDepositDay: string | null;
};

/**
 * Future comes first: a deposit dated after today (after moving to an earlier timezone)
 * shows as a future day, so the calendar agrees with summarizeMonth, which doesn't count it.
 */
export function getDayState(key: string, context: CalendarContext): DayState {
  if (isAfterDay(key, context.today)) {
    return 'future';
  }
  if (context.depositedDays.has(key)) {
    return 'deposited';
  }
  if (isSameDay(key, context.today)) {
    return 'open';
  }
  if (context.firstDepositDay === null || isBeforeDay(key, context.firstDepositDay)) {
    return 'beforeStart';
  }
  return 'missed';
}

/**
 * The "11 of 13 days" numbers for a month: deposited days, out of the days that count
 * (deposited or missed). Today counts only once deposited, so an open evening isn't a
 * miss yet; days before the first deposit and future days don't count.
 */
export function summarizeMonth(
  days: readonly CalendarDay[],
  context: CalendarContext,
): { deposited: number; counted: number } {
  let deposited = 0;
  let counted = 0;
  for (const { key } of days) {
    const state = getDayState(key, context);
    if (state === 'deposited') {
      deposited++;
      counted++;
    } else if (state === 'missed') {
      counted++;
    }
  }
  return { deposited, counted };
}
