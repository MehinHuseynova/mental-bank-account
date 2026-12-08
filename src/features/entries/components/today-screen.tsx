import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { HighlightButton } from '@/components/ui/highlight-button';
import { BalanceCard } from '@/features/entries/components/balance-card';
import { LoadFailedCard } from '@/features/entries/components/load-failed-card';
import { TodayDepositCard } from '@/features/entries/components/today-deposit-card';
import { TodayDepositDoneCard } from '@/features/entries/components/today-deposit-done-card';
import { entriesCopy } from '@/features/entries/copy';
import { useOpenOnce } from '@/features/entries/hooks/use-open-once';
import { useTodaySummary } from '@/features/entries/hooks/use-today-summary';
import { formatLongDate, getGreetingPeriod } from '@/lib/dates';
import { colors, layout, maxFontScale, spacing } from '@/theme';

/** Today: date and greeting, the balance, today's deposit, and a way to a boost. */
export function TodayScreen() {
  const { now, todayEntry, yearCount, lastYear, totalCount, loadFailed } = useTodaySummary();
  const openOnce = useOpenOnce();

  return (
    <ScrollView
      style={styles.screen}
      // Native iOS insets: keeps the content clear of the status bar and the tab bar.
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
    >
      <View>
        <AppText variant="label" color="textMuted">
          {formatLongDate(now)}
        </AppText>
        <AppText
          variant="title"
          accessibilityRole="header"
          maxFontSizeMultiplier={maxFontScale.title}
        >
          {entriesCopy.greeting[getGreetingPeriod(now)]}
        </AppText>
      </View>

      {loadFailed ? (
        // Real numbers are unknown, so show neither zeros nor "deposit is open".
        <LoadFailedCard />
      ) : (
        <>
          <BalanceCard totalCount={totalCount} yearCount={yearCount} lastYear={lastYear} />
          {todayEntry ? (
            <TodayDepositDoneCard entry={todayEntry} onEdit={() => openOnce('/deposit')} />
          ) : (
            <TodayDepositCard onOpenDeposit={() => openOnce('/deposit')} />
          )}
        </>
      )}

      <HighlightButton
        label={entriesCopy.boostButton}
        icon="star"
        // Nothing to show before the first deposit (or when storage can't be read).
        disabled={totalCount === 0}
        onPress={() => openOnce({ pathname: '/boost', params: { from: 'today' } })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: spacing[6],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
  },
});
