import { getDayState, summarizeMonth, type CalendarContext } from '@/features/entries/calendar';
import { monthWeeks, type CalendarDay } from '@/lib/dates';

const context = (deposited: string[], today = '2026-11-13'): CalendarContext => ({
  today,
  depositedDays: new Set(deposited),
  firstDepositDay: deposited.length > 0 ? [...deposited].sort()[0] : null,
});

describe('getDayState', () => {
  const ctx = context(['2026-11-02', '2026-11-05', '2026-11-13']);

  test.each([
    ['2026-11-01', 'beforeStart'],
    ['2026-11-02', 'deposited'],
    ['2026-11-04', 'missed'],
    ['2026-11-13', 'deposited'],
    ['2026-11-14', 'future'],
  ])('%s is %s', (key, state) => {
    expect(getDayState(key, ctx)).toBe(state);
  });

  test('today without a deposit is open, not missed', () => {
    expect(getDayState('2026-11-13', context(['2026-11-02']))).toBe('open');
  });

  test('a deposit dated after today (earlier timezone) shows as future', () => {
    expect(getDayState('2026-11-14', context(['2026-11-14'], '2026-11-13'))).toBe('future');
  });

  test('with no deposits at all, past days are neutral', () => {
    expect(getDayState('2026-11-10', context([]))).toBe('beforeStart');
  });
});

describe('summarizeMonth', () => {
  const november: CalendarDay[] = monthWeeks(new Date(2026, 10, 13))
    .flat()
    .filter((day): day is CalendarDay => day !== null);

  test('the design: 11 of 13 days (missed the 4th and 11th)', () => {
    const deposited = [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13].map(
      (day) => `2026-11-${String(day).padStart(2, '0')}`,
    );
    expect(summarizeMonth(november, context(deposited))).toEqual({ deposited: 11, counted: 13 });
  });

  test('today, still open, does not count yet', () => {
    expect(summarizeMonth(november, context(['2026-11-12']))).toEqual({
      deposited: 1,
      counted: 1,
    });
  });

  test('counting starts at the first deposit', () => {
    // First deposit on the 10th: the 1st–9th don't count; the 11th is missed.
    expect(summarizeMonth(november, context(['2026-11-10', '2026-11-12']))).toEqual({
      deposited: 2,
      counted: 3,
    });
  });

  test('a deposit dated after today (timezone change) is not counted', () => {
    expect(summarizeMonth(november, context(['2026-11-12', '2026-11-14']))).toEqual({
      deposited: 1,
      counted: 1,
    });
  });

  test('nothing to count without deposits', () => {
    expect(summarizeMonth(november, context([]))).toEqual({ deposited: 0, counted: 0 });
  });
});
