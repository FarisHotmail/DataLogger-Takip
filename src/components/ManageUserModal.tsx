import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type {
  AccessSession,
  RegisteredUserSummary,
  UserRole,
} from '../types/datalogger';
import {
  canManageTargetUser,
  validateManagedPasswordReset,
} from '../utils/authLogic';
import { AppIcon } from './AppIcon';

interface ManageUserModalProps {
  target: RegisteredUserSummary | null;
  session: AccessSession | null;
  onClose: () => void;
  onSave: (params: {
    target: RegisteredUserSummary;
    nextRole: UserRole;
    nextIsActive: boolean;
    nextPasswordHash?: string;
  }) => Promise<void>;
}

export function ManageUserModal({
  target,
  session,
  onClose,
  onSave,
}: ManageUserModalProps) {
  const [role, setRole] = useState<UserRole>('user');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!target) return;
    setRole(target.role);
    setIsActive(target.isActive);
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError(null);
    setSubmitting(false);
  }, [target]);

  const handleClose = useCallback(() => {
    if (submitting) return;
    setError(null);
    onClose();
  }, [onClose, submitting]);

  useEffect(() => {
    if (!target) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) {
        handleClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, submitting, handleClose]);

  if (!target || !session || !canManageTargetUser(session, target.id)) {
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!target) return;

    const wantsPasswordReset =
      newPassword.length > 0 || confirmPassword.length > 0;
    let nextPasswordHash: string | undefined;

    if (wantsPasswordReset) {
      const validation = validateManagedPasswordReset(
        newPassword,
        confirmPassword,
      );
      if (!validation.ok) {
        setError(validation.error);
        return;
      }
      nextPasswordHash = validation.newHash;
    }

    const hasRoleChange = role !== target.role;
    const hasStatusChange = isActive !== target.isActive;
    if (!hasRoleChange && !hasStatusChange && !nextPasswordHash) {
      setError('Herhangi bir değişiklik seçilmedi.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSave({
        target,
        nextRole: role,
        nextIsActive: isActive,
        nextPasswordHash,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Kullanıcı bilgileri güncellenemedi.',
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
      aria-labelledby="manage-user-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex text-[var(--accent)] text-base">
              <AppIcon name="shield" />
            </span>
            <div>
              <h2
                id="manage-user-title"
                className="text-base font-semibold text-[var(--ink-primary)]"
              >
                Kullanıcı Yönetimi
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Hedef Kullanıcı:{' '}
                <span className="font-semibold text-[var(--ink-primary)]">
                  {target.username}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Kapat"
            className="p-1.5 text-base rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] transition-colors"
          >
            <AppIcon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-[var(--ink-secondary)]">
              Yetki Düzeyi
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={role === 'user'}
                onClick={() => {
                  setRole('user');
                  if (error) setError(null);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-colors ${
                  role === 'user'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--ink-primary)]'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                Kullanıcı
              </button>
              <button
                type="button"
                aria-pressed={role === 'admin'}
                onClick={() => {
                  setRole('admin');
                  if (error) setError(null);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-colors ${
                  role === 'admin'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--ink-primary)]'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                Yönetici
              </button>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              {role === 'admin'
                ? target.id === 'ibrahim'
                  ? 'Okuma/düzenleme, araç silme, işlem logları ve salim/emre/yücel yönetimi.'
                  : 'Okuma/düzenleme, araç silme ve işlem loglarına erişim.'
                : 'Yalnızca okuma durumu ve satır notu güncelleme yetkisi.'}
            </p>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-[var(--ink-secondary)]">
              Hesap Durumu
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setIsActive(true);
                  if (error) setError(null);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-colors ${
                  isActive
                    ? 'bg-emerald-500/15 border-emerald-600/60 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                aria-pressed={!isActive}
                onClick={() => {
                  setIsActive(false);
                  if (error) setError(null);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-[2px] border transition-colors ${
                  !isActive
                    ? 'bg-rose-500/15 border-rose-600/60 text-rose-800 dark:text-rose-300'
                    : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                Askıya Al
              </button>
            </div>
            {!isActive && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                Askıya alınan hesap giriş yapamaz ve açık oturumu sonlandırılır.
              </p>
            )}
          </fieldset>

          <div className="pt-1 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Şifre Sıfırlama (İsteğe Bağlı)
              </span>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                {showPassword ? (
                  <AppIcon name="eyeOff" />
                ) : (
                  <AppIcon name="eye" />
                )}
                <span>{showPassword ? 'Gizle' : 'Göster'}</span>
              </button>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="managed-new-password"
                className="block text-xs text-[var(--ink-muted)]"
              >
                Yeni Şifre
              </label>
              <input
                id="managed-new-password"
                type={showPassword ? 'text' : 'password'}
                maxLength={80}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Boş bırakılırsa mevcut şifre korunur"
                className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="managed-confirm-password"
                className="block text-xs text-[var(--ink-muted)]"
              >
                Yeni Şifre (Tekrar)
              </label>
              <input
                id="managed-confirm-password"
                type={showPassword ? 'text' : 'password'}
                maxLength={80}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Yeni şifreyi tekrar girin"
                className="w-full px-3 py-2 text-sm rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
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

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] transition-colors disabled:opacity-50"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              {submitting ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
