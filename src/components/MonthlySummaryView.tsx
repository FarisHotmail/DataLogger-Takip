import { ArrowRight } from 'lucide-react';
import type { MonthSummary } from '../types/datalogger';

interface MonthlySummaryViewProps {
  summaries: MonthSummary[];
  onSelectMonth: (monthKey: string) => void;
}

export function MonthlySummaryView({
  summaries,
  onSelectMonth,
}: MonthlySummaryViewProps) {
  return (
    <section aria-label="Aylık Okuma Özeti" className="space-y-4">
      <div className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              12 Aylık Dönem Performansı
            </h2>
            <p className="text-xs text-slate-700 dark:text-slate-400 mt-0.5">
              Her ay için hedef araç başına 2 datalogger okumasıdır. Detay için aya tıklayın.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-500 dark:border-slate-600 bg-slate-300/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-800 dark:text-slate-400">
                <th scope="col" className="py-2 px-4 whitespace-nowrap">Ay</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">Araç Sayısı</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">1. Okuyucu</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">2. Okuyucu</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">Tamamlanan</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">1 Eksik</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">Bekleyen</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">İlerleme</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500 dark:divide-slate-600 text-sm">
              {summaries.map((item) => (
                <tr
                  key={item.monthKey}
                  className="hover:bg-slate-300/50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.monthLabel}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-slate-800 dark:text-slate-300">
                    {item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-slate-800 dark:text-slate-300">
                    {item.reader1Done}/{item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-slate-800 dark:text-slate-300">
                    {item.reader2Done}/{item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-emerald-800 dark:text-emerald-400 font-medium">
                    {item.completedRows}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-amber-800 dark:text-amber-400 font-medium">
                    {item.oneMissingRows}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-rose-800 dark:text-rose-400 font-medium">
                    {item.pendingRows}
                  </td>
                  <td className="py-2 px-4 min-w-[140px]">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-300 dark:bg-slate-800 rounded-xs overflow-hidden">
                        <div
                          className="h-full bg-sky-800 dark:bg-sky-500 rounded-xs transition-all"
                          style={{ width: `${item.completionRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono-tabular text-slate-700 dark:text-slate-400 w-9 text-right">
                        %{item.completionRate}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectMonth(item.monthKey)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span>Tabloyu Aç</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
