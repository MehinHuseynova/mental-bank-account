/**
 * TESTS ONLY: a stand-in for `expo-sqlite` in jest, where the native module doesn't exist.
 * It runs the same SQL on Node's built-in SQLite (`node:sqlite`, Node 22.5+) in memory,
 * so storage tests check real queries, constraints and transactions.
 *
 * Use it in a test file with:
 *   jest.mock('expo-sqlite', () => jest.requireActual('@/lib/storage/testing/fake-expo-sqlite'));
 *
 * Only the synchronous methods the app uses are implemented. Add more here if storage
 * code starts using them. The app never imports this file, so it isn't in the app bundle.
 */

// The few node:sqlite types used here, declared locally: enabling Node's global types
// for the whole project would clash with React Native's (e.g. setTimeout).
type NodeStatement = {
  run(...params: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  get(...params: unknown[]): unknown;
  all(...params: unknown[]): unknown[];
};
type NodeDatabase = {
  exec(sql: string): void;
  prepare(sql: string): NodeStatement;
};

// eslint-disable-next-line @typescript-eslint/no-require-imports -- built-in module, only loaded in jest
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (path: string) => NodeDatabase;
};

/** expo-sqlite accepts params as one array or as separate arguments. */
function toParams(params: unknown[]): unknown[] {
  return params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
}

/** Node returns rows with a null prototype; copy them into plain objects. */
function toPlainRow<T>(row: unknown): T {
  return { ...(row as object) } as T;
}

class FakeSQLiteDatabase {
  private db: NodeDatabase = new DatabaseSync(':memory:');

  execSync(source: string): void {
    this.db.exec(source);
  }

  runSync(source: string, ...params: unknown[]) {
    const result = this.db.prepare(source).run(...toParams(params));
    return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
  }

  getFirstSync<T>(source: string, ...params: unknown[]): T | null {
    const row = this.db.prepare(source).get(...toParams(params));
    return row === undefined ? null : toPlainRow<T>(row);
  }

  getAllSync<T>(source: string, ...params: unknown[]): T[] {
    return this.db
      .prepare(source)
      .all(...toParams(params))
      .map((row) => toPlainRow<T>(row));
  }

  withTransactionSync(task: () => void): void {
    this.db.exec('BEGIN');
    try {
      task();
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
}

/** Every call opens a new, empty in-memory database. */
export function openDatabaseSync(): FakeSQLiteDatabase {
  return new FakeSQLiteDatabase();
}
