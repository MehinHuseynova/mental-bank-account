import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useDayChange } from '@/features/entries/hooks/use-day-change';
import { firstDayOfYear, todayKey } from '@/lib/dates';
import { countEntries, countEntriesBetween, getEntry, type Entry } from '@/lib/storage/entries';

export type TodaySummary = {
  /** The moment the summary was read; Today's date and greeting come from it. */
  now: Date;
  /** Today's deposit, or null while today is still open. */
  todayEntry: Entry | null;
  /** Deposits this calendar year: the year brain's lights. */
  yearCount: number;
  /** Days with a deposit, ever. */
  totalCount: number;
  /** True if storage couldn't be read; the numbers above are then not real. */
  loadFailed: boolean;
};

/** Reads the numbers for Today. Never throws: a storage error sets `loadFailed`. */
function readTodaySummary(now: Date = new Date()): TodaySummary {
  return readSummaryFor(todayKey(now), now);
}

/** The numbers for the day `today` (a date key), read at `now`. Never throws. */
function readSummaryFor(today: string, now: Date): TodaySummary {
  try {
    return {
      now,
      todayEntry: getEntry(today),
      yearCount: countEntriesBetween(firstDayOfYear(today), today),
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
      totalCount: 0,
      loadFailed: true,
    };
  }
}

/**
 * The numbers on Today. Re-read whenever Today comes into focus (e.g. after the deposit
 * form closes) and when the app returns to the foreground (e.g. the next morning), so
 * a new deposit or a new day shows up without restarting the app. Also re-read right after
 * midnight while Today stays open.
 */
export function useTodaySummary(): TodaySummary {
  const [summary, setSummary] = useState(readTodaySummary);

  useFocusEffect(
    useCallback(() => {
      setSummary(readTodaySummary());
    }, []),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setSummary(readTodaySummary());
      }
    });
    return () => subscription.remove();
  }, []);

  // A screen left open past midnight would otherwise keep showing yesterday.
  useDayChange(() => setSummary(readTodaySummary()));

  return summary;
}

/**
 * The summary for one day (a date key), read once and never refreshed. For "Deposit
 * made": `day` is the key the deposit was saved under, so the numbers include it even if
 * the screen renders after midnight or after a timezone change, and a refresh at New
 * Year's midnight can't empty the brain it celebrates.
 */
export function useDaySummaryOnce(day: string): TodaySummary {
  const [summary] = useState(() => readSummaryFor(day, new Date()));
  return summary;
}
