import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, shadows, sizes, spacing } from '@/theme';

type HighlightButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** SF Symbol before the label, e.g. "star". */
  icon: SFSymbol;
};

/** Warm, pill-shaped button with a soft glow, centered under the content. */
export function HighlightButton({ label, icon, ...rest }: HighlightButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name ("star, …").
      accessibilityLabel={label}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
      {...rest}
    >
      <SymbolView
        name={icon}
        size={sizes.icon.large}
        weight="bold"
        tintColor={colors.onHighlight}
      />
      <AppText variant="button" color="onHighlight">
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
  pressed: {
    opacity: 0.85,
  },
});
