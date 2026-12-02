import { colors } from './colors';

/**
 * Shadows as CSS-style `boxShadow` strings (supported by React Native).
 * The color is the button's own color at ~45% opacity (hex alpha 73).
 */
export const shadows = {
  /** Soft warm glow under the highlight button (Today.png). */
  highlight: `0 8px 20px ${colors.highlight}73`,
} as const;
