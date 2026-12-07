import { getDatabase } from '@/lib/storage/database';
import {
  countEntries,
  countEntriesBetween,
  EntryLockedError,
  getEntry,
  listEntries,
  saveEntry,
} from '@/lib/storage/entries';

jest.mock('expo-sqlite', () => jest.requireActual('@/lib/storage/testing/fake-expo-sqlite'));

/** A local moment: month is 1–12 here (unlike `new Date`, where it is 0–11). */
const at = (year: number, month: number, day: number, hour = 21, minute = 0) =>
  new Date(year, month - 1, day, hour, minute);

const texts = (word: string) => ({
  effort: `${word} effort`,
  success: `${word} success`,
  progress: `${word} progress`,
});

beforeEach(() => {
  getDatabase().execSync('DELETE FROM entries');
});

describe('saveEntry', () => {
  test("creates today's deposit", () => {
    const now = at(2026, 11, 25);
    const saved = saveEntry('2026-11-25', texts('first'), now);

    expect(saved).toEqual({
      date: '2026-11-25',
      ...texts('first'),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    expect(getEntry('2026-11-25')).toEqual(saved);
  });

  test('saving twice on the same day updates the one deposit and keeps createdAt', () => {
    const morning = at(2026, 11, 25, 9);
    const evening = at(2026, 11, 25, 22);
    saveEntry('2026-11-25', texts('first'), morning);
    const updated = saveEntry('2026-11-25', texts('second'), evening);

    expect(updated).toMatchObject({
      ...texts('second'),
      createdAt: morning.toISOString(),
      updatedAt: evening.toISOString(),
    });
    expect(listEntries('2026-11-25')).toHaveLength(1);
  });

  test("refuses a past day and leaves that day's deposit unchanged", () => {
    const yesterday = saveEntry('2026-11-24', texts('old'), at(2026, 11, 24));

    expect(() => saveEntry('2026-11-24', texts('changed'), at(2026, 11, 25))).toThrow(
      EntryLockedError,
    );
    expect(getEntry('2026-11-24')).toEqual(yesterday);
  });

  test('refuses to fill in a missed day later', () => {
    expect(() => saveEntry('2026-11-23', texts('late'), at(2026, 11, 25))).toThrow(
      EntryLockedError,
    );
    expect(getEntry('2026-11-23')).toBeNull();
  });

  test('refuses a future day', () => {
    expect(() => saveEntry('2026-11-26', texts('early'), at(2026, 11, 25))).toThrow(
      EntryLockedError,
    );
  });

  test('refuses when the day changes while typing (opened 23:58, saved 00:01)', () => {
    const openedFor = '2026-11-25';
    expect(() => saveEntry(openedFor, texts('late night'), at(2026, 11, 26, 0, 1))).toThrow(
      EntryLockedError,
    );
    expect(listEntries('2026-11-26')).toEqual([]);
  });

  test('stores text with quotes and line breaks exactly', () => {
    const tricky = { effort: `It's "done"`, success: 'line 1\nline 2', progress: '; DROP TABLE' };
    saveEntry('2026-11-25', tricky, at(2026, 11, 25));

    expect(getEntry('2026-11-25')).toMatchObject(tricky);
  });
});

describe('getEntry', () => {
  test('returns null for a day without a deposit', () => {
    expect(getEntry('2026-11-25')).toBeNull();
  });
});

describe('listEntries', () => {
  test('is empty before the first deposit', () => {
    expect(listEntries('2026-11-25')).toEqual([]);
  });

  test('lists the newest day first, skipping missed days', () => {
    saveEntry('2026-11-20', texts('a'), at(2026, 11, 20));
    saveEntry('2026-11-25', texts('c'), at(2026, 11, 25));
    saveEntry('2026-11-22', texts('b'), at(2026, 11, 22));

    expect(listEntries('2026-11-25').map((entry) => entry.date)).toEqual([
      '2026-11-25',
      '2026-11-22',
      '2026-11-20',
    ]);
  });

  test('sorts correctly across a year boundary', () => {
    saveEntry('2026-12-31', texts('old year'), at(2026, 12, 31));
    saveEntry('2027-01-01', texts('new year'), at(2027, 1, 1));

    expect(listEntries('2027-01-01').map((entry) => entry.date)).toEqual([
      '2027-01-01',
      '2026-12-31',
    ]);
  });

  test('leaves out a deposit dated after today (moved to an earlier timezone)', () => {
    saveEntry('2026-11-24', texts('yesterday'), at(2026, 11, 24));
    saveEntry('2026-11-25', texts('tomorrow here'), at(2026, 11, 25));

    expect(listEntries('2026-11-24').map((entry) => entry.date)).toEqual(['2026-11-24']);
  });
});

describe('countEntries', () => {
  test('0 when there are no deposits', () => {
    expect(countEntries('2026-11-30')).toBe(0);
  });

  test('counts every day with a deposit', () => {
    saveEntry('2026-10-31', texts('before'), at(2026, 10, 31));
    saveEntry('2026-11-01', texts('first day'), at(2026, 11, 1));
    saveEntry('2026-11-30', texts('today'), at(2026, 11, 30));

    expect(countEntries('2026-11-30')).toBe(3);
  });

  test('editing today does not count twice', () => {
    saveEntry('2026-11-30', texts('first'), at(2026, 11, 30, 9));
    saveEntry('2026-11-30', texts('second'), at(2026, 11, 30, 22));

    expect(countEntries('2026-11-30')).toBe(1);
  });

  test('a deposit dated after today does not count yet', () => {
    saveEntry('2026-11-29', texts('yesterday'), at(2026, 11, 29));
    saveEntry('2026-11-30', texts('tomorrow here'), at(2026, 11, 30));

    expect(countEntries('2026-11-29')).toBe(1);
  });
});

describe('countEntriesBetween', () => {
  test('0 when there are no deposits', () => {
    expect(countEntriesBetween('2026-11-01', '2026-11-30')).toBe(0);
  });

  test('counts only days in the range, both ends included', () => {
    saveEntry('2026-10-31', texts('before'), at(2026, 10, 31));
    saveEntry('2026-11-01', texts('first day'), at(2026, 11, 1));
    saveEntry('2026-11-30', texts('last day'), at(2026, 11, 30));
    saveEntry('2026-12-01', texts('after'), at(2026, 12, 1));

    expect(countEntriesBetween('2026-11-01', '2026-11-30')).toBe(2);
    expect(countEntriesBetween('2026-12-02', '2026-12-31')).toBe(0);
  });

  test('a deposit dated after today (earlier timezone) is not counted', () => {
    // Saved on Dec 3 in Tokyo; in New York it is still Dec 2.
    saveEntry('2026-12-03', texts('tokyo'), at(2026, 12, 3));

    expect(countEntriesBetween('2026-11-03', '2026-12-02')).toBe(0);
  });
});
