import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { PrimaryButton } from '@/components/ui/primary-button';
import { EspInputCard } from '@/features/entries/components/esp-input-card';
import { entriesCopy } from '@/features/entries/copy';
import { hasUnsavedChanges } from '@/features/entries/has-unsaved-changes';
import { useTodayEntry } from '@/features/entries/hooks/use-today-entry';
import { formatLongDate } from '@/lib/dates';
import { EntryLockedError, type EspTexts } from '@/lib/storage/entries';
import { colors, layout, maxFontScale, sizes, spacing } from '@/theme';

const FIELDS = ['effort', 'success', 'progress'] as const;

type DepositFormProps = {
  /** Called after ✕, and after saving an edit of today's deposit. */
  onClose: () => void;
  /**
   * Called after the first save of the day (no deposit existed when the form opened),
   * with the moment the form opened: the deposit is saved under that day.
   */
  onFirstSave: (savedFor: Date) => void;
  /** Called after the user dismisses the "couldn't save" alert. */
  onSaveFailed: () => void;
};

/** Today's deposit: one text each for Effort, Success and Progress. Edits today's entry if it exists. */
export function DepositForm({ onClose, onFirstSave, onSaveFailed }: DepositFormProps) {
  const { openedAt, entry, loadFailed, save } = useTodayEntry();
  // Insets from the hook, not <SafeAreaView>: inside a fullScreenModal the native
  // SafeAreaView measured 0, so the title ran under the status bar.
  const insets = useSafeAreaInsets();
  // Blocks a second tap on Deposit while saving/closing. A ref (not state) because the
  // second tap can arrive before React re-renders; a ref changes immediately.
  const savingRef = useRef(false);
  // What the form opened with, kept to tell whether anything changed.
  const [initialTexts] = useState<EspTexts>(() => ({
    effort: entry?.effort ?? '',
    success: entry?.success ?? '',
    progress: entry?.progress ?? '',
  }));
  const [texts, setTexts] = useState(initialTexts);

  // A deposit is Effort + Success + Progress: all three need text.
  const canSave = FIELDS.every((field) => texts[field].trim() !== '');

  // ✕ closes right away unless something would be lost; then it asks first.
  const handleClose = () => {
    if (!hasUnsavedChanges(initialTexts, texts)) {
      onClose();
      return;
    }
    Alert.alert(entriesCopy.discardChanges.title, entriesCopy.discardChanges.message, [
      { text: entriesCopy.discardChanges.keepEditing, style: 'cancel' },
      { text: entriesCopy.discardChanges.discard, style: 'destructive', onPress: onClose },
    ]);
  };

  const handleSave = () => {
    if (savingRef.current) {
      return;
    }
    savingRef.current = true;
    try {
      save({
        effort: texts.effort.trim(),
        success: texts.success.trim(),
        progress: texts.progress.trim(),
      });
      // `entry` is what the form opened with: null means this save created today's deposit.
      if (entry === null) {
        onFirstSave(openedAt);
      } else {
        onClose();
      }
    } catch (error) {
      // Midnight passed while typing: that day is locked, so explain and close the form.
      if (error instanceof EntryLockedError) {
        Alert.alert(entriesCopy.dayEnded.title, entriesCopy.dayEnded.message, [
          { text: entriesCopy.dayEnded.ok, onPress: onClose },
        ]);
        return;
      }
      // Anything else: tell the user, then leave the form. savingRef stays set so the
      // button can't fire again while the alert is up.
      if (__DEV__) {
        console.warn('Saving the deposit failed:', error);
      }
      Alert.alert(entriesCopy.saveFailed.title, entriesCopy.saveFailed.message, [
        { text: entriesCopy.saveFailed.ok, onPress: onSaveFailed },
      ]);
    }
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
      {/* "padding" lifts the button above the keyboard on iOS. */}
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <AppText variant="title" maxFontSizeMultiplier={maxFontScale.title}>
              {entriesCopy.depositTitle}
            </AppText>
            <AppText color="textMuted" maxFontSizeMultiplier={maxFontScale.title}>
              {formatLongDate(openedAt)}
            </AppText>
          </View>
          <IconButton symbol="xmark" accessibilityLabel={entriesCopy.close} onPress={handleClose} />
        </View>

        {loadFailed ? (
          <View style={styles.cards}>
            <AppText variant="cardTitle">{entriesCopy.loadFailed.title}</AppText>
            <AppText>{entriesCopy.loadFailed.message}</AppText>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.flex}
              contentContainerStyle={styles.cards}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled"
            >
              {FIELDS.map((field) => (
                <EspInputCard
                  key={field}
                  {...entriesCopy.esp[field]}
                  tone={colors[field]}
                  value={texts[field]}
                  onChangeText={(text) => setTexts((current) => ({ ...current, [field]: text }))}
                />
              ))}
            </ScrollView>

            <View style={styles.footer}>
              <PrimaryButton
                label={entriesCopy.depositButton}
                disabled={!canSave}
                onPress={handleSave}
              />
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[4],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[5],
  },
  headerText: {
    flex: 1,
  },
  cards: {
    gap: spacing[4],
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingBottom: spacing[6],
  },
  footer: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[4],
    paddingBottom: spacing[2],
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
});
