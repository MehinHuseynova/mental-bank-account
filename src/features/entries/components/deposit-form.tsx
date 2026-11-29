import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { PrimaryButton } from '@/components/ui/primary-button';
import { EspInputCard } from '@/features/entries/components/esp-input-card';
import { entriesCopy } from '@/features/entries/copy';
import { useTodayEntry } from '@/features/entries/hooks/use-today-entry';
import { formatLongDate } from '@/lib/dates';
import { EntryLockedError, type EspTexts } from '@/lib/storage/entries';
import { colors, layout, sizes, spacing } from '@/theme';

const FIELDS = ['effort', 'success', 'progress'] as const;

type DepositFormProps = {
  /** Called after ✕, and after a successful save. */
  onClose: () => void;
};

/** Today's deposit: one text each for Effort, Success and Progress. Edits today's entry if it exists. */
export function DepositForm({ onClose }: DepositFormProps) {
  const { openedAt, entry, loadFailed, save } = useTodayEntry();
  // Blocks a second tap on Deposit while saving/closing. A ref (not state) because the
  // second tap can arrive before React re-renders; a ref changes immediately.
  const savingRef = useRef(false);
  const [texts, setTexts] = useState<EspTexts>(() => ({
    effort: entry?.effort ?? '',
    success: entry?.success ?? '',
    progress: entry?.progress ?? '',
  }));

  // A deposit is Effort + Success + Progress: all three need text.
  const canSave = FIELDS.every((field) => texts[field].trim() !== '');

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
      onClose();
    } catch (error) {
      // Midnight passed while typing: that day is locked, so explain and close the form.
      if (error instanceof EntryLockedError) {
        Alert.alert(entriesCopy.dayEnded.title, entriesCopy.dayEnded.message, [
          { text: entriesCopy.dayEnded.ok, onPress: onClose },
        ]);
        return;
      }
      // Anything else: keep the form open so nothing typed is lost, and allow another try.
      savingRef.current = false;
      if (__DEV__) {
        console.warn('Saving the deposit failed:', error);
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* "padding" lifts the button above the keyboard on iOS. */}
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <AppText variant="title">{entriesCopy.depositTitle}</AppText>
            <AppText color="textMuted">{formatLongDate(openedAt)}</AppText>
          </View>
          <IconButton symbol="xmark" accessibilityLabel={entriesCopy.close} onPress={onClose} />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
