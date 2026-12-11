import * as Notifications from 'expo-notifications';
import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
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

/**
 * Keeps the scheduled reminders up to date (at app start and whenever the app returns
 * to the foreground) and handles a tap on a reminder. Use once, in the root stack, so
 * the navigator exists before anything navigates.
 *
 * `onboardingCompleted`: until then, Today isn't a screen yet, so a tap only opens the app.
 */
export function useReminderSync(onboardingCompleted: boolean) {
  useEffect(() => {
    void syncReminders();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void syncReminders();
      }
    });
    return () => subscription.remove();
  }, []);

  // A tap on the reminder opens Today (ARCHITECTURE §2). useLastNotificationResponse also
  // covers a tap that launched the app; this effect only runs once the navigator is
  // mounted, so it can't navigate too early.
  const response = Notifications.useLastNotificationResponse();
  const pathname = usePathname();
  // The latest values, read when a tap arrives without re-running the effect for them.
  const pathnameRef = useRef(pathname);
  const completedRef = useRef(onboardingCompleted);
  useEffect(() => {
    pathnameRef.current = pathname;
    completedRef.current = onboardingCompleted;
  });

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    // Handle each tap once.
    Notifications.clearLastNotificationResponse();
    // Leave the deposit form open: navigating would close it and lose what's typed.
    if (completedRef.current && pathnameRef.current !== '/deposit') {
      router.navigate('/');
    }
  }, [response]);
}
