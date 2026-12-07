import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { colors, radii, sizes, spacing } from '@/theme';

type PillButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** SF Symbol before the label, e.g. "star". */
  icon: SFSymbol;
};

/** Small, soft pill button for a secondary action in a header, e.g. "Boost". */
export function PillButton({ label, icon, ...rest }: PillButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      // The label alone: otherwise VoiceOver also reads the icon's name.
      accessibilityLabel={label}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
      {...rest}
    >
      <SymbolView
        name={icon}
        size={sizes.icon.large}
        weight="bold"
        tintColor={colors.onHighlightSoft}
      />
      <AppText variant="button" color="onHighlightSoft" style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchTarget,
    borderRadius: radii.pill,
    backgroundColor: colors.highlightSoft,
    flexDirection: 'row',
    gap: spacing[2],
    alignItems: 'center',
    paddingHorizontal: spacing[4],
  },
  label: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
