import {
  addCollection,
  appendCustomStyle,
  setCustomIconsLoader,
  type IconifyJSON,
} from 'iconify-icon';
import {
  activeIconTracker,
  ICON_PACKS,
  loadIconsJsonWithCache,
  readIconCache,
  type IconPackId,
} from './iconRegistry';

let initialized = false;

function getBrowserStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

async function fetchIconifyJson(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Iconify API error (${response.status})`);
  }
  return response.json();
}

export function initIconifyRuntime(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Inherit 1em size and currentColor inside shadow DOM across all instances
  appendCustomStyle(
    ':host{display:inline-flex;align-items:center;justify-content:center;width:1em;height:1em;color:currentColor;vertical-align:middle;flex-shrink:0;}svg{width:1em;height:1em;color:currentColor;}',
  );

  const storage = getBrowserStorage();

  // Hydrate any cached icons synchronously from browser localStorage
  const cached = readIconCache(storage);
  for (const [prefix, entry] of Object.entries(cached)) {
    if (entry && entry.icons && Object.keys(entry.icons).length > 0) {
      addCollection({
        prefix,
        ...(typeof entry.width === 'number' ? { width: entry.width } : {}),
        ...(typeof entry.height === 'number' ? { height: entry.height } : {}),
        icons: entry.icons,
        ...(entry.aliases ? { aliases: entry.aliases } : {}),
      } as IconifyJSON);
    }
  }

  // Route iconify-icon fetches through our JSON cache loader
  for (const pack of ICON_PACKS) {
    setCustomIconsLoader(async (icons, prefix) => {
      const { collection } = await loadIconsJsonWithCache({
        prefix,
        iconNames: icons,
        storage: getBrowserStorage(),
        fetcher: fetchIconifyJson,
      });
      return (collection as IconifyJSON | null) ?? null;
    }, pack.id);
  }
}

export async function preloadActiveIconsForPack(pack: IconPackId): Promise<void> {
  initIconifyRuntime();
  const activeNames = activeIconTracker.getActiveIconShortNames(pack);
  if (activeNames.length === 0) return;

  await loadIconsJsonWithCache({
    prefix: pack,
    iconNames: activeNames,
    storage: getBrowserStorage(),
    fetcher: fetchIconifyJson,
    addCollectionFn: (col) => addCollection(col as IconifyJSON),
  });
}
