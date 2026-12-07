import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { IconTile } from '@/components/ui/icon-tile';
import { entriesCopy } from '@/features/entries/copy';
import type { EspTexts } from '@/lib/storage/entries';
import { colors, maxFontScale, spacing } from '@/theme';

const FIELDS = ['effort', 'success', 'progress'] as const;

type EspRowsProps = {
  texts: EspTexts;
  /** Smaller text, e.g. today's deposit on Today (Today · after deposit.png). */
  compact?: boolean;
};

/** A saved deposit's three texts, each with its E / S / P tile. Read-only. */
export function EspRows({ texts, compact = false }: EspRowsProps) {
  return (
    <View style={compact ? styles.listCompact : styles.list}>
      {FIELDS.map((field) => {
        const esp = entriesCopy.esp[field];
        return (
          // One VoiceOver item per text: "Effort: Went for a run…" instead of just "E".
          <View
            key={field}
            style={styles.row}
            accessible
            accessibilityLabel={`${esp.title}: ${texts[field]}`}
          >
            <IconTile backgroundColor={colors[field].background} size="tiny">
              <AppText
                variant="tileLetterTiny"
                maxFontSizeMultiplier={maxFontScale.tile}
                style={{ color: colors[field].foreground }}
              >
                {esp.letter}
              </AppText>
            </IconTile>
            <AppText
              variant={compact ? 'cardText' : 'entryText'}
              color="textPrimary"
              style={styles.text}
            >
              {texts[field]}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing[4],
  },
  listCompact: {
    gap: spacing[3],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  text: {
    flex: 1,
  },
});
