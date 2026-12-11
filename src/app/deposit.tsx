import { router } from 'expo-router';
import { useState } from 'react';

import { DepositForm } from '@/features/entries/components/deposit-form';
import { DepositMadeScreen } from '@/features/entries/components/deposit-made-screen';
import { syncReminders } from '@/features/reminder/reminders';

/** Close the modal, then switch the tab bar to Deposits. */
function closeToDeposits() {
  router.back();
  router.navigate('/deposits');
}

/**
 * Today's deposit form, shown as a full-screen modal (opened from Today). After the
 * first save of the day the same modal shows "Deposit made." instead of the form:
 * switching content here, not navigating, so Today never flashes in between.
 */
export default function DepositScreen() {
  // The date key the first deposit was saved under; set means "show Deposit made".
  const [savedFor, setSavedFor] = useState<string | null>(null);

  if (savedFor) {
    return (
      <DepositMadeScreen
        savedFor={savedFor}
        onDone={() => router.back()}
        onSeeAll={closeToDeposits}
      />
    );
  }
  return (
    <DepositForm
      onClose={() => router.back()}
      onFirstSave={(day) => {
        setSavedFor(day);
        // Today is deposited now: no reminder today, and take one off the Lock Screen.
        void syncReminders();
      }}
      onSaveFailed={closeToDeposits}
    />
  );
}
