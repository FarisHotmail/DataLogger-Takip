export const DAISY_THEMES = [
  { id: 'light', label: 'Light (Varsayılan)', scheme: 'light' },
  { id: 'dark', label: 'Dark (Karanlık)', scheme: 'dark' },
  { id: 'cupcake', label: 'Cupcake', scheme: 'light' },
  { id: 'bumblebee', label: 'Bumblebee', scheme: 'light' },
  { id: 'emerald', label: 'Emerald', scheme: 'light' },
  { id: 'corporate', label: 'Corporate', scheme: 'light' },
  { id: 'synthwave', label: 'Synthwave', scheme: 'dark' },
  { id: 'retro', label: 'Retro', scheme: 'light' },
  { id: 'cyberpunk', label: 'Cyberpunk', scheme: 'light' },
  { id: 'valentine', label: 'Valentine', scheme: 'light' },
  { id: 'halloween', label: 'Halloween', scheme: 'dark' },
  { id: 'garden', label: 'Garden', scheme: 'light' },
  { id: 'forest', label: 'Forest', scheme: 'dark' },
  { id: 'aqua', label: 'Aqua', scheme: 'dark' },
  { id: 'lofi', label: 'Lo-Fi', scheme: 'light' },
  { id: 'pastel', label: 'Pastel', scheme: 'light' },
  { id: 'fantasy', label: 'Fantasy', scheme: 'light' },
  { id: 'wireframe', label: 'Wireframe', scheme: 'light' },
  { id: 'black', label: 'Black', scheme: 'dark' },
  { id: 'luxury', label: 'Luxury', scheme: 'dark' },
  { id: 'dracula', label: 'Dracula', scheme: 'dark' },
  { id: 'cmyk', label: 'CMYK', scheme: 'light' },
  { id: 'autumn', label: 'Autumn', scheme: 'light' },
  { id: 'business', label: 'Business', scheme: 'dark' },
  { id: 'acid', label: 'Acid', scheme: 'light' },
  { id: 'lemonade', label: 'Lemonade', scheme: 'light' },
  { id: 'night', label: 'Night', scheme: 'dark' },
  { id: 'coffee', label: 'Coffee', scheme: 'dark' },
  { id: 'winter', label: 'Winter', scheme: 'light' },
  { id: 'dim', label: 'Dim', scheme: 'dark' },
  { id: 'nord', label: 'Nord', scheme: 'light' },
  { id: 'sunset', label: 'Sunset', scheme: 'dark' },
  { id: 'caramellatte', label: 'Caramellatte', scheme: 'light' },
  { id: 'abyss', label: 'Abyss', scheme: 'dark' },
  { id: 'silk', label: 'Silk', scheme: 'light' },
] as const;

export type DaisyThemeId = (typeof DAISY_THEMES)[number]['id'];

export interface DaisyThemeOption {
  id: DaisyThemeId;
  label: string;
  scheme: 'light' | 'dark';
}

export const THEME_STORAGE_KEY = 'enlog_theme';
export const DEFAULT_LIGHT_THEME: DaisyThemeId = 'light';
export const DEFAULT_DARK_THEME: DaisyThemeId = 'dark';

const ALL_THEME_IDS = new Set<string>(DAISY_THEMES.map((t) => t.id));
export const DARK_DAISY_THEMES: ReadonlySet<DaisyThemeId> = new Set(
  DAISY_THEMES.filter((t) => t.scheme === 'dark').map((t) => t.id),
);

export const LIGHT_DAISY_THEME_OPTIONS: DaisyThemeOption[] = DAISY_THEMES.filter(
  (t) => t.scheme === 'light',
);

export const DARK_DAISY_THEME_OPTIONS: DaisyThemeOption[] = DAISY_THEMES.filter(
  (t) => t.scheme === 'dark',
);

export interface ThemeStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isValidTheme(value: unknown): value is DaisyThemeId {
  return typeof value === 'string' && ALL_THEME_IDS.has(value);
}

export function isDarkDaisyTheme(theme: DaisyThemeId): boolean {
  return DARK_DAISY_THEMES.has(theme);
}

export function readStoredTheme(
  storage: ThemeStorageLike | null,
  fallback: DaisyThemeId = DEFAULT_LIGHT_THEME,
): DaisyThemeId {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(THEME_STORAGE_KEY);
    return isValidTheme(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredTheme(
  storage: ThemeStorageLike | null,
  theme: DaisyThemeId,
): void {
  if (!storage) return;
  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota / access errors
  }
}
