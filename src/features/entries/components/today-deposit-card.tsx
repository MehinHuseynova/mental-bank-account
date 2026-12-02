import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { entriesCopy } from '@/features/entries/copy';
import { colors, radii, spacing } from '@/theme';

type TodayDepositCardProps = {
  /** True once today's deposit is saved: the card switches to "made" + Edit. */
  done: boolean;
  /** Opens Today's deposit (new or edit). */
  onOpenDeposit: () => void;
};

/** The tinted card on Today with the main action: make (or edit) today's deposit. */
export function TodayDepositCard({ done, onOpenDeposit }: TodayDepositCardProps) {
  const copy = done ? entriesCopy.todayDone : entriesCopy.todayOpen;
  return (
    <View style={styles.card}>
      {/* The label leaves out the ✓, so VoiceOver doesn't read "check mark". */}
      <AppText variant="cardTitle" accessibilityLabel={copy.title}>
        {done ? `${copy.title} ${entriesCopy.todayDone.mark}` : copy.title}
      </AppText>
      <AppText variant="cardText" color="textOnAccent">
        {copy.body}
      </AppText>
      <View style={styles.button}>
        <PrimaryButton
          label={done ? entriesCopy.todayDone.button : entriesCopy.makeDeposit}
          icon={done ? 'pencil' : 'plus'}
          onPress={onOpenDeposit}
        />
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
