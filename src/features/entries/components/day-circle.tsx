import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { DayState } from '@/features/entries/calendar';
import { colors, maxFontScale, radii, sizes, type ColorToken } from '@/theme';

type DayCircleProps = {
  day: number;
  state: DayState;
  /** Today gets a ring around its circle. */
  isToday: boolean;
  /** Full spoken label, e.g. "Wednesday, November 4, nothing deposited". */
  accessibilityLabel: string;
};

const numberColor: Record<DayState, ColorToken> = {
  deposited: 'onPrimary',
  missed: 'textMuted',
  open: 'textMuted',
  future: 'textMuted',
  beforeStart: 'textMuted',
};

/** One day in the Deposits calendar (All deposits.png). */
export function DayCircle({ day, state, isToday, accessibilityLabel }: DayCircleProps) {
  const circle = (
    <View style={[styles.circle, circleStyles[state]]}>
      <AppText
        variant="calendarDay"
        color={numberColor[state]}
        // The circle has a fixed size, so the number may grow only a little.
        maxFontSizeMultiplier={maxFontScale.tile}
      >
        {day}
      </AppText>
    </View>
  );

  return (
    <View style={styles.cell} accessible accessibilityLabel={accessibilityLabel}>
      {isToday ? <View style={styles.ring}>{circle}</View> : circle}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    height: sizes.calendarRow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: sizes.calendarDay,
    height: sizes.calendarDay,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Slightly taller than the row, like in the design; it only overlaps the row gap.
  ring: {
    borderRadius: radii.pill,
    borderWidth: sizes.calendarRingWidth,
    borderColor: colors.primary,
    padding: sizes.calendarRingGap,
  },
});

const circleStyles = StyleSheet.create({
  deposited: {
    backgroundColor: colors.primary,
  },
  missed: {
    borderWidth: sizes.dashedBorderWidth,
    borderStyle: 'dashed',
    borderColor: colors.dayMissed,
  },
  open: {
    backgroundColor: colors.dayEmpty,
  },
  future: {
    backgroundColor: colors.dayEmpty,
  },
  beforeStart: {
    backgroundColor: colors.dayEmpty,
  },
});
