import { useEffect, useState, type FormEvent } from 'react';
import type { ReadingRow } from '../types/datalogger';
import { NOTE_MAX_LENGTH, validateNote } from '../utils/trackerLogic';
import { AppIcon } from './AppIcon';

interface NoteModalProps {
  row: ReadingRow | null;
  onClose: () => void;
  onSave: (row: ReadingRow, note: string) => Promise<void>;
}

export function NoteModal({ row, onClose, onSave }: NoteModalProps) {
  const [noteText, setNoteText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNoteText(row?.note ?? '');
    setError(null);
  }, [row]);

  useEffect(() => {
    if (!row) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [row, saving, onClose]);

  if (!row) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!row || saving) return;

    const trimmed = noteText.trim();
    const validationErr = validateNote(trimmed);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    // Deduplicate redundant Firestore write when note content has not changed
    if (trimmed === row.note.trim()) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      await onSave(row, trimmed);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Not kaydedilirken hata oluştu.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2
              id="note-modal-title"
              className="text-base font-semibold text-[var(--ink-primary)]"
            >
              Satır Notu
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5 font-mono-tabular">
              {row.plate} · {row.monthLabel}
            </p>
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

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="row-note-input"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Açıklama (Opsiyonel)
            </label>
            <textarea
              id="row-note-input"
              rows={3}
              maxLength={NOTE_MAX_LENGTH}
              value={noteText}
              onChange={(e) => {
                setNoteText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Örn: Cihaz serviste, 2. okuma haftaya alınacak."
              autoFocus
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none resize-none"
            />
            <p className="text-right text-xs text-[var(--ink-muted)] tabular-nums">
              {noteText.length}/{NOTE_MAX_LENGTH}
            </p>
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
              disabled={saving}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
