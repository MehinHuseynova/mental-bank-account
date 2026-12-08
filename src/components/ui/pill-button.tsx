import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, sizes, spacing, type ColorToken } from '@/theme';

type PillTone = 'highlight' | 'accent';

/** Background and text color per tone. */
const TONES: Record<PillTone, { background: ColorToken; foreground: ColorToken }> = {
  /** Warm, e.g. "Boost" on Deposits. */
  highlight: { background: 'highlightSoft', foreground: 'onHighlightSoft' },
  /** Green, e.g. "Edit" on today's deposit card. */
  accent: { background: 'accentSurface', foreground: 'primary' },
};

type PillButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** SF Symbol before the label, e.g. "star". */
  icon: SFSymbol;
  tone?: PillTone;
  /**
   * Smaller pill inside a card (e.g. "Edit"). It looks about 32 pt tall; `hitSlop` keeps
   * the touch target at 44 pt.
   */
  small?: boolean;
};

/** Soft pill button for a secondary action, e.g. "Boost" in a header or "Edit" in a card. Faded while disabled. */
export function PillButton({
  label,
  icon,
  tone = 'highlight',
  small = false,
  disabled,
  ...rest
}: PillButtonProps) {
  const { background, foreground } = TONES[tone];
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name.
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={small ? (sizes.touchTarget - sizes.pillSmall) / 2 : undefined}
      style={({ pressed }) => [
        small ? styles.small : styles.base,
        { backgroundColor: colors[background] },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...rest}
    >
      <SymbolView
        name={icon}
        size={small ? sizes.icon.small : sizes.icon.large}
        weight="bold"
        tintColor={colors[foreground]}
      />
      <AppText variant={small ? 'label' : 'button'} color={foreground} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchTarget,
    borderRadius: radii.pill,
    flexDirection: 'row',
    gap: spacing[2],
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  small: {
    minHeight: sizes.pillSmall,
    borderRadius: radii.pill,
    flexDirection: 'row',
    gap: spacing[1],
    alignItems: 'center',
    paddingHorizontal: spacing[3],
  },
  label: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.4,
  },
});
