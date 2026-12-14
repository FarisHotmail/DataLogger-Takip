import { Eye, EyeOff, LogIn, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { authenticateUserWithFirestore } from '../services/firestoreService';
import type { AccessSession } from '../types/datalogger';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (session: AccessSession) => Promise<void>;
  reasonText?: string | null;
}

export function LoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  reasonText,
}: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await authenticateUserWithFirestore(username, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      await onLoginSuccess(result.session);
      setPassword('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Giriş yapılırken bir hata oluştu.',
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
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogIn className="w-4 h-4 text-sky-800 dark:text-sky-400" aria-hidden="true" />
            <h2
              id="login-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Giriş Yap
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
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {reasonText ||
              'Okuma durumlarını güncellemek, not veya yeni plaka eklemek için kullanıcı adınız ve şifrenizle giriş yapın.'}
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="login-username"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Kullanıcı Adı
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              maxLength={32}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Kullanıcı adınız"
              autoFocus
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Şifre
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Şifrenizi girin"
                className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {showPassword ? (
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
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-800 text-slate-100 hover:bg-sky-900 dark:bg-sky-700 dark:text-slate-100 dark:hover:bg-sky-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
