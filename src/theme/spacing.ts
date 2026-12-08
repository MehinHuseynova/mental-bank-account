/**
 * 4-pt spacing scale. The key is the multiplier: spacing[4] = 16, spacing[7] = 28.
 */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/** Corner radii (pt). */
export const radii = {
  tile: 12,
  /** The tiny letter tile in a past deposit. */
  tileTiny: 8,
  button: 16,
  /** A box inside a card (e.g. the note under the week strip). */
  inner: 16,
  card: 20,
  pill: 999,
} as const;

/** Fixed component sizes from design/README.md (pt). */
export const sizes = {
  /** Minimum touch target for anything tappable. */
  touchTarget: 44,
  buttonHeight: 56,
  /** Round tile with the star at the top of "I need a boost". */
  boostStar: 60,
  /** The star symbol inside it. */
  boostStarIcon: 28,
  /** Visible height of a small pill button inside a card, e.g. "Edit". */
  pillSmall: 32,
  tile: 48,
  /** Smaller letter tile in the deposit form cards. */
  tileSmall: 36,
  /** Tiny letter tile next to each text of a past deposit (All deposits.png). */
  tileTiny: 26,
  /** Deposits calendar: a day circle, and the height of one week row. */
  calendarDay: 34,
  calendarRow: 40,
  /** Ring around today in the calendar, and the gap between ring and circle. */
  calendarRingWidth: 2,
  calendarRingGap: 2,
  /** The small circles in the calendar legend. */
  calendarLegendDot: 10,
  /** Round icon-only button (close). */
  iconButton: 44,
  /** Text field in a deposit card, before it grows with the text. */
  inputMinHeight: 70,
  dot: 8,
  dotActiveWidth: 24,
  borderWidth: 1,
  /** Dashed outline of a missed day. */
  dashedBorderWidth: 2,
  /** Ring around "today". */
  ringWidth: 3,
  /** Circle behind the onboarding illustration. */
  illustration: 260,
  /** Circle behind the brain in the balance card on Today. */
  balanceCircle: 140,
  /** Brain illustration inside that circle. */
  brainCard: 112,
  icon: { small: 14, regular: 16, large: 20 },
} as const;

/** Screen-level layout values. */
export const layout = {
  screenPaddingHorizontal: spacing[7],
} as const;
