import { useState } from 'react';

import { todayKey } from '@/lib/dates';
import { getEntry, saveEntry, type Entry, type EspTexts } from '@/lib/storage/entries';

type InitialLoad = { entry: Entry | null; loadFailed: boolean };

/** Reads today's entry once. Runs during render, so it must not throw (that would crash the screen). */
function loadEntry(date: string): InitialLoad {
  try {
    return { entry: getEntry(date), loadFailed: false };
  } catch (error) {
    if (__DEV__) {
      console.warn('Loading the deposit failed:', error);
    }
    return { entry: null, loadFailed: true };
  }
}

/**
 * Today's deposit (or null) plus `save`. The day (`date`, a date key) is fixed when the hook first runs
 * (when the form opens). If midnight passes while the user types, `save` throws
 * `EntryLockedError` instead of filing the texts under the new day.
 *
 * `loadFailed` is true if the database couldn't be read when the form opened.
 */
export function useTodayEntry() {
  const [openedAt] = useState(() => new Date());
  // Fixed once: recomputing it on each render would follow a timezone change mid-typing
  // and could save under (or overwrite) a different day.
  const [date] = useState(() => todayKey(openedAt));
  const [initial] = useState(() => loadEntry(date));
  const [entry, setEntry] = useState(initial.entry);

  const save = (texts: EspTexts) => {
    const saved = saveEntry(date, texts);
    setEntry(saved);
    return saved;
  };

  return { openedAt, date, entry, loadFailed: initial.loadFailed, save };
}
