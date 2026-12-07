import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PillButton } from '@/components/ui/pill-button';
import type { CalendarContext } from '@/features/entries/calendar';
import { DepositCard } from '@/features/entries/components/deposit-card';
import { LoadFailedCard } from '@/features/entries/components/load-failed-card';
import { MonthCalendar } from '@/features/entries/components/month-calendar';
import { entriesCopy } from '@/features/entries/copy';
import { useDeposits } from '@/features/entries/hooks/use-deposits';
import { useOpenOnce } from '@/features/entries/hooks/use-open-once';
import { isSameDay, todayKey } from '@/lib/dates';
import { colors, layout, maxFontScale, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;

/** Deposits: total, this month's calendar, then every deposit, newest first (read-only). */
export function DepositsScreen() {
  const { now, entries, loadFailed } = useDeposits();
  const openOnce = useOpenOnce();
  const today = todayKey(now);

  const context = useMemo<CalendarContext>(
    () => ({
      today,
      depositedDays: new Set(entries.map((entry) => entry.date)),
      // `entries` is newest first, so the last one is the first deposit ever.
      firstDepositDay: entries.at(-1)?.date ?? null,
    }),
    [entries, today],
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <AppText
            variant="title"
            accessibilityRole="header"
            maxFontSizeMultiplier={maxFontScale.title}
          >
            {entriesCopy.deposits}
          </AppText>
          {loadFailed ? null : (
            <AppText color="textMuted">{copy.totalDays(entries.length)}</AppText>
          )}
        </View>
        <PillButton label={copy.boost} icon="star" onPress={() => openOnce('/boost')} />
      </View>

      {loadFailed ? (
        <LoadFailedCard />
      ) : (
        <>
          <MonthCalendar now={now} context={context} />
          {entries.length === 0 ? (
            <AppText color="textMuted" style={styles.empty}>
              {copy.empty}
            </AppText>
          ) : null}
        </>
      )}
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      // Native iOS insets: keeps the content clear of the status bar and the tab bar.
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      data={entries}
      keyExtractor={(entry) => entry.date}
      ListHeaderComponent={header}
      renderItem={({ item }) => <DepositCard entry={item} isToday={isSameDay(item.date, today)} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing[4],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
  },
  header: {
    gap: spacing[5],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  titleText: {
    flexShrink: 1,
  },
  empty: {
    textAlign: 'center',
  },
});
