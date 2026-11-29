import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

/**
 * The app's single SQLite database (ARCHITECTURE §5): one file with a `settings` table
 * (key-value) and an `entries` table (one ESP deposit per local day).
 * Only files in `lib/storage/` use this; features go through their hooks.
 *
 * Synchronous on purpose: the data is tiny, and settings must be readable on the first
 * render so the app opens on the right screen.
 */

const DATABASE_NAME = 'mental-bank.db';

/**
 * Bump this and add a step in `migrate` whenever the schema changes. SQLite stores the
 * current number in the file itself (`PRAGMA user_version`), so each phone only runs
 * the steps it hasn't run yet. Never edit a step that has already shipped.
 */
const SCHEMA_VERSION = 1;

let database: SQLiteDatabase | null = null;

/** Opens the database on first use (and creates or upgrades its tables). */
export function getDatabase(): SQLiteDatabase {
  if (!database) {
    const opened = openDatabaseSync(DATABASE_NAME);
    migrate(opened);
    database = opened;
  }
  return database;
}

function migrate(db: SQLiteDatabase): void {
  // Connection settings go outside the transaction. WAL makes writes faster and safer.
  db.execSync('PRAGMA journal_mode = WAL;');

  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version;
  if (version === undefined) {
    throw new Error('Could not read the database schema version');
  }
  if (version > SCHEMA_VERSION) {
    throw new Error(`Database schema ${version} is newer than this app supports`);
  }
  if (version === SCHEMA_VERSION) {
    return;
  }

  // Schema changes and the version bump share one transaction: if anything fails,
  // all of it rolls back and the next launch tries again.
  db.withTransactionSync(() => {
    if (version < 1) {
      db.execSync(`
        CREATE TABLE settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
        CREATE TABLE entries (
          date TEXT PRIMARY KEY NOT NULL,
          effort TEXT NOT NULL,
          success TEXT NOT NULL,
          progress TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );
      `);
    }
    db.execSync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}
