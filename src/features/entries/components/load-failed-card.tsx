import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { entriesCopy } from '@/features/entries/copy';
import { spacing } from '@/theme';

/** Shown instead of deposit numbers or lists when storage can't be read. */
export function LoadFailedCard() {
  return (
    // `accessible` groups the card, so VoiceOver reads both lines as one item.
    <Card style={styles.card} accessible>
      <AppText variant="cardTitle">{entriesCopy.depositsLoadFailed.title}</AppText>
      <AppText variant="cardText">{entriesCopy.depositsLoadFailed.message}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[2],
  },
});
