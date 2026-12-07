import { isBeforeDay } from '@/lib/dates';
import type { Entry } from '@/lib/storage/entries';

export const BOOST_FIELDS = ['effort', 'success', 'progress'] as const;
export type BoostField = (typeof BOOST_FIELDS)[number];

/** One card on the Boost screen: a single E, S or P text and the day it was deposited. */
export type BoostCard = { field: BoostField; date: string; text: string };

/**
 * The deposits Boost picks from: earlier days only. Today's deposit counts only while
 * it's the user's very first one, so a new user still sees something on day one.
 */
export function boostPool(entries: readonly Entry[], today: string): Entry[] {
  const earlier = entries.filter((entry) => isBeforeDay(entry.date, today));
  return earlier.length > 0 ? earlier : [...entries];
}

/** A random index from 0 to length − 1. `random` returns [0, 1), like Math.random. */
function randomIndex(length: number, random: () => number): number {
  return Math.floor(random() * length);
}

/**
 * One Effort, one Success and one Progress card, each from a random day of `pool`.
 * Uses three different days when the pool has at least three, so the cards feel varied.
 * Empty pool → no cards.
 */
export function pickBoostCards(
  pool: readonly Entry[],
  random: () => number = Math.random,
): BoostCard[] {
  if (pool.length === 0) {
    return [];
  }
  const unused = [...pool];
  return BOOST_FIELDS.map((field) => {
    // Take each day out once used, until there are no unused days left.
    const source = unused.length > 0 ? unused : pool;
    const index = randomIndex(source.length, random);
    const entry = source[index];
    if (source === unused) {
      unused.splice(index, 1);
    }
    return { field, date: entry.date, text: entry[field] };
  });
}

function sameCards(a: readonly BoostCard[], b: readonly BoostCard[]): boolean {
  return a.length === b.length && a.every((card, i) => card.date === b[i].date);
}

/**
 * New cards for "Boost me again": a few tries to get a different set than `current`.
 * With a single deposit there is only one possible set, so it stays the same.
 */
export function pickNewBoostCards(
  pool: readonly Entry[],
  current: readonly BoostCard[],
  random: () => number = Math.random,
): BoostCard[] {
  let next = pickBoostCards(pool, random);
  for (let attempt = 0; attempt < 5 && pool.length > 1 && sameCards(next, current); attempt++) {
    next = pickBoostCards(pool, random);
  }
  return next;
}
