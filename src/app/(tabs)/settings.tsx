import { AppText } from '@/components/ui/app-text';
import { Screen } from '@/components/ui/screen';
import { DevResetButton } from '@/features/dev-tools/dev-reset-button'; // DEV-ONLY
import { settingsCopy } from '@/features/settings/copy';

/** Settings. Placeholder until the Settings ticket. */
export default function SettingsScreen() {
  return (
    <Screen>
      <AppText variant="title">{settingsCopy.title}</AppText>
      <AppText>{settingsCopy.placeholder}</AppText>
      {__DEV__ && <DevResetButton /> /* DEV-ONLY */}
    </Screen>
  );
}
