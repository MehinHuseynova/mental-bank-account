import {
  countMonthDeposits,
  getDayState,
  getMonthNavigation,
  type CalendarContext,
} from '@/features/entries/calendar';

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

describe('countMonthDeposits', () => {
  const dates = ['2026-10-18', '2026-11-30', '2026-12-01', '2026-12-04', '2026-12-07'];

  test('counts only the days in that month', () => {
    expect(countMonthDeposits(dates, new Date(2026, 10, 1), '2026-12-06')).toBe(1);
    expect(countMonthDeposits(dates, new Date(2026, 8, 1), '2026-12-06')).toBe(0);
  });

  test('a deposit dated after today (timezone change) does not count yet', () => {
    expect(countMonthDeposits(dates, new Date(2026, 11, 1), '2026-12-06')).toBe(2);
  });
});

describe('getMonthNavigation', () => {
  const now = new Date(2026, 11, 6);

  test('current month: back works, forward does not (no future months)', () => {
    expect(getMonthNavigation(new Date(2026, 11, 1), '2026-10-18', now)).toEqual({
      canGoBack: true,
      canGoForward: false,
    });
  });

  test('month of the first deposit: back stops there', () => {
    expect(getMonthNavigation(new Date(2026, 9, 1), '2026-10-18', now)).toEqual({
      canGoBack: false,
      canGoForward: true,
    });
  });

  test('works across a year change', () => {
    expect(getMonthNavigation(new Date(2027, 0, 1), '2026-12-31', new Date(2027, 1, 3))).toEqual({
      canGoBack: true,
      canGoForward: true,
    });
  });

  test('no deposits yet: neither arrow works', () => {
    expect(getMonthNavigation(new Date(2026, 11, 1), null, now)).toEqual({
      canGoBack: false,
      canGoForward: false,
    });
  });
});
