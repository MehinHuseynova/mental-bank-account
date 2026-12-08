import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { PrimaryButton } from '@/components/ui/primary-button';
import type { BoostCard } from '@/features/entries/boost';
import { LoadFailedCard } from '@/features/entries/components/load-failed-card';
import { entriesCopy } from '@/features/entries/copy';
import { useBoost } from '@/features/entries/hooks/use-boost';
import { formatMonthDay, parseDateKey } from '@/lib/dates';
import { colors, layout, maxFontScale, radii, sizes, spacing } from '@/theme';

const copy = entriesCopy.boost;

/** "I need a boost": one Effort, one Success and one Progress from past deposits. */
export function BoostScreen() {
  const { cards, totalCount, loadFailed, again, canShuffle } = useBoost();
  // The native header covers the top; the button needs the bottom inset.
  const insets = useSafeAreaInsets();

  // The boost buttons are disabled before the first deposit, but a link can still open
  // /boost directly (app scheme). With nothing to show, leave instead of a blank screen:
  // back to the tabs already underneath (the root layout's anchor), so the stack doesn't
  // get a second copy of the tabs; only without anything underneath, replace with Today.
  const nothingToShow = !loadFailed && cards.length === 0;
  useEffect(() => {
    if (!nothingToShow) {
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, [nothingToShow]);

  if (nothingToShow) {
    return null;
  }

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.header}>
          <View style={styles.star}>
            <SymbolView name="star.fill" size={sizes.boostStarIcon} tintColor={colors.coin} />
          </View>
          <View style={styles.headerText}>
            <AppText
              variant="titleSmall"
              accessibilityRole="header"
              maxFontSizeMultiplier={maxFontScale.title}
            >
              {copy.title}
            </AppText>
            {loadFailed ? null : <AppText variant="cardText">{copy.subtitle(totalCount)}</AppText>}
          </View>
        </View>

        {loadFailed ? <LoadFailedCard /> : null}
        {cards.map((card) => (
          <BoostCardView key={card.field} card={card} />
        ))}
      </ScrollView>

      {canShuffle ? (
        <View style={styles.footer}>
          <PrimaryButton label={copy.again} icon="star.fill" tone="boost" onPress={again} />
        </View>
      ) : null}
    </View>
  );
}

/** One card: the E / S / P tile, "Progress · Nov 10", and the text. */
function BoostCardView({ card }: { card: BoostCard }) {
  const esp = entriesCopy.esp[card.field];
  const meta = copy.cardMeta(esp.title, formatMonthDay(parseDateKey(card.date)));
  return (
    // One VoiceOver item: "Progress · Nov 10, Ran 5 km without stopping…".
    <Card style={styles.card} accessible accessibilityLabel={`${meta}, ${card.text}`}>
      <View style={styles.meta}>
        <IconTile backgroundColor={colors[card.field].background} size="small">
          <AppText
            variant="tileLetterSmall"
            maxFontSizeMultiplier={maxFontScale.tile}
            style={{ color: colors[card.field].foreground }}
          >
            {esp.letter}
          </AppText>
        </IconTile>
        <AppText variant="label" color="textMuted" style={styles.metaText}>
          {meta}
        </AppText>
      </View>
      <AppText variant="cardTitle">{card.text}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.boostBackground,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: spacing[3],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[2],
    paddingBottom: spacing[6],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginBottom: spacing[8],
  },
  star: {
    width: sizes.boostStar,
    height: sizes.boostStar,
    borderRadius: radii.pill,
    backgroundColor: colors.highlightSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: spacing[1],
  },
  card: {
    gap: spacing[3],
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  metaText: {
    flexShrink: 1,
  },
  footer: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[3],
    paddingBottom: spacing[4],
  },
});
