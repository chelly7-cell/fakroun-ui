
"use client";

import * as React from "react";

export type ToastVariant =
  | "default"
  | "success"
  | "warning"
  | "destructive";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastData extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const icons: Record<ToastVariant, React.ReactNode> = {
  default: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m10.3 3.86-8.1 14A2 2 0 0 0 3.9 21h16.2a2 2 0 0 0 1.7-3.1l-8.1-14a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  ),
  destructive: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6M9 9l6 6" />
    </svg>
  ),
};

function ToastItem({
  item,
  onDismiss,
}: {
  item: ToastData;
  onDismiss: (id: string) => void;
}) {
  const variant = item.variant ?? "default";

  return (
    <div
      className={`fui-toast fui-toast-${variant}`}
      role={variant === "destructive" ? "alert" : "status"}
      aria-live={variant === "destructive" ? "assertive" : "polite"}
    >
      <div className="fui-toast-icon">{icons[variant]}</div>

      <div className="fui-toast-content">
        <div className="fui-toast-title">{item.title}</div>
        {item.description && (
          <div className="fui-toast-description">{item.description}</div>
        )}
      </div>

      <button
        type="button"
        className="fui-toast-close"
        aria-label="Close notification"
        onClick={() => onDismiss(item.id)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export function ToastProvider({
  children,
  duration = 4000,
  limit = 5,
}: {
  children: React.ReactNode;
  duration?: number;
  limit?: number;
}) {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);
  const timers = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const dismiss = React.useCallback((id: string) => {
    const timer = timers.current.get(id);

    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const dismissAll = React.useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current.clear();
    setToasts([]);
  }, []);

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

      const item: ToastData = {
        ...options,
        id,
        variant: options.variant ?? "default",
      };

      setToasts((current) => [...current, item].slice(-Math.max(1, limit)));

      const timeout = options.duration ?? duration;

      if (timeout > 0) {
        const timer = setTimeout(() => {
          dismiss(id);
        }, timeout);

        timers.current.set(id, timer);
      }

      return id;
    },
    [dismiss, duration, limit]
  );

  React.useEffect(() => {
    const activeTimers = timers.current;

    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const value = React.useMemo(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fui-toast-viewport" aria-label="Notifications">
        {toasts.map((item) => (
          <ToastItem key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider.");
  }

  return context;
}
