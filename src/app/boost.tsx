import { Stack, useLocalSearchParams } from 'expo-router';

import { BoostScreen } from '@/features/entries/components/boost-screen';
import { entriesCopy } from '@/features/entries/copy';

/**
 * "I need a boost", pushed from Today or Deposits. The back button names where the
 * user came from ("‹ Today" / "‹ Deposits"), passed as `from` by the caller.
 */
export default function BoostRoute() {
  const { from } = useLocalSearchParams<{ from?: 'today' | 'deposits' }>();
  return (
    <>
      <Stack.Screen
        options={{
          headerBackTitle: from === 'deposits' ? entriesCopy.deposits : entriesCopy.today,
        }}
      />
      <BoostScreen />
    </>
  );
}
