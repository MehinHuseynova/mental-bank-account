import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { getDayState, summarizeMonth, type CalendarContext } from '@/features/entries/calendar';
import { DayCircle } from '@/features/entries/components/day-circle';
import { entriesCopy } from '@/features/entries/copy';
import {
  formatLongDate,
  formatMonthName,
  isSameDay,
  monthWeeks,
  parseDateKey,
  type CalendarDay,
} from '@/lib/dates';
import { colors, radii, sizes, spacing } from '@/theme';

const copy = entriesCopy.depositsScreen;

type MonthCalendarProps = {
  /** Any moment in the month to show; it is also "now" for today's ring. */
  now: Date;
  context: CalendarContext;
};

/** The current month on Deposits: one circle per day, Monday first, plus a legend. */
export function MonthCalendar({ now, context }: MonthCalendarProps) {
  const weeks = monthWeeks(now);
  const days = weeks.flat().filter((day): day is CalendarDay => day !== null);
  const { deposited, counted } = summarizeMonth(days, context);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="cardTitle" accessibilityRole="header" style={styles.month}>
          {formatMonthName(now)}
        </AppText>
        {/* Nothing counts before the first deposit, so "0 of 0" would only confuse. */}
        {counted > 0 ? (
          <AppText variant="cardText" color="textMuted">
            {copy.monthCount(deposited, counted)}
          </AppText>
        ) : null}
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
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing[3],
    marginBottom: spacing[2],
  },
  month: {
    flexShrink: 1,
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
