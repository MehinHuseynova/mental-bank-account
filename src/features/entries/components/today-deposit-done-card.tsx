import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { EspRows } from '@/features/entries/components/esp-rows';
import { entriesCopy } from '@/features/entries/copy';
import { useUses24HourClock } from '@/features/reminder/hooks/use-uses-24-hour-clock';
import { formatTime, toTimeOfDay } from '@/lib/dates';
import type { Entry } from '@/lib/storage/entries';
import { colors, sizes, spacing } from '@/theme';

const copy = entriesCopy.todayDone;

type TodayDepositDoneCardProps = {
  entry: Entry;
  /** Opens today's deposit to edit it. */
  onEdit: () => void;
};

/** Today, once today's deposit is made: its three texts, when it was made, and Edit. */
export function TodayDepositDoneCard({ entry, onEdit }: TodayDepositDoneCardProps) {
  const uses24hourClock = useUses24HourClock();
  // When the deposit was first made; editing it later doesn't change this time.
  const depositedAt = formatTime(toTimeOfDay(new Date(entry.createdAt)), uses24hourClock);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="cardTitle" accessibilityRole="header" style={styles.title}>
          {copy.title}
        </AppText>
        <View style={styles.status}>
          <SymbolView
            name="checkmark"
            size={sizes.icon.small}
            weight="bold"
            tintColor={colors.primary}
          />
          <AppText variant="label" color="primary">
            {copy.deposited(depositedAt)}
          </AppText>
        </View>
      </View>

      <EspRows texts={entry} compact />

      <View style={styles.footer}>
        <View style={styles.status}>
          <SymbolView name="clock" size={sizes.icon.small} tintColor={colors.textMuted} />
          <AppText variant="footnote" style={styles.editUntil}>
            {copy.editUntil}
          </AppText>
        </View>
        <PillButton
          label={copy.edit}
          accessibilityLabel={copy.editLabel}
          icon="pencil"
          tone="accent"
          small
          onPress={onEdit}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[4],
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing[3],
    rowGap: spacing[1],
  },
  title: {
    flexShrink: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flexShrink: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingTop: spacing[3],
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  editUntil: {
    flexShrink: 1,
  },
});
