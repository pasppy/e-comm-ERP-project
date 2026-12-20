import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { generateId } from '../utils/formatters';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [liveText, setLiveText] = useState('');
  const timersRef = useRef({});

  const dismissToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description = '', variant = 'success', duration = 3400 }) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      setLiveText(description ? `${title}. ${description}` : title);

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach(clearTimeout);
    };
  }, []);

  const pauseTimer = (id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
  };

  const resumeTimer = (id) => {
    if (!timersRef.current[id]) {
      timersRef.current[id] = setTimeout(() => dismissToast(id), 2200);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Accessible screen reader live region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      {/* Persistent toast container */}
      <div
        role="region"
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'error'
              ? AlertCircle
              : toast.variant === 'info'
                ? Info
                : CheckCircle2;

          const iconColor =
            toast.variant === 'error'
              ? 'text-status-error'
              : toast.variant === 'info'
                ? 'text-ink-secondary'
                : 'text-status-success';

          return (
            <div
              key={toast.id}
              onMouseEnter={() => pauseTimer(toast.id)}
              onMouseLeave={() => resumeTimer(toast.id)}
              onFocus={() => pauseTimer(toast.id)}
              onBlur={() => resumeTimer(toast.id)}
              className="pointer-events-auto bg-surface border border-line-strong shadow-[0_12px_32px_rgba(18,18,16,0.12)] px-4 py-3.5 flex items-start gap-3 transition-all duration-200"
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 -m-1 text-ink-muted hover:text-ink transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
