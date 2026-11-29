import { getDatabase } from '@/lib/storage/database';
import {
  clearAllSettings,
  getOnboardingCompleted,
  getReminder,
  setOnboardingCompleted,
  setReminder,
} from '@/lib/storage/settings';

jest.mock('expo-sqlite', () => jest.requireActual('@/lib/storage/testing/fake-expo-sqlite'));

beforeEach(() => {
  getDatabase().execSync('DELETE FROM settings; DELETE FROM entries;');
});

describe('onboardingCompleted', () => {
  test('is false until onboarding is finished', () => {
    expect(getOnboardingCompleted()).toBe(false);
  });

  test('is remembered once set', () => {
    setOnboardingCompleted(true);
    expect(getOnboardingCompleted()).toBe(true);
  });
});

describe('reminder', () => {
  test('is null until the user has chosen', () => {
    expect(getReminder()).toBeNull();
  });

  test('saving again replaces the previous choice', () => {
    setReminder({ enabled: true, time: '21:30' });
    setReminder({ enabled: false, time: '22:15' });
    expect(getReminder()).toEqual({ enabled: false, time: '22:15' });
  });
});

describe('clearAllSettings (dev reset)', () => {
  test('clears settings but keeps deposits', () => {
    setOnboardingCompleted(true);
    setReminder({ enabled: true, time: '21:30' });
    getDatabase().runSync(
      "INSERT INTO entries VALUES ('2026-11-25', 'e', 's', 'p', 'created', 'updated')",
    );

    clearAllSettings();

    expect(getOnboardingCompleted()).toBe(false);
    expect(getReminder()).toBeNull();
    expect(getDatabase().getAllSync('SELECT date FROM entries')).toEqual([{ date: '2026-11-25' }]);
  });
});
