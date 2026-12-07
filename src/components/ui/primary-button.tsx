import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, sizes, spacing } from '@/theme';

type PrimaryButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** Optional SF Symbol before the label, e.g. "plus". */
  icon?: SFSymbol;
  /** 'primary' (green, default) or 'boost' (blue, on the Boost screen). */
  tone?: 'primary' | 'boost';
};

/** Full-width filled button for the main action on a screen. Faded while disabled. */
export function PrimaryButton({
  label,
  icon,
  tone = 'primary',
  disabled,
  ...rest
}: PrimaryButtonProps) {
  const background = tone === 'boost' ? colors.boostButton : colors.primary;
  const foreground = tone === 'boost' ? 'onBoostButton' : 'onPrimary';
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name ("add, …").
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...rest}
    >
      {icon ? (
        <SymbolView
          name={icon}
          size={sizes.icon.regular}
          weight="bold"
          tintColor={colors[foreground]}
        />
      ) : null}
      {/* flexShrink lets a long label wrap inside the button (Dynamic Type) instead of
          being pushed past its edge by the icon. */}
      <AppText variant="button" color={foreground} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.buttonHeight,
    borderRadius: radii.button,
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
