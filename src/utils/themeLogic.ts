export type ThemeMode = 'light' | 'dark';
export type PaletteId = 'neutral' | 'cobalt' | 'warm' | 'emerald';

export const THEME_STORAGE_KEY = 'enlog_theme';
export const PALETTE_STORAGE_KEY = 'enlog_palette';
export const DEFAULT_PALETTE: PaletteId = 'neutral';

export interface PaletteOption {
  id: PaletteId;
  label: string;
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  { id: 'neutral', label: 'Nötr' },
  { id: 'cobalt', label: 'Kobalt' },
  { id: 'warm', label: 'Sıcak' },
  { id: 'emerald', label: 'Zümrüt' },
];

export interface ThemeStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isValidPalette(value: unknown): value is PaletteId {
  return (
    value === 'neutral' ||
    value === 'cobalt' ||
    value === 'warm' ||
    value === 'emerald'
  );
}

export function readStoredPalette(storage: ThemeStorageLike | null): PaletteId {
  if (!storage) return DEFAULT_PALETTE;
  try {
    const raw = storage.getItem(PALETTE_STORAGE_KEY);
    return isValidPalette(raw) ? raw : DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

export function writeStoredPalette(
  storage: ThemeStorageLike | null,
  palette: PaletteId,
): void {
  if (!storage) return;
  try {
    storage.setItem(PALETTE_STORAGE_KEY, palette);
  } catch {
    // Ignore storage quota / access errors
  }
}

export function isValidTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}
