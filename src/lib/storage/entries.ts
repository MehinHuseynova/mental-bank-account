import { todayKey } from '@/lib/dates';
import { getDatabase } from '@/lib/storage/database';

/**
 * ESP deposits, one row per local day in the `entries` table (ARCHITECTURE §5).
 *
 * Product rule enforced here, not only in the UI: only today's deposit can be created
 * or changed. Past days can always be read but never written, and a missed day stays empty.
 */

/** The three texts the user writes. */
export type EspTexts = { effort: string; success: string; progress: string };

/**
 * A saved deposit. `date` is the local day key (`YYYY-MM-DD`); `createdAt` and
 * `updatedAt` are exact moments as ISO timestamps.
 */
export type Entry = EspTexts & { date: string; createdAt: string; updatedAt: string };

/** Thrown when something tries to write a day that isn't today. */
export class EntryLockedError extends Error {
  constructor(date: string) {
    super(`The deposit for ${date} can't be changed: only today's deposit can.`);
    this.name = 'EntryLockedError';
  }
}

const SELECT_ENTRY = 'SELECT date, effort, success, progress, createdAt, updatedAt FROM entries';

/** The deposit for one day, or null if nothing was deposited that day. */
export function getEntry(date: string): Entry | null {
  return getDatabase().getFirstSync<Entry>(`${SELECT_ENTRY} WHERE date = ?`, date);
}

/**
 * How many days up to `upToDate` (today, included) have a deposit: the balance.
 * A deposit dated after today (see below) doesn't count until its day arrives.
 */
export function countEntries(upToDate: string): number {
  const row = getDatabase().getFirstSync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM entries WHERE date <= ?',
    upToDate,
  );
  return row?.count ?? 0;
}

/**
 * How many days from `fromDate` to `toDate` (date keys, both included) have a deposit.
 * Date keys sort like dates (`YYYY-MM-DD`), so `BETWEEN` is a correct day comparison.
 *
 * The upper bound matters: after moving to an earlier timezone, a deposit can be dated
 * "tomorrow" by the new local date, and it must not count yet (e.g. in this year's count).
 */
export function countEntriesBetween(fromDate: string, toDate: string): number {
  const row = getDatabase().getFirstSync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM entries WHERE date BETWEEN ? AND ?',
    fromDate,
    toDate,
  );
  return row?.count ?? 0;
}

/**
 * Every deposit up to `upToDate` (today, included), newest day first. A deposit dated
 * after today is left out until its day arrives, so lists and counts always agree.
 */
export function listEntries(upToDate: string): Entry[] {
  return getDatabase().getAllSync<Entry>(
    `${SELECT_ENTRY} WHERE date <= ? ORDER BY date DESC`,
    upToDate,
  );
}

/**
 * Creates or updates the deposit for `date`, which must be today.
 *
 * The caller passes the day it is saving for (the day the form was opened), instead of
 * this function picking "today" itself. So if the day changes while the user is
 * typing (23:58 → 00:01), the save is refused instead of filing yesterday's texts
 * under the new day.
 *
 * Throws `EntryLockedError` for any other day. Saving twice on the same day updates the
 * one row and keeps its `createdAt`.
 */
export function saveEntry(date: string, texts: EspTexts, now: Date = new Date()): Entry {
  if (date !== todayKey(now)) {
    throw new EntryLockedError(date);
  }
  const timestamp = now.toISOString();
  getDatabase().runSync(
    `INSERT INTO entries (date, effort, success, progress, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       effort = excluded.effort,
       success = excluded.success,
       progress = excluded.progress,
       updatedAt = excluded.updatedAt`,
    date,
    texts.effort,
    texts.success,
    texts.progress,
    timestamp,
    timestamp,
  );
  // Read back what is actually stored (including the original createdAt).
  const saved = getEntry(date);
  if (!saved) {
    throw new Error(`Saving the deposit for ${date} failed`);
  }
  return saved;
}
