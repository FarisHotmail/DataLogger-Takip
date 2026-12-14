import { useEffect, useState, type FormEvent } from 'react';
import { MONTHS } from '../data/seedData';
import { normalizePlate, validatePlate } from '../utils/trackerLogic';
import { AppIcon } from './AppIcon';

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

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-plate-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2
            id="add-plate-title"
            className="text-base font-semibold text-[var(--ink-primary)]"
          >
            Yeni Plaka Ekle
          </h2>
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
          <div className="space-y-1.5">
            <label
              htmlFor="new-plate-input"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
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
              className="w-full px-3 py-2 text-sm font-mono-tabular uppercase rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-plate-month"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Eklenecek Dönem
            </label>
            <select
              id="new-plate-month"
              value={targetMonthKey}
              onChange={(e) => setTargetMonthKey(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] focus:outline-none"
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
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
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
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Ekleniyor...' : 'Plakayı Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
