import { router } from 'expo-router';

import { DepositForm } from '@/features/entries/components/deposit-form';

/** Today's deposit form, shown as a full-screen modal (opened from Today). */
export default function DepositScreen() {
  return (
    <DepositForm
      onClose={() => router.back()}
      onSaveFailed={() => {
        // Close the modal, then switch the tab bar to Deposits.
        router.back();
        router.navigate('/deposits');
      }}
    />
  );
}
