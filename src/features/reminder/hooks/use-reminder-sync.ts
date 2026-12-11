import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncReminders } from '@/features/reminder/reminders';

// Show the reminder as a banner even when the app is open (e.g. at 21:30 on Deposits).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// A tap on the reminder opens Today (ARCHITECTURE §2). Registered at module level, as
// early as possible, as the expo-notifications docs advise for iOS. On a cold start the
// app opens on Today anyway.
Notifications.addNotificationResponseReceivedListener(() => {
  router.navigate('/');
});

/**
 * Keeps the scheduled reminders up to date: plans them at app start and whenever the
 * app returns to the foreground (a new day, or a deposit made elsewhere). Use once, in
 * the root layout.
 */
export function useReminderSync() {
  useEffect(() => {
    void syncReminders();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void syncReminders();
      }
    });
    return () => subscription.remove();
  }, []);
}
