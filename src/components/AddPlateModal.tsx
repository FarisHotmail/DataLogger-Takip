import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { MONTHS } from '../data/seedData';
import { normalizePlate, validatePlate } from '../utils/trackerLogic';

interface AddPlateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (params: { plate: string; targetMonthKey: 'ALL' | string }) => Promise<void>;
  existingIds: Set<string>;
}

export function AddPlateModal({
  isOpen,
  onClose,
  onSubmit,
  existingIds,
}: AddPlateModalProps) {
  const [plateInput, setPlateInput] = useState('');
  const [targetMonthKey, setTargetMonthKey] = useState<'ALL' | string>('ALL');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const normalized = normalizePlate(plateInput);
    const validationErr = validatePlate(normalized);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const monthsToCheck =
      targetMonthKey === 'ALL'
        ? MONTHS
        : MONTHS.filter((m) => m.key === targetMonthKey);

    const newEntries = monthsToCheck.filter(
      (m) => !existingIds.has(`${m.key}__${normalized}`),
    );

    if (newEntries.length === 0) {
      setError('Bu plaka seçilen dönemlerde zaten mevcut.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ plate: normalized, targetMonthKey });
      setPlateInput('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Plaka eklenirken bir hata oluştu.',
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
      aria-labelledby="add-plate-title"
    >
      <div className="w-full max-w-md bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="add-plate-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Yeni Plaka Ekle
          </h2>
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
          <div className="space-y-1.5">
            <label
              htmlFor="new-plate-input"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Araç Plakası
            </label>
            <input
              id="new-plate-input"
              type="text"
              value={plateInput}
              onChange={(e) => {
                setPlateInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Örn: 35ABC123"
              autoFocus
              className="w-full px-3 py-2 text-sm font-mono-tabular uppercase rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-plate-month"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Eklenecek Dönem
            </label>
            <select
              id="new-plate-month"
              value={targetMonthKey}
              onChange={(e) => setTargetMonthKey(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-700"
            >
              <option value="ALL">Tüm Dönem (Aralık 2026 – Kasım 2027)</option>
              {MONTHS.map((m) => (
                <option key={m.key} value={m.key}>
                  Sadece {m.label}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-800 dark:text-rose-400">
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
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-800 text-slate-100 hover:bg-sky-900 dark:bg-sky-700 dark:text-slate-100 dark:hover:bg-sky-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Ekleniyor...' : 'Plakayı Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
