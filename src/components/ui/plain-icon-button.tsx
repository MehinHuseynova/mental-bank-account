import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { colors, sizes } from '@/theme';

type PlainIconButtonProps = {
  /** SF Symbol name, e.g. "chevron.left". */
  symbol: SFSymbol;
  /** Read by VoiceOver, since the button has no visible text. */
  accessibilityLabel: string;
  onPress: () => void;
  /** Greyed out and not tappable, e.g. a calendar arrow at the first or last month. */
  disabled?: boolean;
};

/** Icon-only button without a background (44 × 44 pt touch target), e.g. calendar arrows. */
export function PlainIconButton({
  symbol,
  accessibilityLabel,
  onPress,
  disabled = false,
}: PlainIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <SymbolView
        name={symbol}
        size={sizes.icon.large}
        weight="semibold"
        tintColor={disabled ? colors.dotInactive : colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
