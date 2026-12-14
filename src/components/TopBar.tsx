import { ChevronDown, KeyRound, LogIn, LogOut, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AccessSession, AppViewTab } from '../types/datalogger';
import { canViewActivityLogs } from '../utils/authLogic';

interface TopBarProps {
  activeTab: AppViewTab;
  onTabChange: (tab: AppViewTab) => void;
  session: AccessSession | null;
  onOpenLogin: () => void;
  onOpenChangePassword: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeTab,
  onTabChange,
  session,
  onOpenLogin,
  onOpenChangePassword,
  onLogout,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const navItems: { id: AppViewTab; label: string }[] = [
    { id: 'table', label: 'Takip Tablosu' },
    { id: 'summary', label: 'Aylık Özet' },
    { id: 'users', label: 'Kayıtlı Kullanıcılar' },
    ...(canViewActivityLogs(session)
      ? [{ id: 'activity' as const, label: 'İşlem Logları' }]
      : []),
  ];

  useEffect(() => {
    if (!menuOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="border-b border-slate-400/80 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
        <button
          type="button"
          onClick={() => onTabChange('table')}
          className="min-w-0 truncate text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 rounded-md"
        >
          FASDAT-ENLOG DataLogger Takip
        </button>

        <nav
          aria-label="Ana gezinme"
          className="hidden md:flex items-center gap-6 h-full"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 rounded-sm ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-800 dark:bg-sky-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0" ref={menuRef}>
          {session ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="max-w-[96px] sm:max-w-[140px] truncate">{session.username}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Hesap menüsü"
                  className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 shadow-lg py-1.5 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenChangePassword();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-slate-800 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
                  >
                    <KeyRound className="w-4 h-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                    <span>Şifre Değiştir</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-rose-700 dark:text-rose-400 hover:bg-rose-200/60 dark:hover:bg-rose-950/50 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-slate-800 text-slate-100 dark:bg-sky-700 dark:text-slate-100 hover:bg-slate-900 dark:hover:bg-sky-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Giriş Yap</span>
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Mobil gezinme"
        className="md:hidden border-t border-slate-400/70 dark:border-slate-800 px-4 flex items-center gap-4 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-sky-800 dark:border-sky-500 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-700 dark:text-slate-400'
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
