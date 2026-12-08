import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { todayKey, yearRange } from '@/lib/dates';
import { countEntries, countEntriesBetween, getEntry, type Entry } from '@/lib/storage/entries';

export type TodaySummary = {
  /** The moment the summary was read; Today's date and greeting come from it. */
  now: Date;
  /** Today's deposit, or null while today is still open. */
  todayEntry: Entry | null;
  /** Deposits this calendar year: the year brain's lights. */
  yearCount: number;
  /** Last calendar year and its deposits, for the "new year, fresh brain" note. */
  lastYear: { year: number; count: number };
  /** Days with a deposit, ever. */
  totalCount: number;
  /** True if storage couldn't be read; the numbers above are then not real. */
  loadFailed: boolean;
};

/** Reads the numbers for Today. Never throws: a storage error sets `loadFailed`. */
function readSummary(): TodaySummary {
  const now = new Date();
  const today = todayKey(now);
  const year = now.getFullYear();
  const previous = yearRange(year - 1);
  try {
    return {
      now,
      todayEntry: getEntry(today),
      yearCount: countEntriesBetween(yearRange(year).first, today),
      lastYear: { year: year - 1, count: countEntriesBetween(previous.first, previous.last) },
      totalCount: countEntries(today),
      loadFailed: false,
    };
  } catch (error) {
    if (__DEV__) {
      console.warn('Reading the Today summary failed:', error);
    }
    return {
      now,
      todayEntry: null,
      yearCount: 0,
      lastYear: { year: year - 1, count: 0 },
      totalCount: 0,
      loadFailed: true,
    };
  }
}

/**
 * The numbers on Today. Re-read whenever Today comes into focus (e.g. after the deposit
 * form closes) and when the app returns to the foreground (e.g. the next morning), so
 * a new deposit or a new day shows up without restarting the app.
 */
export function useTodaySummary(): TodaySummary {
  const [summary, setSummary] = useState(readSummary);

  useFocusEffect(
    useCallback(() => {
      setSummary(readSummary());
    }, []),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setSummary(readSummary());
      }
    });
    return () => subscription.remove();
  }, []);

  return summary;
}
