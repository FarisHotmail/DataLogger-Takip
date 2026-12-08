import { CheckCircle2, Clock, FileText, Trash2, AlertTriangle } from 'lucide-react';
import type { MonthlyResult, ReaderStatus, ReadingRow } from '../types/datalogger';

interface TrackerTableProps {
  rows: ReadingRow[];
  onToggleReader: (row: ReadingRow, readerIndex: 1 | 2) => void;
  onOpenNote: (row: ReadingRow) => void;
  onRemoveCustomRow: (row: ReadingRow) => void;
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
      className={`inline-flex items-center justify-center gap-1.5 min-w-[116px] min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 ${
        isDone
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
          : 'bg-amber-50/80 border-amber-200 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-300 dark:hover:bg-amber-900/50'
      }`}
    >
      {isDone ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{status}</span>
    </button>
  );
}

function ResultIndicator({ result }: { result: MonthlyResult }) {
  if (result === 'TAMAMLANDI') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>TAMAMLANDI</span>
      </span>
    );
  }
  if (result === '1 OKUMA EKSİK') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>1 OKUMA EKSİK</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>OKUMA BEKLİYOR</span>
    </span>
  );
}

export function TrackerTable({
  rows,
  onToggleReader,
  onOpenNote,
  onRemoveCustomRow,
  onResetFilters,
  busyRowId,
}: TrackerTableProps) {
  if (rows.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Filtrelere uygun kayıt bulunamadı
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Arama terimini değiştirin veya aktif ay ve durum filtrelerini temizleyerek tüm kayıtları görüntüleyin.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-opacity"
          >
            Filtreleri Temizle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <th scope="col" className="py-3 px-4 whitespace-nowrap">
                Ay
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap">
                Plaka
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap text-center">
                1. Okuyucu
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap text-center">
                2. Okuyucu
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap">
                Aylık Sonuç
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap text-right">
                Not / İşlem
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {rows.map((row) => {
              const isBusy = busyRowId === row.id;
              return (
                <tr
                  key={row.id}
                  data-testid={`row-${row.id}`}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap font-medium">
                    {row.monthLabel}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100 tracking-wide">
                      {row.plate}
                    </span>
                    {row.note && (
                      <span className="block text-xs text-slate-500 dark:text-slate-400 max-w-[200px] truncate mt-0.5">
                        {row.note}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <ReaderToggleButton
                      status={row.reader1}
                      label="1. Okuyucu"
                      plate={row.plate}
                      monthLabel={row.monthLabel}
                      disabled={isBusy}
                      onClick={() => onToggleReader(row, 1)}
                    />
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <ReaderToggleButton
                      status={row.reader2}
                      label="2. Okuyucu"
                      plate={row.plate}
                      monthLabel={row.monthLabel}
                      disabled={isBusy}
                      onClick={() => onToggleReader(row, 2)}
                    />
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <ResultIndicator result={row.result} />
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenNote(row)}
                        aria-label={`${row.plate} ${row.monthLabel} için not ekle veya düzenle`}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                          row.note
                            ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{row.note ? 'Notu Düzenle' : 'Not'}</span>
                      </button>

                      {row.isCustom && (
                        <button
                          type="button"
                          onClick={() => onRemoveCustomRow(row)}
                          disabled={isBusy}
                          aria-label={`${row.plate} ${row.monthLabel} kaydını sil`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
