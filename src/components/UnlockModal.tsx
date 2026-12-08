import { Eye, EyeOff, LockKeyhole, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AccessSession } from '../types/datalogger';
import { verifyAccessPasscode } from '../utils/authLogic';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (session: AccessSession) => Promise<void>;
  reasonText?: string | null;
}

export function UnlockModal({
  isOpen,
  onClose,
  onUnlock,
  reasonText,
}: UnlockModalProps) {
  const [userName, setUserName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = verifyAccessPasscode(userName, passcode);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onUnlock(result.session);
      setPasscode('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Yetkilendirme sırasında bir hata oluştu.',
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
      aria-labelledby="unlock-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LockKeyhole className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h2
              id="unlock-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Düzenleme Yetkisi Aç
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {reasonText ||
              'Okuma durumlarını güncellemek, not eklemek veya plaka eklemek için adınızı ve yetkili şifreyi girin. Tüm işlemleriniz kullanıcı adınızla log kaydına işlenir.'}
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="unlock-username"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Ad Soyad / Kullanıcı
            </label>
            <input
              id="unlock-username"
              type="text"
              maxLength={80}
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Örn: Ahmet Yılmaz"
              autoFocus
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="unlock-passcode"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Erişim Şifresi
            </label>
            <div className="relative">
              <input
                id="unlock-passcode"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Şifrenizi girin"
                className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'Şifreyi gizle' : 'Şifreyi göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {showPasscode ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Doğrulanıyor...' : 'Yetkiyi Aç'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
