import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { HighlightButton } from '@/components/ui/highlight-button';
import { BalanceCard } from '@/features/entries/components/balance-card';
import { TodayDepositCard } from '@/features/entries/components/today-deposit-card';
import { entriesCopy } from '@/features/entries/copy';
import { SUMMARY_DAYS, useTodaySummary } from '@/features/entries/hooks/use-today-summary';
import { formatLongDate, getGreetingPeriod } from '@/lib/dates';
import { colors, layout, maxFontScale, spacing } from '@/theme';

/** Today: date and greeting, the balance, today's deposit, and a way to a boost. */
export function TodayScreen() {
  const { now, hasTodayDeposit, lastDaysCount, totalCount, loadFailed } = useTodaySummary();

  // Lets only the first tap open a screen, so a quick double tap can't push it twice.
  // A ref (not state) because the second tap can arrive before React re-renders.
  // Cleared when Today is focused again, i.e. once the opened screen is closed.
  const openingRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      openingRef.current = false;
    }, []),
  );
  const openOnce = (href: Href) => {
    if (openingRef.current) {
      return;
    }
    openingRef.current = true;
    router.push(href);
  };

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
        <Card style={styles.errorCard} accessible>
          <AppText variant="cardTitle">{entriesCopy.summaryLoadFailed.title}</AppText>
          <AppText variant="cardText">{entriesCopy.summaryLoadFailed.message}</AppText>
        </Card>
      ) : (
        <>
          <BalanceCard lastDaysCount={lastDaysCount} days={SUMMARY_DAYS} totalCount={totalCount} />
          <TodayDepositCard done={hasTodayDeposit} onOpenDeposit={() => openOnce('/deposit')} />
        </>
      )}

      <HighlightButton
        label={entriesCopy.boostButton}
        icon="star"
        onPress={() => openOnce('/boost')}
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
  errorCard: {
    gap: spacing[2],
  },
});
