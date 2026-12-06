import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PillButton } from '@/components/ui/pill-button';
import {
  countMonthDeposits,
  getMonthNavigation,
  type CalendarContext,
} from '@/features/entries/calendar';
import { DepositCard } from '@/features/entries/components/deposit-card';
import { LoadFailedCard } from '@/features/entries/components/load-failed-card';
import { MonthCalendar } from '@/features/entries/components/month-calendar';
import { entriesCopy } from '@/features/entries/copy';
import { useDeposits } from '@/features/entries/hooks/use-deposits';
import { useOpenOnce } from '@/features/entries/hooks/use-open-once';
import {
  addMonths,
  formatMonthName,
  isDayInMonth,
  isMonthBefore,
  isSameDay,
  startOfMonth,
  todayKey,
} from '@/lib/dates';
import { colors, layout, maxFontScale, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;

/**
 * Deposits: the balance, one month's calendar (arrows go back to the first deposit's
 * month), then that month's deposits, newest first (read-only).
 */
export function DepositsScreen() {
  const { now, entries, loadFailed } = useDeposits();
  const openOnce = useOpenOnce();
  const today = todayKey(now);

  // The month shown. Back to the current month every time the tab comes into focus.
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  useFocusEffect(
    useCallback(() => {
      setMonth(startOfMonth(new Date()));
    }, []),
  );

  // `entries` is newest first, so the last one is the first deposit ever.
  const firstDepositDay = entries.at(-1)?.date ?? null;

  const context = useMemo<CalendarContext>(
    () => ({
      today,
      depositedDays: new Set(entries.map((entry) => entry.date)),
      firstDepositDay,
    }),
    [entries, today, firstDepositDay],
  );

  const monthEntries = useMemo(
    () => entries.filter((entry) => isDayInMonth(entry.date, month)),
    [entries, month],
  );
  const depositCount = countMonthDeposits(
    monthEntries.map((entry) => entry.date),
    month,
    today,
  );
  const { canGoBack, canGoForward } = getMonthNavigation(month, firstDepositDay, now);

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
            <AppText color="textMuted">{copy.inAccount(entries.length)}</AppText>
          )}
        </View>
        <PillButton label={copy.boost} icon="star" onPress={() => openOnce('/boost')} />
      </View>

      {loadFailed ? (
        <LoadFailedCard />
      ) : (
        <>
          <MonthCalendar
            month={month}
            context={context}
            depositCount={depositCount}
            isCurrentMonth={!isMonthBefore(month, now)}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onPrevious={() => setMonth((shown) => addMonths(shown, -1))}
            onNext={() => setMonth((shown) => addMonths(shown, 1))}
          />
          {monthEntries.length === 0 ? (
            <AppText color="textMuted" style={styles.empty}>
              {entries.length === 0 ? copy.empty : copy.emptyMonth(formatMonthName(month))}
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
      data={monthEntries}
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
