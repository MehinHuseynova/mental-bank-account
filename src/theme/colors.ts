/**
 * Color tokens, measured from the designs (see design/README.md).
 * Names describe the role ("primary", "textMuted"), never the look ("green"),
 * so a dark palette can be added later with the same keys.
 */
const light = {
  background: '#F3F5F1',
  surface: '#FFFFFF',
  border: '#E1E6E1',

  primary: '#2E6B5E',
  onPrimary: '#FFFFFF',

  textPrimary: '#1E2B2A',
  textSecondary: '#44524F',
  textMuted: '#5B6B68',

  dotInactive: '#C5D0CB',
  /** Round icon buttons, e.g. the close button on Today's deposit. */
  controlBackground: '#E8EEE9',
  illustrationBg: '#E8EEE9',
  /** Brain illustration (values from design/Onboarding/assets/brain-lights.svg). */
  illustrationFill: '#FBFCFA',
  coin: '#E0A630',
  coinHalo: '#F7E2A6',
  coinEmpty: '#B5C2BD',

  dayEmpty: '#E9EDEA',
  dayMissed: '#A9B6B1',

  /** Tinted card that holds the main action, e.g. "Today's deposit is open" (Today.png). */
  accentSurface: '#E2EFEA',
  /** Body text on accentSurface. */
  textOnAccent: '#36504A',
  /** Warm highlight button, e.g. "I need a boost" (Today.png). */
  highlight: '#F2C55C',
  /** Text and icon on highlight. */
  onHighlight: '#3D2A00',
  /** Soft version of the highlight, e.g. the small "Boost" pill (All deposits.png). */
  highlightSoft: '#F6EDD8',
  /** Text and icon on highlightSoft. */
  onHighlightSoft: '#6E4800',
  /** Calm, blue-grey screen background, e.g. "I need a boost" (I need a boost.png). */
  calmBackground: '#EAF0F4',
  /** Calm blue for a main button on it, e.g. "Boost me again" (same blue as the P tile text). */
  calm: '#2F5F8A',
  /** Text and icon on calm. */
  onCalm: '#FFFFFF',

  effort: { background: '#E2EFEA', foreground: '#2E6B5E' },
  success: { background: '#F6EDD8', foreground: '#8A5A00' },
  progress: { background: '#E3ECF5', foreground: '#2F5F8A' },
} as const;

export type Palette = typeof light;

/** Light mode only for now. */
export const colors: Palette = light;

/** Tokens that hold a single color string (usable for text, borders, backgrounds). */
export type ColorToken = {
  [K in keyof Palette]: Palette[K] extends string ? K : never;
}[keyof Palette];
