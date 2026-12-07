import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { entriesCopy } from '@/features/entries/copy';
import { formatShortDate, parseDateKey } from '@/lib/dates';
import type { Entry } from '@/lib/storage/entries';
import { colors, maxFontScale, sizes, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;
const FIELDS = ['effort', 'success', 'progress'] as const;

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

      {FIELDS.map((field) => {
        const esp = entriesCopy.esp[field];
        return (
          // One VoiceOver item per text: "Effort: Went for a run…" instead of just "E".
          <View
            key={field}
            style={styles.row}
            accessible
            accessibilityLabel={`${esp.title}: ${entry[field]}`}
          >
            <IconTile backgroundColor={colors[field].background} size="tiny">
              <AppText
                variant="tileLetterTiny"
                maxFontSizeMultiplier={maxFontScale.tile}
                style={{ color: colors[field].foreground }}
              >
                {esp.letter}
              </AppText>
            </IconTile>
            <AppText variant="entryText" style={styles.text}>
              {entry[field]}
            </AppText>
          </View>
        );
      })}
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
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  text: {
    flex: 1,
  },
});
