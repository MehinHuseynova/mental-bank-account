// DEV-ONLY: this whole folder is a developer tool. Remove it before release
// (search the project for "DEV-ONLY" to find every line that belongs to it).
import { reloadAppAsync } from 'expo';

import { TextButton } from '@/components/ui/text-button';
import { clearAllSettings } from '@/lib/storage/settings';

/**
 * Wipes the saved settings and reloads the app, so it starts fresh at onboarding
 * (as on a new install). Reloading means the providers re-read storage on their first
 * render; no reset logic is needed in the app code itself.
 *
 * Uses Expo's `reloadAppAsync`, not React Native's `DevSettings.reload`: the RN one
 * restarts only the bare JS runtime, so in Expo Go the Expo native modules are missing
 * afterwards ("Cannot find native module 'ExpoAsset'").
 */
export function resetAppData() {
  clearAllSettings();
  reloadAppAsync('Dev reset').catch((error: unknown) => {
    console.warn('Reloading after the dev reset failed. Reload manually (press r):', error);
  });
}

/** Strings are inline on purpose: users never see this, so they don't belong in copy.ts. */
export function DevResetButton() {
  return <TextButton label="Reset app data (dev only)" color="textMuted" onPress={resetAppData} />;
}
