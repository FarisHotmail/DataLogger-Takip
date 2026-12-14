import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { ReadingRow } from '../types/datalogger';
import { NOTE_MAX_LENGTH, validateNote } from '../utils/trackerLogic';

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

  if (!row) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!row) return;

    const trimmed = noteText.trim();
    const validationErr = validateNote(trimmed);
    if (validationErr) {
      setError(validationErr);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
    >
      <div className="w-full max-w-md bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2
              id="note-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Satır Notu
            </h2>
            <p className="text-xs text-slate-700 dark:text-slate-400 mt-0.5 font-mono-tabular">
              {row.plate} · {row.monthLabel}
            </p>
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
          <div className="space-y-1.5">
            <label
              htmlFor="row-note-input"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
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
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700 resize-none"
            />
            <p className="text-right text-xs text-slate-600 dark:text-slate-500 tabular-nums">
              {noteText.length}/{NOTE_MAX_LENGTH}
            </p>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-800 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/70 dark:bg-transparent text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-800 text-slate-100 hover:bg-sky-900 dark:bg-sky-700 dark:text-slate-100 dark:hover:bg-sky-600 transition-colors disabled:opacity-50"
            >
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
