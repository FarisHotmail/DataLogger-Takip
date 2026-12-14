import { AppIcon } from './AppIcon';

export interface ToastNotice {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void | Promise<void>;
}

interface ToastBannerProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
  undoBusy?: boolean;
}

export function ToastBanner({
  toast,
  onDismiss,
  undoBusy = false,
}: ToastBannerProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-banner"
      style={{
        bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
      }}
      className="fixed right-3 left-3 sm:left-auto sm:max-w-sm z-50 flex items-center justify-between gap-2.5 px-3 py-2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]"
    >
      <span className="text-xs font-medium leading-snug">{toast.message}</span>

      <div className="flex items-center gap-1.5 shrink-0">
        {toast.onUndo && (
          <button
            type="button"
            disabled={undoBusy}
            onClick={() => void toast.onUndo?.()}
            data-testid="toast-undo-btn"
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-[2px] bg-[var(--accent)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60"
          >
            <AppIcon name="undo" />
            <span>{toast.undoLabel ?? 'Geri Al'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Bildirimi kapat"
          className="p-1 text-xs rounded-[2px] text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] transition-colors"
        >
          <AppIcon name="close" />
        </button>
      </div>
    </div>
  );
}
