import { isAfterDay, isBeforeDay, isMonthBefore, isSameDay, parseDateKey } from '@/lib/dates';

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
 * Future comes first: later days are never marked, even if a deposit exists for them.
 * (Storage leaves out deposits dated after today anyway; this keeps the rule here too.)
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
