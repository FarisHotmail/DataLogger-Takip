import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { AccessSession } from '../types/datalogger';
import { validatePasswordChange } from '../utils/authLogic';
import { AppIcon } from './AppIcon';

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

  const resetAndClose = useCallback(() => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccessMessage(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || !session) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) resetAndClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, session, submitting, resetAndClose]);

  if (!isOpen || !session) return null;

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex text-[var(--accent)] text-base">
              <AppIcon name="key" />
            </span>
            <div>
              <h2
                id="change-password-title"
                className="text-base font-semibold text-[var(--ink-primary)]"
              >
                Şifre Değiştir
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Kullanıcı: {session.username}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Kapat"
            className="p-1.5 text-base rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <AppIcon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="current-password"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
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
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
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
              className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-password"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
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
                className="w-full pl-3 pr-10 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                aria-label={showPasswords ? 'Şifreleri gizle' : 'Şifreleri göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                {showPasswords ? <AppIcon name="eyeOff" /> : <AppIcon name="eye" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 dark:text-rose-400"
            >
              {error}
            </p>
          )}

          {successMessage && (
            <p
              role="status"
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              {successMessage}
            </p>
          )}

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Kaydediliyor...' : 'Şifreyi Güncelle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
