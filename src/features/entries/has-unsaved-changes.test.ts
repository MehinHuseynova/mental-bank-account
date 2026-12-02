import { hasUnsavedChanges } from '@/features/entries/has-unsaved-changes';

const empty = { effort: '', success: '', progress: '' };
const saved = { effort: 'Ran', success: 'Shipped it', progress: 'Asked early' };

describe('hasUnsavedChanges', () => {
  test('empty form, nothing typed', () => {
    expect(hasUnsavedChanges(empty, empty)).toBe(false);
  });

  test('new deposit: any text counts', () => {
    expect(hasUnsavedChanges(empty, { ...empty, success: 'Good talk' })).toBe(true);
  });

  test('only spaces typed into an empty form', () => {
    expect(hasUnsavedChanges(empty, { ...empty, effort: '   ' })).toBe(false);
  });

  test('editing: opened and closed without changes', () => {
    expect(hasUnsavedChanges(saved, { ...saved })).toBe(false);
  });

  test('editing: a trailing space is not a change', () => {
    expect(hasUnsavedChanges(saved, { ...saved, progress: 'Asked early ' })).toBe(false);
  });

  test('editing: a changed text', () => {
    expect(hasUnsavedChanges(saved, { ...saved, effort: 'Ran 5 km' })).toBe(true);
  });

  test('editing: a cleared text', () => {
    expect(hasUnsavedChanges(saved, { ...saved, success: '' })).toBe(true);
  });
});
