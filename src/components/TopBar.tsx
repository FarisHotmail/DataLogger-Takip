import { Lock, Unlock } from 'lucide-react';
import type { AccessSession, AppViewTab } from '../types/datalogger';

interface TopBarProps {
  activeTab: AppViewTab;
  onTabChange: (tab: AppViewTab) => void;
  session: AccessSession | null;
  onOpenUnlock: () => void;
  onLockSession: () => void;
}

const NAV_ITEMS: { id: AppViewTab; label: string }[] = [
  { id: 'table', label: 'Takip Tablosu' },
  { id: 'summary', label: 'Aylık Özet' },
  { id: 'activity', label: 'İşlem Logları' },
  { id: 'github', label: 'GitHub Yayın' },
];

export function TopBar({
  activeTab,
  onTabChange,
  session,
  onOpenUnlock,
  onLockSession,
}: TopBarProps) {
  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onTabChange('table')}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md"
        >
          ENLOG Datalogger Takip
        </button>

        <nav
          aria-label="Ana gezinme"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-sm ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 dark:bg-sky-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {session ? (
            <button
              type="button"
              onClick={onLockSession}
              aria-label={`Düzenleme yetkisini kilitle (${session.userName} · ${session.accessGroup})`}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[150px] truncate">
                {session.userName} ({session.accessGroup})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenUnlock}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Düzenlemeyi Aç</span>
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Mobil gezinme"
        className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 flex items-center gap-4 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-sky-600 dark:border-sky-400 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
