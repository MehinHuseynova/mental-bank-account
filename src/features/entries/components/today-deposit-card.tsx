import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { entriesCopy } from '@/features/entries/copy';
import { colors, radii, spacing } from '@/theme';

const copy = entriesCopy.todayOpen;

type TodayDepositCardProps = {
  /** Opens today's deposit form. */
  onOpenDeposit: () => void;
};

/** The tinted card on Today while today's deposit is still open: the main action. */
export function TodayDepositCard({ onOpenDeposit }: TodayDepositCardProps) {
  return (
    <View style={styles.card}>
      <AppText variant="cardTitle">{copy.title}</AppText>
      <AppText variant="cardText" color="textOnAccent">
        {copy.body}
      </AppText>
      <View style={styles.button}>
        <PrimaryButton label={entriesCopy.makeDeposit} icon="plus" onPress={onOpenDeposit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.accentSurface,
    borderRadius: radii.card,
    padding: spacing[5],
    gap: spacing[2],
  },
  button: {
    marginTop: spacing[2],
  },
});
