import type { MonthlyResult, ReaderStatus, ReadingRow } from '../types/datalogger';
import { computeReaderColumnCounts } from '../utils/trackerLogic';
import { AppIcon } from './AppIcon';

interface TrackerTableProps {
  rows: ReadingRow[];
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
  onClick,
}: {
  status: ReaderStatus;
  label: string;
  plate: string;
  monthLabel: string;
  disabled: boolean;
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
      className={`inline-flex items-center justify-center gap-1.5 min-w-[112px] min-h-[30px] px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 ${
        isDone
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
          : 'bg-amber-50/80 border-amber-200 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-300 dark:hover:bg-amber-900/50'
      }`}
    >
      {isDone ? (
        <AppIcon name="checkCircle" />
      ) : (
        <AppIcon name="clock" />
      )}
      <span>{status}</span>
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

export function TrackerTable({
  rows,
  onToggleReader,
  onOpenNote,
  canDeleteVehicles,
  onOpenDeleteVehicle,
  onResetFilters,
  busyRowId,
}: TrackerTableProps) {
  if (rows.length === 0) {
    return (
      <div className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Filtrelere uygun kayıt bulunamadı
        </p>
        <p className="text-sm text-slate-700 dark:text-slate-400 max-w-md mx-auto">
          Arama terimini değiştirin veya aktif ay ve durum filtrelerini temizleyerek tüm kayıtları görüntüleyin.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 text-slate-100 dark:bg-slate-700 dark:text-slate-100 hover:bg-slate-900 dark:hover:bg-slate-600 transition-colors"
          >
            Filtreleri Temizle
          </button>
        </div>
      </div>
    );
  }

  const counts = computeReaderColumnCounts(rows);

  return (
    <div className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-500 dark:border-slate-600 bg-slate-300/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-800 dark:text-slate-400">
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
                  className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200"
                >
                  {counts.reader1Read}/{counts.total}
                </span>
              </th>
              <th scope="col" className="py-2 px-4 whitespace-nowrap text-center">
                <span>2. Okuyucu </span>
                <span
                  data-testid="reader2-header-count"
                  title={`Okunan: ${counts.reader2Read} · Okunmayan: ${counts.reader2Unread} · Toplam: ${counts.total}`}
                  className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200"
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
          <tbody className="divide-y divide-slate-500 dark:divide-slate-600 text-sm">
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
                      : 'hover:bg-slate-300/50 dark:hover:bg-slate-800/40 transition-colors'
                  }
                >
                  <td className="py-1.5 px-4 text-slate-800 dark:text-slate-300 whitespace-nowrap font-medium">
                    {row.monthLabel}
                  </td>
                  <td className="py-1.5 px-4 whitespace-nowrap">
                    <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 tracking-wide">
                      {row.plate}
                    </span>
                    {hasNote && (
                      <span className="block text-xs text-slate-800 dark:text-slate-300 max-w-[200px] truncate mt-0.5">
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
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                          hasNote
                            ? 'border-sky-700/50 bg-sky-800/15 text-sky-900 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-transparent text-slate-800 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-800'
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
                          className="inline-flex items-center justify-center p-1.5 text-xs rounded-md border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-transparent text-rose-700 dark:text-rose-400 hover:bg-rose-200/70 dark:hover:bg-rose-950/50 transition-colors disabled:opacity-50"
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
  );
}
