import { useEffect, useRef } from 'react';
import { AppState, type NativeEventSubscription } from 'react-native';

import { msUntilNextMidnight } from '@/lib/dates';

/**
 * Fire a moment after midnight rather than exactly on it, so "today" has surely changed
 * when the screens re-read (a timer can run a few milliseconds early).
 */
const AFTER_MIDNIGHT_MS = 1000;

/**
 * One shared timer for every screen that uses useDayChange (ARCHITECTURE §7: "the day
 * changing at midnight while the app is open"). It's a single setTimeout to the next
 * midnight, not polling: nothing runs until it fires, once a day.
 */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;
let appState: NativeEventSubscription | null = null;

function schedule() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
  if (listeners.size === 0) {
    return;
  }
  timer = setTimeout(() => {
    timer = null;
    listeners.forEach((listener) => listener());
    schedule();
  }, msUntilNextMidnight() + AFTER_MIDNIGHT_MS);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (appState === null) {
    // iOS pauses JS timers in the background, and the clock or timezone may have changed
    // meanwhile, so aim the timer again whenever the app comes back.
    appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        schedule();
      }
    });
  }
  schedule();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      appState?.remove();
      appState = null;
    }
    schedule();
  };
}

/**
 * Calls `onNewDay` right after each local midnight while the screen is mounted, so a
 * screen left open overnight shows the new day without a tab switch.
 */
export function useDayChange(onNewDay: () => void) {
  // The latest callback, so the subscription doesn't have to change when it does.
  const onNewDayRef = useRef(onNewDay);
  useEffect(() => {
    onNewDayRef.current = onNewDay;
  });

  useEffect(() => subscribe(() => onNewDayRef.current()), []);
}
