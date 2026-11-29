import { useState } from 'react';

import { todayKey } from '@/lib/dates';
import { getEntry, saveEntry, type EspTexts } from '@/lib/storage/entries';

/**
 * Today's deposit (or null) plus `save`. The day is fixed when the hook first runs
 * (when the form opens). If midnight passes while the user types, `save` throws
 * `EntryLockedError` instead of filing the texts under the new day.
 */
export function useTodayEntry() {
  const [openedAt] = useState(() => new Date());
  const date = todayKey(openedAt);
  const [entry, setEntry] = useState(() => getEntry(date));

  const save = (texts: EspTexts) => {
    const saved = saveEntry(date, texts);
    setEntry(saved);
    return saved;
  };

  return { openedAt, entry, save };
}
