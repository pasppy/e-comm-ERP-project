import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) {
    return <dialog ref={dialogRef} className="kora-modal" aria-labelledby="confirm-dialog-title" />;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="kora-modal"
    >
      <div className="w-[min(28rem,calc(100vw-2rem))] bg-surface border border-line-strong shadow-[0_24px_60px_rgba(18,18,16,0.2)] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 shrink-0 border flex items-center justify-center ${
                variant === 'danger'
                  ? 'bg-status-error-soft border-status-error/30 text-status-error'
                  : 'bg-accent-soft border-accent/30 text-accent'
              }`}
            >
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h1 id="confirm-dialog-title" className="font-display text-xl text-ink">
                {title}
              </h1>
              <p id="confirm-dialog-desc" className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="p-1.5 -mr-1.5 -mt-1.5 text-ink-muted hover:text-ink transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-4 border-t border-line flex items-center justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="px-5 py-2.5 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-5 py-2.5 text-xs uppercase tracking-editorial font-medium transition-colors ${
              variant === 'danger'
                ? 'bg-status-error text-white hover:bg-status-error/90'
                : 'bg-ink text-canvas hover:bg-ink/88'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
