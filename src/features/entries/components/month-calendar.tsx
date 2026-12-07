import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PlainIconButton } from '@/components/ui/plain-icon-button';
import { getDayState, type CalendarContext } from '@/features/entries/calendar';
import { DayCircle } from '@/features/entries/components/day-circle';
import { entriesCopy } from '@/features/entries/copy';
import { formatLongDate, formatMonthYear, isSameDay, monthWeeks, parseDateKey } from '@/lib/dates';
import { colors, radii, sizes, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;

type MonthCalendarProps = {
  /** Any day in the month to show. */
  month: Date;
  context: CalendarContext;
  /** Deposits in this month, shown under the month name. */
  depositCount: number;
  /** The current month says "so far", since it isn't over yet. */
  isCurrentMonth: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

/** One month on Deposits: arrows to change it, one circle per day (Monday first), a legend. */
export function MonthCalendar({
  month,
  context,
  depositCount,
  isCurrentMonth,
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
}: MonthCalendarProps) {
  const weeks = monthWeeks(month);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <PlainIconButton
          symbol="chevron.left"
          accessibilityLabel={copy.previousMonth}
          onPress={onPrevious}
          disabled={!canGoBack}
        />
        {/* Grouped, so VoiceOver reads "December 2026, 4 deposits so far" as one header. */}
        <View style={styles.title} accessible accessibilityRole="header">
          <AppText variant="cardTitle" style={styles.center}>
            {formatMonthYear(month)}
          </AppText>
          <AppText variant="label" color="primary" style={styles.center}>
            {copy.monthCount(depositCount, isCurrentMonth)}
          </AppText>
        </View>
        <PlainIconButton
          symbol="chevron.right"
          accessibilityLabel={copy.nextMonth}
          onPress={onNext}
          disabled={!canGoForward}
        />
      </View>

      {/* Single letters are ambiguous for VoiceOver; each day says its full date instead. */}
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no">
        {copy.weekdays.map((letter, i) => (
          <AppText
            // The letters repeat (T, S), so the index is the key.
            key={i}
            variant="label"
            color="textMuted"
            style={styles.weekday}
          >
            {letter}
          </AppText>
        ))}
      </View>

      {weeks.map((week) => (
        <View key={week.find(Boolean)?.key} style={styles.row}>
          {week.map((slot, i) => {
            if (!slot) {
              return <View key={`blank-${i}`} style={styles.blank} />;
            }
            const state = getDayState(slot.key, context);
            return (
              <DayCircle
                key={slot.key}
                day={slot.day}
                state={state}
                isToday={isSameDay(slot.key, context.today)}
                accessibilityLabel={`${formatLongDate(parseDateKey(slot.key))}, ${copy.dayStates[state]}`}
              />
            );
          })}
        </View>
      ))}

      <View
        style={styles.legend}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendDeposited]} />
          <AppText variant="cardText" color="textMuted">
            {copy.legendDeposited}
          </AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendMissed]} />
          <AppText variant="cardText" color="textMuted">
            {copy.legendMissed}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[2],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  title: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  blank: {
    flex: 1,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing[6],
    rowGap: spacing[1],
    marginTop: spacing[2],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  legendDot: {
    width: sizes.calendarLegendDot,
    height: sizes.calendarLegendDot,
    borderRadius: radii.pill,
  },
  legendDeposited: {
    backgroundColor: colors.primary,
  },
  legendMissed: {
    borderWidth: sizes.borderWidth,
    borderStyle: 'dashed',
    borderColor: colors.dayMissed,
  },
});
