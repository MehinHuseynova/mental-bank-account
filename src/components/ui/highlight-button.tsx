import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, shadows, sizes, spacing } from '@/theme';

type HighlightButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** SF Symbol before the label, e.g. "star". */
  icon: SFSymbol;
};

/** Warm, pill-shaped button with a soft glow, centered under the content. Faded while disabled. */
export function HighlightButton({ label, icon, disabled, ...rest }: HighlightButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name ("star, …").
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [styles.base, pressed && styles.pressed, disabled && styles.disabled]}
      {...rest}
    >
      <SymbolView
        name={icon}
        size={sizes.icon.large}
        weight="bold"
        tintColor={colors.onHighlight}
      />
      {/* flexShrink lets a long label wrap inside the pill (Dynamic Type) instead of
          being pushed past its edge by the icon. */}
      <AppText variant="button" color="onHighlight" style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'center',
    minHeight: sizes.buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.highlight,
    boxShadow: shadows.highlight,
    flexDirection: 'row',
    gap: spacing[3],
    alignItems: 'center',
    paddingHorizontal: spacing[8],
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.4,
  },
});
