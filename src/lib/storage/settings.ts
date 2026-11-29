import { getDatabase } from '@/lib/storage/database';

/**
 * App settings, kept in the `settings` table of the app database (ARCHITECTURE §5).
 * The only file that touches settings; features use hooks built on these functions.
 *
 * Values are stored as text, so booleans are saved as "true" / "false".
 * Synchronous on purpose: reading them on the first render means the app opens on the
 * right screen without waiting for a promise.
 *
 * Errors: reads never throw (a failed read counts as "not set", so the app falls back
 * to defaults instead of crashing on launch). Writes do throw, so the caller can tell
 * the user the choice wasn't saved.
 */

const KEYS = {
  onboardingCompleted: 'onboardingCompleted',
  reminderEnabled: 'reminderEnabled',
  reminderTime: 'reminderTime',
} as const;

function readItem(key: string): string | null {
  try {
    const row = getDatabase().getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      key,
    );
    return row?.value ?? null;
  } catch (error) {
    if (__DEV__) {
      console.warn(`Reading setting "${key}" failed, using the default:`, error);
    }
    return null;
  }
}

/** Inserts the key, or replaces its value if it already exists ("upsert"). */
function writeItem(key: string, value: string): void {
  getDatabase().runSync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value,
  );
}

function readBoolean(key: string): boolean | null {
  const value = readItem(key);
  return value === null ? null : value === 'true';
}

export function getOnboardingCompleted(): boolean {
  return readBoolean(KEYS.onboardingCompleted) ?? false;
}

export function setOnboardingCompleted(completed: boolean): void {
  writeItem(KEYS.onboardingCompleted, String(completed));
}

/** `time` is a 24h `HH:mm` key (see `toTimeKey` in lib/dates). */
export type StoredReminder = { enabled: boolean; time: string };

/** Null until the user has made a reminder choice (end of onboarding). */
export function getReminder(): StoredReminder | null {
  const enabled = readBoolean(KEYS.reminderEnabled);
  const time = readItem(KEYS.reminderTime);
  if (enabled === null || time === null) {
    return null;
  }
  return { enabled, time };
}

/** Both values are written in one transaction: either both are saved or neither. */
export function setReminder(reminder: StoredReminder): void {
  const db = getDatabase();
  db.withTransactionSync(() => {
    writeItem(KEYS.reminderEnabled, String(reminder.enabled));
    writeItem(KEYS.reminderTime, reminder.time);
  });
}

// DEV-ONLY: wipes every saved setting (deposits stay), used by the dev reset button.
// Remove before release.
export function clearAllSettings(): void {
  getDatabase().runSync('DELETE FROM settings');
}
