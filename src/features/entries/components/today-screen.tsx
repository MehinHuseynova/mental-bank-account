import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { HighlightButton } from '@/components/ui/highlight-button';
import { BalanceCard } from '@/features/entries/components/balance-card';
import { TodayDepositCard } from '@/features/entries/components/today-deposit-card';
import { entriesCopy } from '@/features/entries/copy';
import { SUMMARY_DAYS, useTodaySummary } from '@/features/entries/hooks/use-today-summary';
import { formatLongDate, getGreetingPeriod } from '@/lib/dates';
import { colors, layout, maxFontScale, spacing } from '@/theme';

/** Today: date and greeting, the balance, today's deposit, and a way to a boost. */
export function TodayScreen() {
  const { now, hasTodayDeposit, lastDaysCount, totalCount } = useTodaySummary();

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

      <BalanceCard lastDaysCount={lastDaysCount} days={SUMMARY_DAYS} totalCount={totalCount} />

      <TodayDepositCard done={hasTodayDeposit} onOpenDeposit={() => router.push('/deposit')} />

      <HighlightButton
        label={entriesCopy.boostButton}
        icon="star"
        onPress={() => router.push('/boost')}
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
