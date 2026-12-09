import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useDayChange } from '@/features/entries/hooks/use-day-change';
import { todayKey } from '@/lib/dates';
import { listEntries, type Entry } from '@/lib/storage/entries';

export type DepositsData = {
  /** The moment the list was read; "today" on the Deposits tab comes from it. */
  now: Date;
  /** Every deposit up to today, newest day first (one dated after today waits for its day). */
  entries: Entry[];
  /** True if storage couldn't be read; `entries` is then empty, not real. */
  loadFailed: boolean;
};

/** Reads every deposit. Never throws: a storage error sets `loadFailed`. */
function readDeposits(): DepositsData {
  const now = new Date();
  try {
    return { now, entries: listEntries(todayKey(now)), loadFailed: false };
  } catch (error) {
    if (__DEV__) {
      console.warn('Reading the deposits failed:', error);
    }
    return { now, entries: [], loadFailed: true };
  }
}

/**
 * All deposits for the Deposits tab. Re-read whenever the tab comes into focus (e.g.
 * after today's deposit was saved) and when the app returns to the foreground (e.g. the
 * next morning), so new deposits and a new day show up without restarting the app. Also
 * re-read right after midnight while the tab stays open.
 */
export function useDeposits(): DepositsData {
  const [data, setData] = useState(readDeposits);

  useFocusEffect(
    useCallback(() => {
      setData(readDeposits());
    }, []),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setData(readDeposits());
      }
    });
    return () => subscription.remove();
  }, []);

  // A screen left open past midnight would otherwise keep showing yesterday.
  useDayChange(() => setData(readDeposits()));

  return data;
}
