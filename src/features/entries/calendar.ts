import {
  isAfterDay,
  isBeforeDay,
  isDayInMonth,
  isMonthBefore,
  isSameDay,
  parseDateKey,
} from '@/lib/dates';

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

/** How many deposits a month has. A deposit dated after today (timezone change) doesn't count yet. */
export function countMonthDeposits(dates: readonly string[], month: Date, today: string): number {
  return dates.filter((key) => isDayInMonth(key, month) && !isAfterDay(key, today)).length;
}

/**
 * Whether the calendar's arrows work for `month`: back as far as the month of the first
 * deposit, forward up to the current month (no future months). Without deposits, neither.
 */
export function getMonthNavigation(
  month: Date,
  firstDepositDay: string | null,
  now: Date,
): { canGoBack: boolean; canGoForward: boolean } {
  return {
    canGoBack: firstDepositDay !== null && isMonthBefore(parseDateKey(firstDepositDay), month),
    canGoForward: isMonthBefore(month, now),
  };
}
