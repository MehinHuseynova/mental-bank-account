import { useState } from 'react';

import {
  boostPool,
  pickBoostCards,
  pickNewBoostCards,
  type BoostCard,
} from '@/features/entries/boost';
import { todayKey } from '@/lib/dates';
import { listEntries, type Entry } from '@/lib/storage/entries';

type BoostData = {
  /** The deposits Boost picks from (see boostPool). */
  pool: Entry[];
  /** The balance: every deposit up to today. */
  totalCount: number;
  /** True if storage couldn't be read; there are then no cards. */
  loadFailed: boolean;
};

/** Reads the deposits once, when the screen opens. Never throws: an error sets `loadFailed`. */
function readBoost(): BoostData {
  const today = todayKey();
  try {
    const entries = listEntries(today);
    return { pool: boostPool(entries, today), totalCount: entries.length, loadFailed: false };
  } catch (error) {
    if (__DEV__) {
      console.warn('Reading deposits for Boost failed:', error);
    }
    return { pool: [], totalCount: 0, loadFailed: true };
  }
}

/** The Boost screen's data: three random cards, and `again` to shuffle new ones. */
export function useBoost() {
  const [data] = useState(readBoost);
  const [cards, setCards] = useState<BoostCard[]>(() => pickBoostCards(data.pool));

  const again = () => setCards((current) => pickNewBoostCards(data.pool, current));

  // With a single deposit there is only one possible set, so "again" would do nothing.
  const canShuffle = data.pool.length > 1;

  return { ...data, cards, again, canShuffle };
}
