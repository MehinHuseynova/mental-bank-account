import { StyleSheet, View } from 'react-native';

import { BRAIN_LIGHT_COUNT, BrainLights } from '@/assets/illustrations/brain-lights';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { entriesCopy } from '@/features/entries/copy';
import { colors, maxFontScale, sizes, spacing } from '@/theme';

type BalanceCardProps = {
  /** Days with a deposit, ever: the balance. */
  totalCount: number;
  /** Days with a deposit in the last 30 days: how many lights are on. */
  lastDaysCount: number;
};

/** Today's balance: the total in big numbers, next to the brain with one light per recent deposit. */
export function BalanceCard({ totalCount, lastDaysCount }: BalanceCardProps) {
  const copy = entriesCopy.balance;
  return (
    // `accessible` groups the card, so VoiceOver reads it as one item:
    // "Your balance, 42, deposits, Each light is a deposit".
    <Card style={styles.card} accessible>
      <View style={styles.text}>
        <AppText variant="label" color="textMuted">
          {copy.label}
        </AppText>
        <AppText variant="balance" maxFontSizeMultiplier={maxFontScale.title} style={styles.number}>
          {totalCount}
        </AppText>
        <AppText variant="cardTitle">{copy.unit(totalCount)}</AppText>
        <AppText variant="cardText">{copy.caption}</AppText>
      </View>
      <View style={styles.circle}>
        <BrainLights
          width={sizes.brainCard}
          litCount={Math.min(lastDaysCount, BRAIN_LIGHT_COUNT)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  text: {
    flex: 1,
  },
  number: {
    marginTop: spacing[2],
    // Nunito leaves empty space below the number; pull "deposits" closer, as in the design.
    marginBottom: -spacing[3],
  },
  circle: {
    width: sizes.balanceCircle,
    height: sizes.balanceCircle,
    borderRadius: sizes.balanceCircle / 2,
    backgroundColor: colors.illustrationBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
