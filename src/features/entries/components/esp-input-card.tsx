import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { colors, maxFontScale, radii, sizes, spacing, textStyles } from '@/theme';

type EspInputCardProps = {
  letter: string;
  title: string;
  question: string;
  placeholder: string;
  /** Tile colors for this letter, e.g. `colors.effort`. */
  tone: { background: string; foreground: string };
  value: string;
  onChangeText: (text: string) => void;
};

/** One E / S / P card of the deposit form: letter tile, title, question and a text field. */
export function EspInputCard({
  letter,
  title,
  question,
  placeholder,
  tone,
  value,
  onChangeText,
}: EspInputCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <IconTile backgroundColor={tone.background} size="small">
          <AppText
            variant="tileLetterSmall"
            maxFontSizeMultiplier={maxFontScale.tile}
            style={{ color: tone.foreground }}
          >
            {letter}
          </AppText>
        </IconTile>
        <View style={styles.headerText}>
          <AppText variant="cardTitle">{title}</AppText>
          <AppText variant="cardText" color="textSecondary">
            {question}
          </AppText>
        </View>
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={`${title}: ${question}`}
        multiline
        // The field grows with its text; the screen's ScrollView does the scrolling.
        scrollEnabled={false}
        textAlignVertical="top"
        style={styles.input}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing[4],
    gap: spacing[3],
  },
  header: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  headerText: {
    flex: 1,
  },
  input: {
    ...textStyles.body,
    color: colors.textPrimary,
    minHeight: sizes.inputMinHeight,
    backgroundColor: colors.background,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radii.inner,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[3],
  },
});
