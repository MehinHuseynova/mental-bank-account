import { StyleSheet } from 'react-native';

import { BRAIN_LIGHT_COUNT, BrainLights } from '@/assets/illustrations/brain-lights';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { entriesCopy } from '@/features/entries/copy';
import { sizes, spacing } from '@/theme';

type BalanceCardProps = {
  /** Days with a deposit in the last `days` days. */
  lastDaysCount: number;
  days: number;
  /** Days with a deposit, ever. */
  totalCount: number;
};

/** Today's balance: one light per recent deposit day, plus the numbers in words. */
export function BalanceCard({ lastDaysCount, days, totalCount }: BalanceCardProps) {
  return (
    // `accessible` groups the card, so VoiceOver reads both lines as one item.
    <Card style={styles.card} accessible>
      <BrainLights width={sizes.brainCard} litCount={Math.min(lastDaysCount, BRAIN_LIGHT_COUNT)} />
      <AppText variant="stat" style={styles.center}>
        {entriesCopy.balance.lastDays(lastDaysCount, days)}
      </AppText>
      <AppText variant="cardText" style={styles.center}>
        {entriesCopy.balance.caption(totalCount)}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[6],
  },
  center: {
    textAlign: 'center',
  },
});
