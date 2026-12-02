import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { BRAIN_LIGHT_COUNT } from '@/assets/illustrations/brain-lights';
import { firstDayOfLastDays, todayKey } from '@/lib/dates';
import { countEntries, countEntriesBetween, getEntry } from '@/lib/storage/entries';

/**
 * Today's balance looks back this many days (today included): one day per light in the
 * brain, so the picture and the "N of the last 30 days" text always agree.
 */
export const SUMMARY_DAYS = BRAIN_LIGHT_COUNT;

export type TodaySummary = {
  /** The moment the summary was read; Today's date and greeting come from it. */
  now: Date;
  hasTodayDeposit: boolean;
  /** Days with a deposit in the last SUMMARY_DAYS days. */
  lastDaysCount: number;
  /** Days with a deposit, ever. */
  totalCount: number;
  /** True if storage couldn't be read; the numbers above are then not real. */
  loadFailed: boolean;
};

/** Reads the numbers for Today. Never throws: a storage error sets `loadFailed`. */
function readSummary(): TodaySummary {
  const now = new Date();
  const today = todayKey(now);
  try {
    return {
      now,
      hasTodayDeposit: getEntry(today) !== null,
      lastDaysCount: countEntriesBetween(firstDayOfLastDays(SUMMARY_DAYS, now), today),
      totalCount: countEntries(),
      loadFailed: false,
    };
  } catch (error) {
    if (__DEV__) {
      console.warn('Reading the Today summary failed:', error);
    }
    return { now, hasTodayDeposit: false, lastDaysCount: 0, totalCount: 0, loadFailed: true };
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
