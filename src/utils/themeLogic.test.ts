import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PALETTE,
  isValidPalette,
  isValidTheme,
  PALETTE_OPTIONS,
  PALETTE_STORAGE_KEY,
  readStoredPalette,
  writeStoredPalette,
  type ThemeStorageLike,
} from './themeLogic';

function createMemoryStorage(): ThemeStorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

test('PALETTE_OPTIONS includes all 4 OKLCH palettes with valid IDs', () => {
  assert.deepEqual(
    PALETTE_OPTIONS.map((p) => p.id),
    ['neutral', 'cobalt', 'warm', 'emerald'],
  );
  assert.equal(isValidPalette('cobalt'), true);
  assert.equal(isValidPalette('invalid'), false);
  assert.equal(isValidTheme('dark'), true);
  assert.equal(isValidTheme('blue'), false);
});

test('readStoredPalette and writeStoredPalette handle persistence and invalid values safely', () => {
  const storage = createMemoryStorage();
  assert.equal(readStoredPalette(storage), DEFAULT_PALETTE);

  storage.setItem(PALETTE_STORAGE_KEY, 'unknown-palette');
  assert.equal(readStoredPalette(storage), DEFAULT_PALETTE);

  writeStoredPalette(storage, 'emerald');
  assert.equal(readStoredPalette(storage), 'emerald');
  assert.equal(readStoredPalette(null), DEFAULT_PALETTE);
});
