import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  activeIconTracker,
  DEFAULT_ICON_PACK,
  readStoredIconPack,
  resolveIconName,
  writeStoredIconPack,
  type IconKey,
  type IconPackId,
} from '../utils/iconRegistry';
import { initIconifyRuntime, preloadActiveIconsForPack } from '../utils/iconRuntime';

interface IconPackContextValue {
  iconPack: IconPackId;
  isSwitchingPack: boolean;
  setIconPack: (nextPack: IconPackId) => Promise<void>;
}

const IconPackContext = createContext<IconPackContextValue>({
  iconPack: DEFAULT_ICON_PACK,
  isSwitchingPack: false,
  setIconPack: async () => {},
});

function getLocalStorageSafe() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

initIconifyRuntime();

export function IconPackProvider({ children }: { children: ReactNode }) {
  const [iconPack, setIconPackState] = useState<IconPackId>(() =>
    readStoredIconPack(getLocalStorageSafe()),
  );
  const [isSwitchingPack, setIsSwitchingPack] = useState(false);

  const setIconPack = useCallback(
    async (nextPack: IconPackId) => {
      if (nextPack === iconPack) return;
      setIsSwitchingPack(true);
      try {
        await preloadActiveIconsForPack(nextPack);
      } catch {
        // Fallback to <iconify-icon> loader retry if offline or transient error
      } finally {
        writeStoredIconPack(getLocalStorageSafe(), nextPack);
        setIconPackState(nextPack);
        setIsSwitchingPack(false);
      }
    },
    [iconPack],
  );

  return (
    <IconPackContext.Provider value={{ iconPack, isSwitchingPack, setIconPack }}>
      {children}
    </IconPackContext.Provider>
  );
}

export function useIconPack() {
  return useContext(IconPackContext);
}

interface AppIconProps {
  name: IconKey;
  className?: string;
}

export function AppIcon({ name, className }: AppIconProps) {
  const { iconPack } = useIconPack();

  useEffect(() => {
    activeIconTracker.mount(name);
    return () => {
      activeIconTracker.unmount(name);
    };
  }, [name]);

  const iconId = resolveIconName(iconPack, name);

  return (
    <iconify-icon
      icon={iconId}
      data-icon-key={name}
      aria-hidden="true"
      className={className}
    />
  );
}
