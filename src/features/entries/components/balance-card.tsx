import { StyleSheet, View } from 'react-native';

import { BrainDots } from '@/assets/illustrations/brain-dots';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { entriesCopy } from '@/features/entries/copy';
import { colors, maxFontScale, sizes, spacing } from '@/theme';

type BalanceCardProps = {
  /** Days with a deposit, ever: the balance. */
  totalCount: number;
};

/** Today's balance: the total in big numbers, next to the brain illustration. */
export function BalanceCard({ totalCount }: BalanceCardProps) {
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
        <BrainDots width={sizes.brainCard} />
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
