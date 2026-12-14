import type { MonthlyResult, ReaderStatus, ReadingRow } from '../types/datalogger';
import { computeReaderColumnCounts } from '../utils/trackerLogic';
import { AppIcon } from './AppIcon';

interface TrackerTableProps {
  rows: ReadingRow[];
  isLoading?: boolean;
  onToggleReader: (row: ReadingRow, readerIndex: 1 | 2) => void;
  onOpenNote: (row: ReadingRow) => void;
  canDeleteVehicles: boolean;
  onOpenDeleteVehicle: (row: ReadingRow) => void;
  onResetFilters: () => void;
  busyRowId: string | null;
}

function ReaderToggleButton({
  status,
  label,
  plate,
  monthLabel,
  disabled,
  mobile = false,
  onClick,
}: {
  status: ReaderStatus;
  label: string;
  plate: string;
  monthLabel: string;
  disabled: boolean;
  mobile?: boolean;
  onClick: () => void;
}) {
  const isDone = status === 'OKUNDU';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${plate} ${monthLabel} ${label} durumu: ${status}. Değiştirmek için tıklayın`}
      aria-pressed={isDone}
      className={`inline-flex items-center justify-center gap-1.5 px-2.5 text-xs font-semibold rounded-[2px] border transition-colors whitespace-nowrap disabled:opacity-60 ${
        mobile ? 'flex-1 min-h-[40px] py-2' : 'min-w-[112px] min-h-[30px] py-1 shrink-0'
      } ${
        isDone
          ? 'bg-emerald-50 border-emerald-300/80 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
          : 'bg-amber-50/85 border-amber-300/80 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-300 dark:hover:bg-amber-900/50'
      }`}
    >
      {isDone ? <AppIcon name="checkCircle" /> : <AppIcon name="clock" />}
      <span>{mobile ? `${label === '1. Okuyucu' ? '1.' : '2.'} ${status}` : status}</span>
    </button>
  );
}

function ResultIndicator({ result }: { result: MonthlyResult }) {
  if (result === 'TAMAMLANDI') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400 whitespace-nowrap">
        <AppIcon name="checkCircle" />
        <span>TAMAMLANDI</span>
      </span>
    );
  }
  if (result === '1 OKUMA EKSİK') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-400 whitespace-nowrap">
        <AppIcon name="alertTriangle" />
        <span>1 OKUMA EKSİK</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-400 whitespace-nowrap">
      <AppIcon name="clock" />
      <span>OKUMA BEKLİYOR</span>
    </span>
  );
}

function TrackerSkeleton() {
  const placeholderItems = Array.from({ length: 8 }, (_, idx) => idx);
  return (
    <div aria-busy="true" aria-label="Veriler yükleniyor">
      <div className="md:hidden space-y-1.5">
        {placeholderItems.slice(0, 6).map((idx) => (
          <div
            key={idx}
            className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] p-2.5 space-y-2 animate-pulse"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-28 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-4 w-20 bg-[var(--surface-subtle)] rounded-[2px]" />
            </div>
            <div className="flex gap-2">
              <div className="h-10 flex-1 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-10 flex-1 bg-[var(--surface-subtle)] rounded-[2px]" />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="divide-y divide-[var(--border-row)]">
          <div className="h-9 bg-[var(--surface-subtle)]" />
          {placeholderItems.map((idx) => (
            <div
              key={idx}
              className="px-4 py-2 flex items-center justify-between gap-4 animate-pulse"
            >
              <div className="h-4 w-24 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-4 w-24 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-7 w-28 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-7 w-28 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-4 w-28 bg-[var(--surface-subtle)] rounded-[2px]" />
              <div className="h-7 w-20 bg-[var(--surface-subtle)] rounded-[2px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrackerTable({
  rows,
  isLoading = false,
  onToggleReader,
  onOpenNote,
  canDeleteVehicles,
  onOpenDeleteVehicle,
  onResetFilters,
  busyRowId,
}: TrackerTableProps) {
  if (isLoading) {
    return <TrackerSkeleton />;
  }

  if (rows.length === 0) {
    return (
      <div className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] p-10 text-center space-y-3">
        <p className="text-base font-semibold text-[var(--ink-primary)]">
          Filtrelere uygun kayıt bulunamadı
        </p>
        <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
          Arama terimini değiştirin veya aktif ay ve durum filtrelerini temizleyerek tüm kayıtları görüntüleyin.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 text-sm font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            Filtreleri Temizle
          </button>
        </div>
      </div>
    );
  }

  const counts = computeReaderColumnCounts(rows);

  return (
    <div className="space-y-1.5">
      {/* Mobile (< md): 2-row compact cards, zero horizontal scroll */}
      <div className="md:hidden space-y-1.5" data-testid="mobile-card-list">
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-[var(--surface-subtle)] border border-[var(--border-hairline)] rounded-[2px] text-xs text-[var(--ink-secondary)]">
          <span>
            1. Okuyucu:{' '}
            <strong className="font-mono-tabular text-[var(--ink-primary)]">
              {counts.reader1Read}/{counts.total}
            </strong>
          </span>
          <span>
            2. Okuyucu:{' '}
            <strong className="font-mono-tabular text-[var(--ink-primary)]">
              {counts.reader2Read}/{counts.total}
            </strong>
          </span>
        </div>

        {rows.map((row) => {
          const isBusy = busyRowId === row.id;
          const hasNote = row.note.trim().length > 0;
          return (
            <article
              key={row.id}
              data-testid={`mobile-card-${row.id}`}
              data-has-note={hasNote ? 'true' : 'false'}
              className={`border border-[var(--border-hairline)] rounded-[2px] p-2.5 space-y-2 transition-colors ${
                hasNote
                  ? 'bg-[#FCA35A]/35 dark:bg-[#FCA35A]/15'
                  : 'bg-[var(--surface-card)]'
              }`}
            >
              {/* Row 1: Plate + Month + Note preview + Actions */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono-tabular text-sm font-bold text-[var(--ink-primary)] tracking-wide">
                      {row.plate}
                    </span>
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      {row.monthLabel}
                    </span>
                    <ResultIndicator result={row.result} />
                  </div>
                  {hasNote && (
                    <p className="text-xs text-[var(--ink-primary)] break-words">
                      {row.note}
                    </p>
                  )}
                </div>

                <div className="inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenNote(row)}
                    aria-label={`${row.plate} ${row.monthLabel} için not ekle veya düzenle`}
                    className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-[2px] border transition-colors ${
                      hasNote
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <AppIcon name="note" />
                    <span>{hasNote ? 'Düzenle' : 'Not'}</span>
                  </button>

                  {canDeleteVehicles && (
                    <button
                      type="button"
                      onClick={() => onOpenDeleteVehicle(row)}
                      disabled={isBusy}
                      aria-label={`${row.plate} ${row.monthLabel} aracını sil`}
                      className="inline-flex items-center justify-center p-1.5 text-xs rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-rose-700 dark:text-rose-400 hover:bg-rose-200/70 dark:hover:bg-rose-950/50 transition-colors disabled:opacity-50"
                    >
                      <AppIcon name="trash" />
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Side-by-side wide touch-friendly reader toggle buttons */}
              <div className="flex items-center gap-2">
                <ReaderToggleButton
                  status={row.reader1}
                  label="1. Okuyucu"
                  plate={row.plate}
                  monthLabel={row.monthLabel}
                  disabled={isBusy}
                  mobile
                  onClick={() => onToggleReader(row, 1)}
                />
                <ReaderToggleButton
                  status={row.reader2}
                  label="2. Okuyucu"
                  plate={row.plate}
                  monthLabel={row.monthLabel}
                  disabled={isBusy}
                  mobile
                  onClick={() => onToggleReader(row, 2)}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop (>= md): Dense data table */}
      <div className="hidden md:block bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-row)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-secondary)]">
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Ay
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Plaka
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-center">
                  <span>1. Okuyucu </span>
                  <span
                    data-testid="reader1-header-count"
                    title={`Okunan: ${counts.reader1Read} · Okunmayan: ${counts.reader1Unread} · Toplam: ${counts.total}`}
                    className="font-mono-tabular font-semibold text-[var(--ink-primary)]"
                  >
                    {counts.reader1Read}/{counts.total}
                  </span>
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-center">
                  <span>2. Okuyucu </span>
                  <span
                    data-testid="reader2-header-count"
                    title={`Okunan: ${counts.reader2Read} · Okunmayan: ${counts.reader2Unread} · Toplam: ${counts.total}`}
                    className="font-mono-tabular font-semibold text-[var(--ink-primary)]"
                  >
                    {counts.reader2Read}/{counts.total}
                  </span>
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Aylık Sonuç
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap text-right">
                  Not / İşlem
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-row)] text-sm">
              {rows.map((row) => {
                const isBusy = busyRowId === row.id;
                const hasNote = row.note.trim().length > 0;
                return (
                  <tr
                    key={row.id}
                    data-testid={`row-${row.id}`}
                    data-has-note={hasNote ? 'true' : 'false'}
                    className={
                      hasNote
                        ? 'bg-[#FCA35A]/35 hover:bg-[#FCA35A]/45 dark:bg-[#FCA35A]/15 dark:hover:bg-[#FCA35A]/25 transition-colors'
                        : 'hover:bg-[var(--surface-hover)] transition-colors'
                    }
                  >
                    <td className="py-1.5 px-4 text-[var(--ink-secondary)] whitespace-nowrap font-medium">
                      {row.monthLabel}
                    </td>
                    <td className="py-1.5 px-4 whitespace-nowrap">
                      <span className="font-mono-tabular font-semibold text-[var(--ink-primary)] tracking-wide">
                        {row.plate}
                      </span>
                      {hasNote && (
                        <span className="block text-xs text-[var(--ink-secondary)] max-w-[200px] truncate mt-0.5">
                          {row.note}
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 px-4 text-center">
                      <ReaderToggleButton
                        status={row.reader1}
                        label="1. Okuyucu"
                        plate={row.plate}
                        monthLabel={row.monthLabel}
                        disabled={isBusy}
                        onClick={() => onToggleReader(row, 1)}
                      />
                    </td>
                    <td className="py-1.5 px-4 text-center">
                      <ReaderToggleButton
                        status={row.reader2}
                        label="2. Okuyucu"
                        plate={row.plate}
                        monthLabel={row.monthLabel}
                        disabled={isBusy}
                        onClick={() => onToggleReader(row, 2)}
                      />
                    </td>
                    <td className="py-1.5 px-4 whitespace-nowrap">
                      <ResultIndicator result={row.result} />
                    </td>
                    <td className="py-1.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenNote(row)}
                          aria-label={`${row.plate} ${row.monthLabel} için not ekle veya düzenle`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[2px] border transition-colors ${
                            hasNote
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <AppIcon name="note" />
                          <span>{hasNote ? 'Notu Düzenle' : 'Not'}</span>
                        </button>

                        {canDeleteVehicles && (
                          <button
                            type="button"
                            onClick={() => onOpenDeleteVehicle(row)}
                            disabled={isBusy}
                            aria-label={`${row.plate} ${row.monthLabel} aracını sil`}
                            className="inline-flex items-center justify-center p-1.5 text-xs rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-rose-700 dark:text-rose-400 hover:bg-rose-200/70 dark:hover:bg-rose-950/50 transition-colors disabled:opacity-50"
                          >
                            <AppIcon name="trash" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
