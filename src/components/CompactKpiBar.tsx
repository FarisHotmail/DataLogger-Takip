import type { FilterState, KpiCounts } from '../types/datalogger';

export type KpiFilterKey = 'all' | 'r1' | 'r2' | 'pending' | 'noted';

interface CompactKpiBarProps {
  counts: KpiCounts;
  filters: FilterState;
  onSelectKpi: (key: KpiFilterKey) => void;
}

export function CompactKpiBar({
  counts,
  filters,
  onSelectKpi,
}: CompactKpiBarProps) {
  const isR1Active = filters.readerFilter === 'ONLY_R1';
  const isR2Active = filters.readerFilter === 'ONLY_R2';
  const isPendingActive = filters.resultFilter === 'OKUMA BEKLİYOR';
  const isNotedActive = Boolean(filters.onlyWithNotes);
  const isAllActive =
    !isR1Active && !isR2Active && !isPendingActive && !isNotedActive && filters.resultFilter === 'ALL';

  const items: {
    key: KpiFilterKey;
    label: string;
    value: string;
    active: boolean;
    toneClass?: string;
  }[] = [
    {
      key: 'all',
      label: 'Toplam',
      value: `${counts.total}`,
      active: isAllActive,
    },
    {
      key: 'r1',
      label: '1. Okundu',
      value: `${counts.reader1Done}/${counts.total}`,
      active: isR1Active,
      toneClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      key: 'r2',
      label: '2. Okundu',
      value: `${counts.reader2Done}/${counts.total}`,
      active: isR2Active,
      toneClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      key: 'pending',
      label: 'Bekleyen',
      value: `${counts.pendingRows}`,
      active: isPendingActive,
      toneClass: 'text-amber-700 dark:text-amber-400',
    },
    {
      key: 'noted',
      label: 'Notlu',
      value: `${counts.withNotes}`,
      active: isNotedActive,
      toneClass: 'text-[#b55b14] dark:text-[#FCA35A]',
    },
  ];

  return (
    <section
      aria-label="Hızlı durum özeti"
      className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          data-testid={`kpi-${item.key}`}
          aria-pressed={item.active}
          onClick={() => onSelectKpi(item.key)}
          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[2px] border text-left transition-colors ${
            item.active
              ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--ink-primary)]'
              : 'bg-[var(--surface-card)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
          }`}
        >
          <span className="text-xs font-medium truncate">{item.label}</span>
          <span
            className={`font-mono-tabular text-sm font-bold shrink-0 ${
              item.toneClass ?? 'text-[var(--ink-primary)]'
            }`}
          >
            {item.value}
          </span>
        </button>
      ))}
    </section>
  );
}
