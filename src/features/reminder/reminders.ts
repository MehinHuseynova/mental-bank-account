import * as Notifications from 'expo-notifications';
// Named import: ESLint's import/namespace rule can't follow this enum's re-export.
import { IosAuthorizationStatus } from 'expo-notifications';

import { reminderCopy } from '@/features/reminder/copy';
import { readReminderSettings } from '@/features/reminder/hooks/use-reminder-settings';
import { reminderMoments, todayKey } from '@/lib/dates';
import { getEntry } from '@/lib/storage/entries';

/**
 * How many days ahead reminders are scheduled, one per day. A repeating "every day"
 * reminder can't skip days that already have a deposit, so each day gets its own.
 * iOS keeps at most 64 pending local notifications per app; 60 stays below that, and
 * any app open plans the next 60 days again.
 */
export const REMINDER_DAYS = 60;

/** True if the app may show notifications (provisional counts: they go quietly to the list). */
export async function hasReminderPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  return settings.granted || settings.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

/** Asks for notification permission (once; iOS remembers the answer). True if allowed. */
export async function requestReminderPermission(): Promise<boolean> {
  if (await hasReminderPermission()) {
    return true;
  }
  const settings = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return settings.granted || settings.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

/** The upcoming reminder moments from the saved settings, or [] if the reminder is off. */
export function upcomingReminders(now: Date = new Date()): Date[] {
  const settings = readReminderSettings();
  if (!settings.enabled) {
    return [];
  }
  const depositedToday = getEntry(todayKey(now)) !== null;
  return reminderMoments(now, settings.time, REMINDER_DAYS, depositedToday);
}

async function scheduleAll(): Promise<void> {
  const now = new Date();
  await Notifications.cancelAllScheduledNotificationsAsync();
  // Today's deposit is made: take today's reminder off the Lock Screen / Notification Center.
  if (getEntry(todayKey(now)) !== null) {
    await Notifications.dismissAllNotificationsAsync();
  }
  if (!(await hasReminderPermission())) {
    return;
  }
  for (const date of upcomingReminders(now)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: reminderCopy.notification.title, body: reminderCopy.notification.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
    });
  }
}

// Calls run one after another, so two quick syncs can't interleave and schedule twice.
let queue: Promise<void> = Promise.resolve();

/**
 * Plans the reminders again from the saved settings and today's deposit: cancels all,
 * then schedules one per day for the next REMINDER_DAYS days (none if the reminder is
 * off or not allowed). Call it at app start, on returning to the foreground, after a
 * deposit and after the reminder settings change. Never throws.
 */
export function syncReminders(): Promise<void> {
  queue = queue.then(() =>
    scheduleAll().catch((error: unknown) => {
      if (__DEV__) {
        console.warn('Scheduling the reminders failed:', error);
      }
    }),
  );
  return queue;
}
