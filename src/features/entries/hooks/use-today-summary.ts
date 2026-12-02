import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { firstDayOfLastDays, todayKey } from '@/lib/dates';
import { countEntries, getEntry } from '@/lib/storage/entries';

/** Today's balance looks back this many days (today included). */
export const SUMMARY_DAYS = 30;

export type TodaySummary = {
  /** The moment the summary was read; Today's date and greeting come from it. */
  now: Date;
  hasTodayDeposit: boolean;
  /** Days with a deposit in the last SUMMARY_DAYS days. */
  lastDaysCount: number;
  /** Days with a deposit, ever. */
  totalCount: number;
};

/** Reads the numbers for Today. Never throws: a storage error shows as zeros, not a crash. */
function readSummary(): TodaySummary {
  const now = new Date();
  try {
    return {
      now,
      hasTodayDeposit: getEntry(todayKey(now)) !== null,
      lastDaysCount: countEntries(firstDayOfLastDays(SUMMARY_DAYS, now)),
      totalCount: countEntries(),
    };
  } catch (error) {
    if (__DEV__) {
      console.warn('Reading the Today summary failed:', error);
    }
    return { now, hasTodayDeposit: false, lastDaysCount: 0, totalCount: 0 };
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
