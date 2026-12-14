import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { ReadingRow } from '../types/datalogger';
import {
  collectVehicleDeleteTargets,
  getUniqueActivePlates,
} from '../utils/trackerLogic';
import { AppIcon } from './AppIcon';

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

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-vehicle-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex text-rose-700 dark:text-rose-400 text-base">
              <AppIcon name="trash" />
            </span>
            <h2
              id="delete-vehicle-title"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              Araç Sil
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 text-base rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <AppIcon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          {activePlates.length === 0 ? (
            <p className="text-xs text-[var(--ink-secondary)]">
              Tabloda silinebilecek aktif araç bulunmuyor.
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="delete-plate-select"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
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
                  className="w-full px-3 py-2 text-sm font-mono-tabular rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] focus:outline-none"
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
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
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
                  className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] focus:outline-none"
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

              <p className="px-3 py-2 text-xs rounded-[2px] border border-rose-400/70 dark:border-rose-800/80 bg-rose-100/70 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 leading-relaxed">
                <strong>{selectedPlate}</strong> plakasına ait{' '}
                <strong>{targets.length}</strong> aylık kayıt takip tablosundan
                kaldırılacak ve işlem loglarına kaydedilecektir.
              </p>
            </>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 dark:text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting || targets.length === 0}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-700 dark:hover:bg-rose-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Siliniyor...' : 'Aracı Sil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
