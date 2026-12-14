import type { MonthSummary } from '../types/datalogger';
import { AppIcon } from './AppIcon';

interface MonthlySummaryViewProps {
  summaries: MonthSummary[];
  onSelectMonth: (monthKey: string) => void;
}

export function MonthlySummaryView({
  summaries,
  onSelectMonth,
}: MonthlySummaryViewProps) {
  return (
    <section aria-label="Aylık Okuma Özeti" className="space-y-3">
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              12 Aylık Dönem Performansı
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Her ay için hedef araç başına 2 datalogger okumasıdır. Detay için aya tıklayın.
            </p>
          </div>
        </div>

        {/* Mobile (< md) card summary list */}
        <div className="md:hidden divide-y divide-[var(--border-row)]">
          {summaries.map((item) => (
            <div key={item.monthKey} className="p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[var(--ink-primary)]">
                  {item.monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMonth(item.monthKey)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <span>Tabloyu Aç</span>
                  <AppIcon name="arrowRight" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <div className="px-2 py-1 rounded-[2px] bg-[var(--surface-subtle)]">
                  <span className="text-[var(--ink-muted)] block">1. Okuyucu</span>
                  <strong className="font-mono-tabular text-[var(--ink-primary)]">
                    {item.reader1Done}/{item.totalPlates}
                  </strong>
                </div>
                <div className="px-2 py-1 rounded-[2px] bg-[var(--surface-subtle)]">
                  <span className="text-[var(--ink-muted)] block">2. Okuyucu</span>
                  <strong className="font-mono-tabular text-[var(--ink-primary)]">
                    {item.reader2Done}/{item.totalPlates}
                  </strong>
                </div>
                <div className="px-2 py-1 rounded-[2px] bg-[var(--surface-subtle)]">
                  <span className="text-[var(--ink-muted)] block">İlerleme</span>
                  <strong className="font-mono-tabular text-[var(--ink-primary)]">
                    %{item.completionRate}
                  </strong>
                </div>
              </div>
              <div className="h-1.5 bg-[var(--surface-subtle)] rounded-[2px] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] rounded-[2px] transition-all"
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop (>= md) dense table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-row)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-secondary)]">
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
            <tbody className="divide-y divide-[var(--border-row)] text-sm">
              {summaries.map((item) => (
                <tr
                  key={item.monthKey}
                  className="hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <td className="py-2 px-4 font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                    {item.monthLabel}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {item.reader1Done}/{item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-[var(--ink-secondary)]">
                    {item.reader2Done}/{item.totalPlates}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-emerald-700 dark:text-emerald-400 font-medium">
                    {item.completedRows}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-amber-700 dark:text-amber-400 font-medium">
                    {item.oneMissingRows}
                  </td>
                  <td className="py-2 px-4 text-right font-mono-tabular text-rose-700 dark:text-rose-400 font-medium">
                    {item.pendingRows}
                  </td>
                  <td className="py-2 px-4 min-w-[140px]">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-[var(--surface-subtle)] rounded-[2px] overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent)] rounded-[2px] transition-all"
                          style={{ width: `${item.completionRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono-tabular text-[var(--ink-muted)] w-9 text-right">
                        %{item.completionRate}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectMonth(item.monthKey)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
                    >
                      <span>Tabloyu Aç</span>
                      <AppIcon name="arrowRight" />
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
