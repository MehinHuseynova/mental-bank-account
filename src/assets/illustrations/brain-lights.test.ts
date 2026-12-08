import { BRAIN_LIGHT_COUNT, splitSpots } from '@/assets/illustrations/brain-lights';

describe('splitSpots', () => {
  test('lights fill from the bottom row up, left to right', () => {
    const { lit } = splitSpots(5);
    // The bottom row (cy 110) has 4 spots; the 5th light starts the row above (cy 92).
    expect(lit).toEqual([
      [62, 110],
      [86, 110],
      [120, 110],
      [144, 110],
      [40, 92],
    ]);
  });

  test('lit + empty always covers all 30 spots', () => {
    for (const count of [0, 1, 15, 30]) {
      const { lit, empty } = splitSpots(count);
      expect(lit).toHaveLength(count);
      expect(lit.length + empty.length).toBe(BRAIN_LIGHT_COUNT);
    }
  });

  test('a full brain lights the top row last', () => {
    const { lit } = splitSpots(BRAIN_LIGHT_COUNT);
    expect(lit.at(-1)).toEqual([156, 32]);
  });

  test("without a count it keeps the design's pattern (onboarding)", () => {
    const { lit, empty } = splitSpots();
    expect(lit).toHaveLength(24);
    expect(empty).toContainEqual([132, 32]);
  });
});
