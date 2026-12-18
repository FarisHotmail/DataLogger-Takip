import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAISY_THEMES,
  DARK_DAISY_THEME_OPTIONS,
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  isDarkDaisyTheme,
  isValidTheme,
  LIGHT_DAISY_THEME_OPTIONS,
  readStoredTheme,
  THEME_STORAGE_KEY,
  writeStoredTheme,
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

test('DAISY_THEMES exposes all 35 built-in DaisyUI themes across light and dark schemes', () => {
  assert.equal(DAISY_THEMES.length, 35);
  assert.equal(LIGHT_DAISY_THEME_OPTIONS.length, 21);
  assert.equal(DARK_DAISY_THEME_OPTIONS.length, 14);

  for (const required of [
    'light',
    'dark',
    'cupcake',
    'cyberpunk',
    'synthwave',
    'dracula',
    'retro',
    'caramellatte',
  ]) {
    assert.equal(isValidTheme(required), true);
  }
  assert.equal(isValidTheme('nonexistent-theme'), false);
});

test('isDarkDaisyTheme accurately classifies dark vs light DaisyUI themes', () => {
  assert.equal(isDarkDaisyTheme('dark'), true);
  assert.equal(isDarkDaisyTheme('synthwave'), true);
  assert.equal(isDarkDaisyTheme('dracula'), true);
  assert.equal(isDarkDaisyTheme('abyss'), true);

  assert.equal(isDarkDaisyTheme('light'), false);
  assert.equal(isDarkDaisyTheme('cupcake'), false);
  assert.equal(isDarkDaisyTheme('cyberpunk'), false);
  assert.equal(isDarkDaisyTheme('retro'), false);
  assert.equal(isDarkDaisyTheme('caramellatte'), false);
});

test('readStoredTheme and writeStoredTheme safely persist and validate DaisyUI themes', () => {
  const storage = createMemoryStorage();
  assert.equal(readStoredTheme(storage), DEFAULT_LIGHT_THEME);
  assert.equal(readStoredTheme(storage, DEFAULT_DARK_THEME), DEFAULT_DARK_THEME);

  storage.setItem(THEME_STORAGE_KEY, 'unknown-theme');
  assert.equal(readStoredTheme(storage), DEFAULT_LIGHT_THEME);

  writeStoredTheme(storage, 'caramellatte');
  assert.equal(readStoredTheme(storage), 'caramellatte');

  writeStoredTheme(storage, 'dracula');
  assert.equal(readStoredTheme(storage), 'dracula');

  assert.equal(readStoredTheme(null), DEFAULT_LIGHT_THEME);
});
