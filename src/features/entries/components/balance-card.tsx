import { StyleSheet, View } from 'react-native';

import { BrainYear } from '@/assets/illustrations/brain-year';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { entriesCopy } from '@/features/entries/copy';
import { colors, maxFontScale, sizes, spacing } from '@/theme';

type BalanceCardProps = {
  /** Days with a deposit, ever: the balance. */
  totalCount: number;
  /** Deposits this calendar year: how many lights are on. */
  yearCount: number;
  /** Last year's deposits, for the note shown until this year's first deposit. */
  lastYear: { year: number; count: number };
};

/** Today's balance: the total in big numbers, next to the brain with one light per recent deposit. */
export function BalanceCard({ totalCount, yearCount, lastYear }: BalanceCardProps) {
  // A new year starts with an empty brain: until its first deposit, say why that's fine.
  const caption =
    yearCount === 0 && lastYear.count > 0
      ? entriesCopy.balance.newYear(lastYear.count, lastYear.year)
      : entriesCopy.balance.caption;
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
        <AppText variant="cardText">{caption}</AppText>
      </View>
      <View style={styles.circle}>
        <BrainYear width={sizes.brainCard} litCount={yearCount} />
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
