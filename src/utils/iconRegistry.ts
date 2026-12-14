export type IconPackId = 'lucide' | 'ph' | 'mdi' | 'tabler';

export interface IconPackOption {
  id: IconPackId;
  label: string;
}

export const ICON_PACKS: IconPackOption[] = [
  { id: 'lucide', label: 'Lucide' },
  { id: 'ph', label: 'Phosphor' },
  { id: 'mdi', label: 'Material (MDI)' },
  { id: 'tabler', label: 'Tabler' },
];

export const DEFAULT_ICON_PACK: IconPackId = 'lucide';
export const ICON_PACK_STORAGE_KEY = 'fasdat_icon_pack_v1';
export const ICON_CACHE_STORAGE_KEY = 'fasdat_iconify_svg_cache_v1';

export type IconKey =
  | 'sun'
  | 'moon'
  | 'plus'
  | 'trash'
  | 'download'
  | 'chevronDown'
  | 'search'
  | 'reset'
  | 'checkCircle'
  | 'clock'
  | 'alertTriangle'
  | 'note'
  | 'arrowRight'
  | 'users'
  | 'shield'
  | 'user'
  | 'history'
  | 'login'
  | 'logout'
  | 'key'
  | 'close'
  | 'eye'
  | 'eyeOff'
  | 'palette'
  | 'undo'
  | 'wifiOff'
  | 'swatch';

/**
 * Semantic dictionary mapping UI concepts to exact per-library Iconify IDs.
 * Avoids broken icons caused by naive prefix swapping across libraries
 * (e.g. lucide:search -> ph:magnifying-glass -> mdi:magnify).
 */
export const ICON_MAP: Record<IconKey, Record<IconPackId, string>> = {
  sun: {
    lucide: 'lucide:sun',
    ph: 'ph:sun',
    mdi: 'mdi:white-balance-sunny',
    tabler: 'tabler:sun',
  },
  moon: {
    lucide: 'lucide:moon',
    ph: 'ph:moon',
    mdi: 'mdi:weather-night',
    tabler: 'tabler:moon',
  },
  plus: {
    lucide: 'lucide:plus',
    ph: 'ph:plus',
    mdi: 'mdi:plus',
    tabler: 'tabler:plus',
  },
  trash: {
    lucide: 'lucide:trash-2',
    ph: 'ph:trash',
    mdi: 'mdi:trash-can-outline',
    tabler: 'tabler:trash',
  },
  download: {
    lucide: 'lucide:download',
    ph: 'ph:download-simple',
    mdi: 'mdi:download',
    tabler: 'tabler:download',
  },
  chevronDown: {
    lucide: 'lucide:chevron-down',
    ph: 'ph:caret-down',
    mdi: 'mdi:chevron-down',
    tabler: 'tabler:chevron-down',
  },
  search: {
    lucide: 'lucide:search',
    ph: 'ph:magnifying-glass',
    mdi: 'mdi:magnify',
    tabler: 'tabler:search',
  },
  reset: {
    lucide: 'lucide:rotate-ccw',
    ph: 'ph:arrow-counter-clockwise',
    mdi: 'mdi:restore',
    tabler: 'tabler:rotate',
  },
  checkCircle: {
    lucide: 'lucide:check-circle-2',
    ph: 'ph:check-circle',
    mdi: 'mdi:check-circle-outline',
    tabler: 'tabler:circle-check',
  },
  clock: {
    lucide: 'lucide:clock',
    ph: 'ph:clock',
    mdi: 'mdi:clock-outline',
    tabler: 'tabler:clock',
  },
  alertTriangle: {
    lucide: 'lucide:alert-triangle',
    ph: 'ph:warning',
    mdi: 'mdi:alert-outline',
    tabler: 'tabler:alert-triangle',
  },
  note: {
    lucide: 'lucide:file-text',
    ph: 'ph:note',
    mdi: 'mdi:file-document-outline',
    tabler: 'tabler:file-text',
  },
  arrowRight: {
    lucide: 'lucide:arrow-right',
    ph: 'ph:arrow-right',
    mdi: 'mdi:arrow-right',
    tabler: 'tabler:arrow-right',
  },
  users: {
    lucide: 'lucide:users',
    ph: 'ph:users',
    mdi: 'mdi:account-group-outline',
    tabler: 'tabler:users',
  },
  shield: {
    lucide: 'lucide:shield',
    ph: 'ph:shield-check',
    mdi: 'mdi:shield-account-outline',
    tabler: 'tabler:shield',
  },
  user: {
    lucide: 'lucide:user',
    ph: 'ph:user',
    mdi: 'mdi:account-outline',
    tabler: 'tabler:user',
  },
  history: {
    lucide: 'lucide:history',
    ph: 'ph:clock-counter-clockwise',
    mdi: 'mdi:history',
    tabler: 'tabler:history',
  },
  login: {
    lucide: 'lucide:log-in',
    ph: 'ph:sign-in',
    mdi: 'mdi:login',
    tabler: 'tabler:login',
  },
  logout: {
    lucide: 'lucide:log-out',
    ph: 'ph:sign-out',
    mdi: 'mdi:logout',
    tabler: 'tabler:logout',
  },
  key: {
    lucide: 'lucide:key-round',
    ph: 'ph:key',
    mdi: 'mdi:key-outline',
    tabler: 'tabler:key',
  },
  close: {
    lucide: 'lucide:x',
    ph: 'ph:x',
    mdi: 'mdi:close',
    tabler: 'tabler:x',
  },
  eye: {
    lucide: 'lucide:eye',
    ph: 'ph:eye',
    mdi: 'mdi:eye-outline',
    tabler: 'tabler:eye',
  },
  eyeOff: {
    lucide: 'lucide:eye-off',
    ph: 'ph:eye-slash',
    mdi: 'mdi:eye-off-outline',
    tabler: 'tabler:eye-off',
  },
  palette: {
    lucide: 'lucide:palette',
    ph: 'ph:swatches',
    mdi: 'mdi:palette-outline',
    tabler: 'tabler:palette',
  },
  undo: {
    lucide: 'lucide:undo-2',
    ph: 'ph:arrow-u-up-left',
    mdi: 'mdi:undo',
    tabler: 'tabler:arrow-back-up',
  },
  wifiOff: {
    lucide: 'lucide:wifi-off',
    ph: 'ph:wifi-slash',
    mdi: 'mdi:wifi-off',
    tabler: 'tabler:wifi-off',
  },
  swatch: {
    lucide: 'lucide:swatch-book',
    ph: 'ph:paint-bucket',
    mdi: 'mdi:format-color-fill',
    tabler: 'tabler:color-swatch',
  },
};

export function isValidIconPack(value: unknown): value is IconPackId {
  return (
    value === 'lucide' ||
    value === 'ph' ||
    value === 'mdi' ||
    value === 'tabler'
  );
}

export function resolveIconName(pack: IconPackId, key: IconKey): string {
  return ICON_MAP[key][pack];
}

export function splitIconId(iconId: string): { prefix: string; name: string } {
  const idx = iconId.indexOf(':');
  if (idx === -1) return { prefix: '', name: iconId };
  return {
    prefix: iconId.slice(0, idx),
    name: iconId.slice(idx + 1),
  };
}

export class ActiveIconTracker {
  private counts = new Map<IconKey, number>();

  mount(key: IconKey): void {
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
  }

  unmount(key: IconKey): void {
    const prev = this.counts.get(key) ?? 0;
    if (prev <= 1) {
      this.counts.delete(key);
    } else {
      this.counts.set(key, prev - 1);
    }
  }

  getActiveKeys(): IconKey[] {
    return Array.from(this.counts.keys());
  }

  getActiveIconShortNames(pack: IconPackId): string[] {
    const unique = new Set<string>();
    for (const key of this.counts.keys()) {
      const { name } = splitIconId(resolveIconName(pack, key));
      if (name) unique.add(name);
    }
    return Array.from(unique);
  }
}

export const activeIconTracker = new ActiveIconTracker();

export interface IconifyIconData {
  body: string;
  width?: number;
  height?: number;
  left?: number;
  top?: number;
  rotate?: number;
  hFlip?: boolean;
  vFlip?: boolean;
}

export interface IconifyAliasData {
  parent: string;
  rotate?: number;
  hFlip?: boolean;
  vFlip?: boolean;
}

export interface IconifyJsonCollection {
  prefix: string;
  width?: number;
  height?: number;
  icons: Record<string, IconifyIconData>;
  aliases?: Record<string, IconifyAliasData>;
}

export type IconCacheStore = Record<string, Omit<IconifyJsonCollection, 'prefix'>>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readStoredIconPack(storage: StorageLike | null): IconPackId {
  if (!storage) return DEFAULT_ICON_PACK;
  try {
    const raw = storage.getItem(ICON_PACK_STORAGE_KEY);
    return isValidIconPack(raw) ? raw : DEFAULT_ICON_PACK;
  } catch {
    return DEFAULT_ICON_PACK;
  }
}

export function writeStoredIconPack(
  storage: StorageLike | null,
  pack: IconPackId,
): void {
  if (!storage) return;
  try {
    storage.setItem(ICON_PACK_STORAGE_KEY, pack);
  } catch {
    // Ignore storage quota / security errors
  }
}

export function readIconCache(storage: StorageLike | null): IconCacheStore {
  if (!storage) return {};
  try {
    const raw = storage.getItem(ICON_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as IconCacheStore;
  } catch {
    return {};
  }
}

export function writeIconCache(
  storage: StorageLike | null,
  cache: IconCacheStore,
): void {
  if (!storage) return;
  try {
    storage.setItem(ICON_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota / security errors
  }
}

function hasCachedIcon(
  entry: Omit<IconifyJsonCollection, 'prefix'> | undefined,
  iconName: string,
): boolean {
  if (!entry) return false;
  if (entry.icons && iconName in entry.icons) return true;
  if (entry.aliases && iconName in entry.aliases) {
    const parent = entry.aliases[iconName]?.parent;
    return Boolean(parent && entry.icons && parent in entry.icons);
  }
  return false;
}

export function pickCachedCollection(
  cache: IconCacheStore,
  prefix: string,
  iconNames: string[],
): { collection: IconifyJsonCollection | null; missing: string[] } {
  const entry = cache[prefix];
  const icons: Record<string, IconifyIconData> = {};
  const aliases: Record<string, IconifyAliasData> = {};
  const missing: string[] = [];

  for (const name of iconNames) {
    if (!hasCachedIcon(entry, name)) {
      missing.push(name);
      continue;
    }
    if (entry.icons && name in entry.icons) {
      icons[name] = entry.icons[name];
    } else if (entry.aliases && name in entry.aliases) {
      const alias = entry.aliases[name];
      aliases[name] = alias;
      if (alias.parent && entry.icons && alias.parent in entry.icons) {
        icons[alias.parent] = entry.icons[alias.parent];
      }
    }
  }

  if (Object.keys(icons).length === 0 && Object.keys(aliases).length === 0) {
    return { collection: null, missing };
  }

  const collection: IconifyJsonCollection = {
    prefix,
    ...(typeof entry.width === 'number' ? { width: entry.width } : {}),
    ...(typeof entry.height === 'number' ? { height: entry.height } : {}),
    icons,
    ...(Object.keys(aliases).length > 0 ? { aliases } : {}),
  };

  return { collection, missing };
}

export function mergeJsonIntoCache(
  cache: IconCacheStore,
  prefix: string,
  incoming: Partial<IconifyJsonCollection>,
): IconCacheStore {
  const existing = cache[prefix] ?? { icons: {} };
  const nextEntry: Omit<IconifyJsonCollection, 'prefix'> = {
    ...(typeof incoming.width === 'number'
      ? { width: incoming.width }
      : typeof existing.width === 'number'
        ? { width: existing.width }
        : {}),
    ...(typeof incoming.height === 'number'
      ? { height: incoming.height }
      : typeof existing.height === 'number'
        ? { height: existing.height }
        : {}),
    icons: {
      ...(existing.icons ?? {}),
      ...(incoming.icons ?? {}),
    },
    ...(existing.aliases || incoming.aliases
      ? {
          aliases: {
            ...(existing.aliases ?? {}),
            ...(incoming.aliases ?? {}),
          },
        }
      : {}),
  };

  return {
    ...cache,
    [prefix]: nextEntry,
  };
}

export type IconJsonFetcher = (url: string) => Promise<IconifyJsonCollection>;

const inFlightRequests = new Map<string, Promise<IconifyJsonCollection | null>>();

export function buildIconifyApiUrl(prefix: string, iconNames: string[]): string {
  const sorted = Array.from(new Set(iconNames)).sort();
  return `https://api.iconify.design/${encodeURIComponent(prefix)}.json?icons=${sorted
    .map((name) => encodeURIComponent(name))
    .join(',')}`;
}

export async function loadIconsJsonWithCache({
  prefix,
  iconNames,
  storage,
  fetcher,
  addCollectionFn,
}: {
  prefix: string;
  iconNames: string[];
  storage: StorageLike | null;
  fetcher: IconJsonFetcher;
  addCollectionFn?: (data: IconifyJsonCollection) => void;
}): Promise<{
  collection: IconifyJsonCollection | null;
  fromCache: boolean;
  fetchedIcons: string[];
}> {
  const uniqueNames = Array.from(new Set(iconNames.filter(Boolean)));
  if (uniqueNames.length === 0) {
    return { collection: null, fromCache: true, fetchedIcons: [] };
  }

  const initialCache = readIconCache(storage);
  const { collection: cachedCollection, missing } = pickCachedCollection(
    initialCache,
    prefix,
    uniqueNames,
  );

  if (missing.length === 0 && cachedCollection) {
    addCollectionFn?.(cachedCollection);
    return {
      collection: cachedCollection,
      fromCache: true,
      fetchedIcons: [],
    };
  }

  const url = buildIconifyApiUrl(prefix, missing);
  let pending = inFlightRequests.get(url);
  if (!pending) {
    pending = fetcher(url)
      .then((remoteJson) => {
        if (!remoteJson || !remoteJson.icons) return null;
        const latestCache = readIconCache(storage);
        const updatedCache = mergeJsonIntoCache(latestCache, prefix, remoteJson);
        writeIconCache(storage, updatedCache);
        return remoteJson;
      })
      .finally(() => {
        inFlightRequests.delete(url);
      });
    inFlightRequests.set(url, pending);
  }

  await pending;

  const refreshedCache = readIconCache(storage);
  const { collection: mergedCollection } = pickCachedCollection(
    refreshedCache,
    prefix,
    uniqueNames,
  );

  if (mergedCollection) {
    addCollectionFn?.(mergedCollection);
  }

  return {
    collection: mergedCollection,
    fromCache: false,
    fetchedIcons: missing,
  };
}
