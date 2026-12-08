import type { OverallStats } from '../types/datalogger';

interface SummaryCardsProps {
  stats: OverallStats;
  onQuickFilter: (resultFilter: 'ALL' | 'TAMAMLANDI' | '1 OKUMA EKSİK' | 'OKUMA BEKLİYOR') => void;
}

export function SummaryCards({ stats, onQuickFilter }: SummaryCardsProps) {
  return (
    <section aria-label="Genel Okuma Özeti" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <button
        type="button"
        onClick={() => onQuickFilter('ALL')}
        className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
      >
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Toplam Aylık Kayıt
        </p>
        <p className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono-tabular">
          {stats.totalRows}
        </p>
        <p className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {stats.uniquePlates} araç · {stats.totalReadingsDone}/{stats.totalReadingsTarget} okuma
        </p>
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter('TAMAMLANDI')}
        className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Tamamlanan (2/2)
        </p>
        <p className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono-tabular">
          {stats.completedRows}
        </p>
        <p className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Genel hedef oranı %{stats.completionRate}
        </p>
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter('1 OKUMA EKSİK')}
        className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 hover:border-amber-300 dark:hover:border-amber-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
          1 Okuma Eksik
        </p>
        <p className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono-tabular">
          {stats.oneMissingRows}
        </p>
        <p className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400">
          2. okuyucu bekleniyor
        </p>
      </button>

      <button
        type="button"
        onClick={() => onQuickFilter('OKUMA BEKLİYOR')}
        className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 hover:border-rose-300 dark:hover:border-rose-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
      >
        <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
          Okuma Bekliyor
        </p>
        <p className="mt-1 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono-tabular">
          {stats.pendingRows}
        </p>
        <p className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400">
          Henüz okuma yapılmadı
        </p>
      </button>
    </section>
  );
}
