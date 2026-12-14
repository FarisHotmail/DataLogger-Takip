import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AccessSession } from '../types/datalogger';
import { validatePasswordChange } from '../utils/authLogic';

interface ChangePasswordModalProps {
  isOpen: boolean;
  session: AccessSession | null;
  onClose: () => void;
  onSubmitNewPassword: (newHash: string) => Promise<void>;
}

export function ChangePasswordModal({
  isOpen,
  session,
  onClose,
  onSubmitNewPassword,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !session) return null;

  function resetAndClose() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccessMessage(null);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!session) return;

    const validation = validatePasswordChange(
      currentPassword,
      newPassword,
      confirmPassword,
      session.authHash,
    );
    if (!validation.ok) {
      setError(validation.error);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmitNewPassword(validation.newHash);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMessage('Şifreniz başarıyla güncellendi.');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Şifre güncellenirken bir hata oluştu.',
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
      aria-labelledby="change-password-title"
    >
      <div className="w-full max-w-md bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-sky-800 dark:text-sky-400" aria-hidden="true" />
            <div>
              <h2
                id="change-password-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Şifre Değiştir
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-400">
                Kullanıcı: {session.username}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Kapat"
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-300/70 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="current-password"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Mevcut Şifre
            </label>
            <input
              id="current-password"
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Mevcut şifreniz"
              autoFocus
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Yeni Şifre
            </label>
            <input
              id="new-password"
              type={showPasswords ? 'text' : 'password'}
              maxLength={80}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Yeni şifreniz"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-password"
              className="block text-xs font-medium text-slate-800 dark:text-slate-300"
            >
              Yeni Şifre (Tekrar)
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showPasswords ? 'text' : 'password'}
                maxLength={80}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Yeni şifrenizi tekrar girin"
                className="w-full pl-3 pr-10 py-2 text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                aria-label={showPasswords ? 'Şifreleri gizle' : 'Şifreleri göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {showPasswords ? (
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

          {successMessage && (
            <p
              role="status"
              className="text-xs font-medium text-emerald-800 dark:text-emerald-400"
            >
              {successMessage}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/70 dark:bg-transparent text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-800 text-slate-100 hover:bg-sky-900 dark:bg-sky-700 dark:text-slate-100 dark:hover:bg-sky-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Kaydediliyor...' : 'Şifreyi Güncelle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
