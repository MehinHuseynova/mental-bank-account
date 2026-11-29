import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { colors, radii, sizes } from '@/theme';

type IconButtonProps = {
  /** SF Symbol name, e.g. "xmark". */
  symbol: SFSymbol;
  /** Read by VoiceOver, since the button has no visible text. */
  accessibilityLabel: string;
  onPress: () => void;
};

/** Round, icon-only button (44 × 44 pt), e.g. the close button of a modal. */
export function IconButton({ symbol, accessibilityLabel, onPress }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <SymbolView
        name={symbol}
        size={sizes.icon.regular}
        weight="semibold"
        tintColor={colors.textPrimary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: sizes.iconButton,
    height: sizes.iconButton,
    borderRadius: radii.pill,
    backgroundColor: colors.controlBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
