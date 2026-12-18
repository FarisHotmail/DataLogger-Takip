import { useEffect, useRef, useState, type RefObject } from 'react';
import { MONTHS } from '../data/seedData';
import type { ExportFormat, FilterState, MonthlyResult } from '../types/datalogger';
import { ICON_PACKS, type IconPackId } from '../utils/iconRegistry';
import {
  DARK_DAISY_THEME_OPTIONS,
  LIGHT_DAISY_THEME_OPTIONS,
  type DaisyThemeId,
} from '../utils/themeLogic';
import { AppIcon, useIconPack } from './AppIcon';

interface ToolbarProps {
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onResetFilters: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  theme: DaisyThemeId;
  onThemeChange: (next: DaisyThemeId) => void;
  onOpenAddPlate: () => void;
  canDeleteVehicles: boolean;
  onOpenDeleteVehicle: () => void;
  onExport: (format: ExportFormat) => void;
  syncStatusText: string;
  isSyncError: boolean;
  isLiveSynced: boolean;
  showTableControls: boolean;
  searchInputRef?: RefObject<HTMLInputElement | null>;
}

const RESULT_OPTIONS: { value: 'ALL' | MonthlyResult; label: string }[] = [
  { value: 'ALL', label: 'Tümü' },
  { value: 'TAMAMLANDI', label: 'Tamamlandı' },
  { value: '1 OKUMA EKSİK', label: '1 Okuma Eksik' },
  { value: 'OKUMA BEKLİYOR', label: 'Okuma Bekliyor' },
];

const EXPORT_OPTIONS: { format: ExportFormat; label: string; desc: string }[] = [
  { format: 'txt', label: 'TXT (.txt)', desc: 'Düz Metin Tablosu' },
  { format: 'csv', label: 'CSV (.csv)', desc: 'Noktalı Virgüllü Veri' },
  { format: 'json', label: 'JSON (.json)', desc: 'Yapısal JSON Verisi' },
  { format: 'xls', label: 'XLS (.xls)', desc: 'Excel 97-2003 Çalışma Kitabı' },
  { format: 'xlsx', label: 'XLSX (.xlsx)', desc: 'Excel Çalışma Kitabı' },
];

export function Toolbar({
  filters,
  onFiltersChange,
  onResetFilters,
  isDark,
  onToggleTheme,
  theme,
  onThemeChange,
  onOpenAddPlate,
  canDeleteVehicles,
  onOpenDeleteVehicle,
  onExport,
  syncStatusText,
  isSyncError,
  isLiveSynced,
  showTableControls,
  searchInputRef,
}: ToolbarProps) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const { iconPack, isSwitchingPack, setIconPack } = useIconPack();

  const hasActiveFilter =
    filters.search.trim() !== '' ||
    filters.monthKey !== 'ALL' ||
    filters.resultFilter !== 'ALL' ||
    filters.readerFilter !== 'ALL' ||
    Boolean(filters.onlyWithNotes);

  useEffect(() => {
    if (!exportMenuOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setExportMenuOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [exportMenuOpen]);

  return (
    <section className="space-y-1.5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] p-1.5">
        <div className="space-y-0.5 px-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
            <span className="font-semibold text-[var(--ink-primary)]">
              Tedarikçi: ENLOG
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--ink-muted)]">·</span>
            <span>Dönem: Aralık 2026 – Kasım 2027</span>
            <span aria-hidden="true" className="hidden sm:inline text-[var(--ink-muted)]">·</span>
            <span>Aylık Hedef: 2 Okuma</span>
          </div>
          <p className="text-xs">
            <span
              className={
                isSyncError
                  ? 'text-rose-700 dark:text-rose-400 font-medium'
                  : isLiveSynced
                    ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                    : 'text-[var(--ink-muted)]'
              }
            >
              {syncStatusText}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] whitespace-nowrap shrink-0">
            <AppIcon name="swatch" />
            <label htmlFor="theme-select" className="sr-only">
              DaisyUI Tema Seçin
            </label>
            <select
              id="theme-select"
              data-testid="theme-select"
              aria-label="Tema Seçin"
              value={theme}
              onChange={(e) => onThemeChange(e.target.value as DaisyThemeId)}
              className="bg-transparent text-[var(--ink-primary)] focus:outline-none cursor-pointer"
            >
              <optgroup
                label={`Açık Temalar (${LIGHT_DAISY_THEME_OPTIONS.length})`}
                className="bg-[var(--surface-card)] text-[var(--ink-primary)]"
              >
                {LIGHT_DAISY_THEME_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--surface-card)] text-[var(--ink-primary)]"
                  >
                    {opt.label}
                  </option>
                ))}
              </optgroup>
              <optgroup
                label={`Koyu Temalar (${DARK_DAISY_THEME_OPTIONS.length})`}
                className="bg-[var(--surface-card)] text-[var(--ink-primary)]"
              >
                {DARK_DAISY_THEME_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--surface-card)] text-[var(--ink-primary)]"
                  >
                    {opt.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] whitespace-nowrap shrink-0">
            <AppIcon name="palette" />
            <label htmlFor="icon-pack-select" className="sr-only">
              İkon Paketi
            </label>
            <select
              id="icon-pack-select"
              data-testid="icon-pack-select"
              aria-label="İkon Paketi"
              value={iconPack}
              disabled={isSwitchingPack}
              onChange={(e) => void setIconPack(e.target.value as IconPackId)}
              className="bg-transparent text-[var(--ink-primary)] focus:outline-none cursor-pointer disabled:opacity-60"
            >
              {ICON_PACKS.map((pack) => (
                <option
                  key={pack.id}
                  value={pack.id}
                  className="bg-[var(--surface-card)] text-[var(--ink-primary)]"
                >
                  {pack.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <span className="inline-flex text-amber-400">
                  <AppIcon name="sun" />
                </span>
                <span>Aydınlık Mod</span>
              </>
            ) : (
              <>
                <AppIcon name="moon" />
                <span>Karanlık Mod</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAddPlate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <AppIcon name="plus" />
            <span>Yeni Plaka Ekle</span>
          </button>

          {canDeleteVehicles && (
            <button
              type="button"
              onClick={onOpenDeleteVehicle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] border border-rose-500/70 dark:border-rose-800/80 bg-rose-100/70 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 hover:bg-rose-200/70 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap shrink-0"
            >
              <AppIcon name="trash" />
              <span>Araç Sil</span>
            </button>
          )}

          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={exportMenuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <AppIcon name="download" />
              <span>Verileri İndir</span>
              <AppIcon name="chevronDown" />
            </button>

            {exportMenuOpen && (
              <div
                role="menu"
                aria-label="Dosya türü seçin"
                className="absolute right-0 mt-1.5 w-56 rounded-[2px] bg-[var(--surface-card)] border border-[var(--border-hairline)] py-1 z-40"
              >
                {EXPORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.format}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExport(opt.format);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[var(--surface-hover)] transition-colors flex flex-col"
                  >
                    <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)]">
                      {opt.label}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {opt.desc}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showTableControls && (
        <div
          data-testid="filter-toolbar"
          className="sticky top-0 z-30 md:static bg-[color-mix(in_oklch,var(--surface-card)_90%,transparent)] md:bg-[var(--surface-card)] backdrop-blur-md md:backdrop-blur-none border border-[var(--border-hairline)] rounded-[2px] p-1.5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[200px]">
                <label htmlFor="plate-search" className="sr-only">
                  Plaka, ay veya not ara
                </label>
                <span className="inline-flex text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-sm">
                  <AppIcon name="search" />
                </span>
                <input
                  ref={searchInputRef}
                  id="plate-search"
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, search: e.target.value })
                  }
                  placeholder="Plaka, ay veya not ara ( / veya Ctrl+K )..."
                  className="w-full pl-8 pr-8 py-1.5 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                {filters.search.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onFiltersChange({ ...filters, search: '' })}
                    aria-label="Aramayı temizle"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-xs rounded-[2px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
                  >
                    <AppIcon name="close" />
                  </button>
                )}
              </div>

              <div className="w-full sm:w-44 shrink-0">
                <label htmlFor="month-select" className="sr-only">
                  Ay filtrele
                </label>
                <select
                  id="month-select"
                  value={filters.monthKey}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, monthKey: e.target.value })
                  }
                  className="w-full px-3 py-1.5 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] focus:outline-none"
                >
                  <option value="ALL">Tüm Aylar (12 Ay)</option>
                  {MONTHS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <AppIcon name="reset" />
                  <span>Filtreyi Temizle</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[var(--surface-subtle)] border border-[var(--border-hairline)] rounded-[2px] max-w-full w-full sm:w-fit sm:self-end lg:self-auto lg:ml-auto shrink-0">
              {RESULT_OPTIONS.map((opt) => {
                const active = filters.resultFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onFiltersChange({ ...filters, resultFilter: opt.value })
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded-[2px] transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
