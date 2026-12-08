import { boostPool, pickBoostCards, pickNewBoostCards } from '@/features/entries/boost';
import type { Entry } from '@/lib/storage/entries';

const entry = (date: string): Entry => ({
  date,
  effort: `effort ${date}`,
  success: `success ${date}`,
  progress: `progress ${date}`,
  createdAt: `${date}T20:00:00.000Z`,
  updatedAt: `${date}T20:00:00.000Z`,
});

/** A fake Math.random that returns the given values in turn (then repeats them). */
const sequence = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('boostPool', () => {
  const today = '2026-12-07';

  test('uses earlier days and leaves out today', () => {
    const pool = boostPool([entry('2026-12-07'), entry('2026-12-04'), entry('2026-12-02')], today);
    expect(pool.map((e) => e.date)).toEqual(['2026-12-04', '2026-12-02']);
  });

  test("today's deposit counts while it is the very first one", () => {
    expect(boostPool([entry('2026-12-07')], today).map((e) => e.date)).toEqual(['2026-12-07']);
  });

  test('empty without deposits', () => {
    expect(boostPool([], today)).toEqual([]);
  });
});

describe('pickBoostCards', () => {
  test('one Effort, one Success, one Progress, in that order', () => {
    const cards = pickBoostCards([entry('2026-12-01')], sequence(0));
    expect(cards).toEqual([
      { field: 'effort', date: '2026-12-01', text: 'effort 2026-12-01' },
      { field: 'success', date: '2026-12-01', text: 'success 2026-12-01' },
      { field: 'progress', date: '2026-12-01', text: 'progress 2026-12-01' },
    ]);
  });

  test('three different days when there are at least three', () => {
    const pool = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map(entry);
    // Always picking index 0 would repeat a day if used days weren't taken out.
    const dates = pickBoostCards(pool, sequence(0)).map((card) => card.date);
    expect(new Set(dates).size).toBe(3);
  });

  test('with two days, the third card reuses one of them', () => {
    const pool = ['2026-12-01', '2026-12-02'].map(entry);
    const cards = pickBoostCards(pool, sequence(0.9));
    expect(cards).toHaveLength(3);
    expect(new Set(cards.map((card) => card.date)).size).toBe(2);
  });

  test('no cards without deposits', () => {
    expect(pickBoostCards([])).toEqual([]);
  });
});

describe('pickNewBoostCards', () => {
  test('tries again when it would show the same cards', () => {
    const pool = ['2026-12-01', '2026-12-02', '2026-12-03'].map(entry);
    const current = pickBoostCards(pool, sequence(0));
    // First try repeats the current set (0, 0, 0), the second one differs (0.9 …).
    const next = pickNewBoostCards(pool, current, sequence(0, 0, 0, 0.9, 0.9, 0.9));
    expect(next.map((card) => card.date)).not.toEqual(current.map((card) => card.date));
  });

  test('with a single deposit the set stays the same', () => {
    const pool = [entry('2026-12-01')];
    const current = pickBoostCards(pool);
    expect(pickNewBoostCards(pool, current)).toEqual(current);
  });
});
