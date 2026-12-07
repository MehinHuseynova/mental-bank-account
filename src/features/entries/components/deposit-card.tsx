import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EspRows } from '@/features/entries/components/esp-rows';
import { entriesCopy } from '@/features/entries/copy';
import { formatShortDate, parseDateKey } from '@/lib/dates';
import type { Entry } from '@/lib/storage/entries';
import { colors, sizes, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;

type DepositCardProps = {
  entry: Entry;
  /** Today's card is titled "Today · …"; older ones say "Locked". */
  isToday: boolean;
};

/** One saved deposit on the Deposits tab: the date and the three texts, read-only. */
export function DepositCard({ entry, isToday }: DepositCardProps) {
  const date = formatShortDate(parseDateKey(entry.date));

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="cardTitle" accessibilityRole="header" style={styles.date}>
          {isToday ? `${copy.todayPrefix} · ${date}` : date}
        </AppText>
        {/* Today's deposit is edited from Today, not here, so only past days get a status. */}
        {isToday ? null : (
          <View style={styles.status}>
            <SymbolView
              name="lock"
              size={sizes.icon.small}
              weight="semibold"
              tintColor={colors.textMuted}
            />
            <AppText variant="label" color="textMuted">
              {copy.locked}
            </AppText>
          </View>
        )}
      </View>

      <EspRows texts={entry} />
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
  date: {
    flexShrink: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
});
