import { ChevronDown, Download, Moon, Plus, RotateCcw, Search, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MONTHS } from '../data/seedData';
import type { ExportFormat, FilterState, MonthlyResult } from '../types/datalogger';

interface ToolbarProps {
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAddPlate: () => void;
  onExport: (format: ExportFormat) => void;
  syncStatusText: string;
  isSyncError: boolean;
  isLiveSynced: boolean;
  showTableControls: boolean;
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
  filteredCount,
  totalCount,
  isDark,
  onToggleTheme,
  onOpenAddPlate,
  onExport,
  syncStatusText,
  isSyncError,
  isLiveSynced,
  showTableControls,
}: ToolbarProps) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const hasActiveFilter =
    filters.search.trim() !== '' ||
    filters.monthKey !== 'ALL' ||
    filters.resultFilter !== 'ALL' ||
    filters.readerFilter !== 'ALL';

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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Tedarikçi: ENLOG
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
            <span>Dönem: Aralık 2026 – Kasım 2027</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
            <span>Aylık Hedef: 2 Okuma</span>
          </div>
          <p className="text-xs">
            <span
              className={
                isSyncError
                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                  : isLiveSynced
                    ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                    : 'text-slate-600 dark:text-slate-400'
              }
            >
              {syncStatusText}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Aydınlık Mod</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Karanlık Mod</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAddPlate}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Yeni Plaka Ekle</span>
          </button>

          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={exportMenuOpen}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Verileri İndir</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {exportMenuOpen && (
              <div
                role="menu"
                aria-label="Dosya türü seçin"
                className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg py-1.5 z-40"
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
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex flex-col"
                  >
                    <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1.5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <label htmlFor="plate-search" className="sr-only">
                Plaka, ay veya not ara
              </label>
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="plate-search"
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange({ ...filters, search: e.target.value })
                }
                placeholder="Plaka, ay veya not ara (örn: 35BHF355)..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="month-select" className="sr-only">
                Ay filtrele
              </label>
              <select
                id="month-select"
                value={filters.monthKey}
                onChange={(e) =>
                  onFiltersChange({ ...filters, monthKey: e.target.value })
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="ALL">Tüm Aylar (12 Ay)</option>
                {MONTHS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Gösterilen: <strong className="text-slate-800 dark:text-slate-200">{filteredCount}</strong> / {totalCount}
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Filtreyi Temizle</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg max-w-full w-full sm:w-fit">
            {RESULT_OPTIONS.map((opt) => {
              const active = filters.resultFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onFiltersChange({ ...filters, resultFilter: opt.value })
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
