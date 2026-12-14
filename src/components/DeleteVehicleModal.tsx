import { Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { ReadingRow } from '../types/datalogger';
import {
  collectVehicleDeleteTargets,
  getUniqueActivePlates,
} from '../utils/trackerLogic';

interface DeleteVehicleModalProps {
  isOpen: boolean;
  initialRow: ReadingRow | null;
  allRows: ReadingRow[];
  onClose: () => void;
  onConfirmDelete: (targets: ReadingRow[]) => Promise<void>;
}

export function DeleteVehicleModal({
  isOpen,
  initialRow,
  allRows,
  onClose,
  onConfirmDelete,
}: DeleteVehicleModalProps) {
  const activePlates = useMemo(() => getUniqueActivePlates(allRows), [allRows]);

  const [selectedPlate, setSelectedPlate] = useState<string>('');
  const [scopeMonthKey, setScopeMonthKey] = useState<'ALL' | string>('ALL');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialRow) {
      setSelectedPlate(initialRow.plate);
      setScopeMonthKey('ALL');
    } else {
      setSelectedPlate((prev) =>
        prev && activePlates.includes(prev) ? prev : (activePlates[0] ?? ''),
      );
      setScopeMonthKey('ALL');
    }
  }, [isOpen, initialRow, activePlates]);

  const plateMonths = useMemo(() => {
    if (!selectedPlate) return [];
    return allRows
      .filter((r) => r.plate === selectedPlate)
      .sort((a, b) => a.monthOrder - b.monthOrder);
  }, [allRows, selectedPlate]);

  const targets = useMemo(
    () => collectVehicleDeleteTargets(allRows, selectedPlate, scopeMonthKey),
    [allRows, selectedPlate, scopeMonthKey],
  );

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedPlate) {
      setError('Lütfen silinecek aracı seçin.');
      return;
    }
    if (targets.length === 0) {
      setError('Seçilen kapsama uygun aktif kayıt bulunamadı.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onConfirmDelete(targets);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Araç silinirken bir hata oluştu.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-vehicle-title"
    >
      <div className="w-full max-w-md bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2
              className="w-4 h-4 text-rose-800 dark:text-rose-400"
              aria-hidden="true"
            />
            <h2
              id="delete-vehicle-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Araç Sil
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-300/70 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {activePlates.length === 0 ? (
            <p className="text-xs text-slate-700 dark:text-slate-300">
              Tabloda silinebilecek aktif araç bulunmuyor.
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="delete-plate-select"
                  className="block text-xs font-medium text-slate-800 dark:text-slate-300"
                >
                  Silinecek Araç Plakası
                </label>
                <select
                  id="delete-plate-select"
                  value={selectedPlate}
                  onChange={(e) => {
                    setSelectedPlate(e.target.value);
                    setScopeMonthKey('ALL');
                    if (error) setError(null);
                  }}
                  className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-700"
                >
                  {activePlates.map((plate) => (
                    <option key={plate} value={plate}>
                      {plate}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="delete-scope-select"
                  className="block text-xs font-medium text-slate-800 dark:text-slate-300"
                >
                  Silme Kapsamı
                </label>
                <select
                  id="delete-scope-select"
                  value={scopeMonthKey}
                  onChange={(e) => {
                    setScopeMonthKey(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-700"
                >
                  <option value="ALL">
                    Tüm aktif dönemlerden sil ({plateMonths.length} ay)
                  </option>
                  {plateMonths.map((item) => (
                    <option key={item.id} value={item.monthKey}>
                      Sadece {item.monthLabel} kaydını sil
                    </option>
                  ))}
                </select>
              </div>

              <p className="px-3 py-2 text-xs rounded-lg border border-rose-400/70 dark:border-rose-800/80 bg-rose-100/70 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 leading-relaxed">
                <strong>{selectedPlate}</strong> plakasına ait{' '}
                <strong>{targets.length}</strong> aylık kayıt takip tablosundan
                kaldırılacak ve işlem loglarına kaydedilecektir.
              </p>
            </>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-800 dark:text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/70 dark:bg-transparent text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting || targets.length === 0}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-rose-800 text-slate-100 hover:bg-rose-900 dark:bg-rose-700 dark:text-slate-100 dark:hover:bg-rose-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Siliniyor...' : 'Aracı Sil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
