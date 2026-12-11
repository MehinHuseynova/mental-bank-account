import { useEffect, useState } from 'react';

import { hasReminderPermission, upcomingReminders } from '@/features/reminder/reminders';

/**
 * When the next reminder comes, read once: null if the reminder is off or notifications
 * aren't allowed (then nothing would arrive). Never throws.
 */
export function useNextReminder(): Date | null {
  const [next, setNext] = useState<Date | null>(() => {
    try {
      return upcomingReminders()[0] ?? null;
    } catch {
      return null;
    }
  });

  // Permission can only be checked asynchronously; if it's missing, no reminder will come.
  useEffect(() => {
    let active = true;
    hasReminderPermission()
      .then((allowed) => {
        if (active && !allowed) {
          setNext(null);
        }
      })
      .catch(() => {
        if (active) {
          setNext(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return next;
}
