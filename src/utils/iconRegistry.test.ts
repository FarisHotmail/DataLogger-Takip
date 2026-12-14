import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ActiveIconTracker,
  buildIconifyApiUrl,
  ICON_MAP,
  ICON_PACKS,
  loadIconsJsonWithCache,
  readIconCache,
  resolveIconName,
  type IconKey,
  type IconifyJsonCollection,
  type StorageLike,
} from './iconRegistry';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

test('ICON_MAP maps every semantic icon key cleanly across all packs without missing entries', () => {
  const keys = Object.keys(ICON_MAP) as IconKey[];
  assert.ok(keys.length >= 20);

  for (const key of keys) {
    for (const pack of ICON_PACKS) {
      const resolved = resolveIconName(pack.id, key);
      assert.ok(
        resolved.startsWith(`${pack.id}:`),
        `${key} in ${pack.id} must start with "${pack.id}:"`,
      );
      assert.ok(resolved.length > pack.id.length + 1);
    }
  }

  // Library-specific concept names differ rather than blindly swapping prefix
  assert.equal(resolveIconName('lucide', 'search'), 'lucide:search');
  assert.equal(resolveIconName('ph', 'search'), 'ph:magnifying-glass');
  assert.equal(resolveIconName('mdi', 'search'), 'mdi:magnify');
});

test('ActiveIconTracker tracks only currently mounted icons via ref counting', () => {
  const tracker = new ActiveIconTracker();
  tracker.mount('search');
  tracker.mount('search');
  tracker.mount('moon');

  assert.deepEqual(tracker.getActiveKeys().sort(), ['moon', 'search']);

  tracker.unmount('search');
  assert.deepEqual(tracker.getActiveKeys().sort(), ['moon', 'search']);

  tracker.unmount('search');
  assert.deepEqual(tracker.getActiveKeys(), ['moon']);
  assert.deepEqual(tracker.getActiveIconShortNames('mdi'), ['weather-night']);
});

test('loadIconsJsonWithCache fetches only active uncached icons as JSON and caches them in browser storage', async () => {
  const storage = createMemoryStorage();
  const requestedUrls: string[] = [];
  const addedCollections: IconifyJsonCollection[] = [];

  const fetcher = async (url: string): Promise<IconifyJsonCollection> => {
    requestedUrls.push(url);
    return {
      prefix: 'ph',
      width: 256,
      height: 256,
      icons: {
        'magnifying-glass': { body: '<path d="M1 1"/>' },
        moon: { body: '<path d="M2 2"/>' },
      },
    };
  };

  // First load: fetches only the 2 active icons
  const first = await loadIconsJsonWithCache({
    prefix: 'ph',
    iconNames: ['magnifying-glass', 'moon'],
    storage,
    fetcher,
    addCollectionFn: (c) => addedCollections.push(c),
  });

  assert.equal(first.fromCache, false);
  assert.deepEqual(first.fetchedIcons, ['magnifying-glass', 'moon']);
  assert.equal(
    requestedUrls[0],
    buildIconifyApiUrl('ph', ['magnifying-glass', 'moon']),
  );
  assert.equal(addedCollections.length, 1);

  const persisted = readIconCache(storage);
  assert.ok(persisted.ph?.icons['magnifying-glass']);
  assert.ok(persisted.ph?.icons['moon']);

  // Second load with same icons hits cache with zero network fetches
  const second = await loadIconsJsonWithCache({
    prefix: 'ph',
    iconNames: ['moon'],
    storage,
    fetcher,
  });

  assert.equal(second.fromCache, true);
  assert.deepEqual(second.fetchedIcons, []);
  assert.equal(requestedUrls.length, 1);

  // Third load adding one uncached icon fetches ONLY that new icon
  const third = await loadIconsJsonWithCache({
    prefix: 'ph',
    iconNames: ['moon', 'sun'],
    storage,
    fetcher: async (url) => {
      requestedUrls.push(url);
      return {
        prefix: 'ph',
        width: 256,
        height: 256,
        icons: { sun: { body: '<circle cx="128" cy="128" r="40"/>' } },
      };
    },
  });

  assert.equal(third.fromCache, false);
  assert.deepEqual(third.fetchedIcons, ['sun']);
  assert.equal(requestedUrls[1], 'https://api.iconify.design/ph.json?icons=sun');
  assert.ok(third.collection?.icons.moon);
  assert.ok(third.collection?.icons.sun);
});
