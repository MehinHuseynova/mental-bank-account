import type { EspTexts } from '@/lib/storage/entries';

/**
 * True if any of the three texts differs from what the form opened with.
 * Leading/trailing spaces don't count: saving trims them, so they'd change nothing.
 */
export function hasUnsavedChanges(initial: EspTexts, current: EspTexts): boolean {
  return (['effort', 'success', 'progress'] as const).some(
    (field) => initial[field].trim() !== current[field].trim(),
  );
}
