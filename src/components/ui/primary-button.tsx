import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, sizes, spacing } from '@/theme';

type PrimaryButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** Optional SF Symbol before the label, e.g. "plus". */
  icon?: SFSymbol;
};

/** Full-width filled button for the main action on a screen. Faded while disabled. */
export function PrimaryButton({ label, icon, disabled, ...rest }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name ("add, …").
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [styles.base, pressed && styles.pressed, disabled && styles.disabled]}
      {...rest}
    >
      {icon ? (
        <SymbolView
          name={icon}
          size={sizes.icon.regular}
          weight="bold"
          tintColor={colors.onPrimary}
        />
      ) : null}
      {/* flexShrink lets a long label wrap inside the button (Dynamic Type) instead of
          being pushed past its edge by the icon. */}
      <AppText variant="button" style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.buttonHeight,
    borderRadius: radii.button,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    gap: spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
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
