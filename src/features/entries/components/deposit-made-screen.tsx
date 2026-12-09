import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrainYear } from '@/assets/illustrations/brain-year';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { entriesCopy } from '@/features/entries/copy';
import { readTodaySummary } from '@/features/entries/hooks/use-today-summary';
import { useReminderSettings } from '@/features/reminder/hooks/use-reminder-settings';
import { colors, fonts, layout, maxFontScale, radii, sizes, spacing } from '@/theme';

const copy = entriesCopy.depositMade;

/** In the design the brain is about 72% as wide as the circle behind it. */
const BRAIN_WIDTH = sizes.illustration * 0.72;

type DepositMadeScreenProps = {
  /** "Done": back to Today. */
  onDone: () => void;
  /** "See all deposits": to the Deposits tab. */
  onSeeAll: () => void;
};

/**
 * Shown after the first save of the day (not after an edit): the brain with one more
 * light, the new balance, the next reminder, and two ways out.
 */
export function DepositMadeScreen({ onDone, onSeeAll }: DepositMadeScreenProps) {
  // Read once, right after saving, so the numbers include today's deposit. Deliberately
  // not live: a refresh at New Year's midnight would empty the brain this screen celebrates.
  const [{ totalCount, yearCount, loadFailed }] = useState(readTodaySummary);
  const reminder = useReminderSettings();
  // Insets from the hook, like the deposit form: inside a fullScreenModal the native
  // SafeAreaView measured 0.
  const insets = useSafeAreaInsets();
  // Lets only the first tap leave, so a quick double tap can't close two screens.
  const leavingRef = useRef(false);
  const leaveOnce = (leave: () => void) => () => {
    if (leavingRef.current) {
      return;
    }
    leavingRef.current = true;
    leave();
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.illustration}>
          <BrainYear width={BRAIN_WIDTH} litCount={yearCount} />
          <View style={styles.badge}>
            <AppText variant="label" color="onPrimary">
              {copy.badge}
            </AppText>
          </View>
        </View>

        <AppText
          variant="title"
          accessibilityRole="header"
          maxFontSizeMultiplier={maxFontScale.title}
          style={styles.center}
        >
          {copy.title}
        </AppText>

        <View>
          <AppText color="textSecondary" style={styles.center}>
            {copy.saved}
          </AppText>
          {/* Without real numbers, leave the balance out instead of showing 0. */}
          {loadFailed ? null : (
            <AppText color="textSecondary" style={styles.center}>
              {copy.balanceBefore}
              <AppText color="textPrimary" style={styles.bold}>
                {copy.balanceValue(totalCount)}
              </AppText>
              {copy.balanceAfter}
            </AppText>
          )}
        </View>

        <Card
          style={styles.reminderCard}
          accessible
          // The text only: otherwise VoiceOver also reads the moon symbol ("do not disturb").
          accessibilityLabel={
            reminder.enabled
              ? `${copy.nextReminderLabel}${copy.nextReminderValue}`
              : copy.reminderOff
          }
        >
          <SymbolView name="moon" size={sizes.icon.large} tintColor={colors.progress.foreground} />
          <AppText variant="cardText" color="textPrimary" style={styles.reminderText}>
            {reminder.enabled ? (
              <>
                {copy.nextReminderLabel}
                {/* TODO(reminder ticket): the real time, e.g. "tomorrow, 9:30 PM". */}
                <AppText variant="cardText" color="textPrimary" style={styles.bold}>
                  {copy.nextReminderValue}
                </AppText>
              </>
            ) : (
              copy.reminderOff
            )}
          </AppText>
        </Card>
      </View>

      <View style={styles.footer}>
        <PrimaryButton label={copy.done} onPress={leaveOnce(onDone)} />
        <TextButton label={copy.seeAll} onPress={leaveOnce(onSeeAll)} style={styles.centered} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing[5],
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  illustration: {
    width: sizes.illustration,
    height: sizes.illustration,
    borderRadius: radii.pill,
    backgroundColor: colors.illustrationBg,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[3],
  },
  badge: {
    position: 'absolute',
    top: spacing[4],
    right: spacing[3],
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
  },
  center: {
    textAlign: 'center',
  },
  centered: {
    alignSelf: 'center',
  },
  bold: {
    fontFamily: fonts.bold,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[4],
  },
  reminderText: {
    flexShrink: 1,
  },
  footer: {
    gap: spacing[2],
    alignItems: 'stretch',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingBottom: spacing[4],
  },
});
