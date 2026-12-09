'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@pathixo/ui';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'tone'>> {
  id: string;
  description?: string;
}

interface ConsoleToastContextValue {
  toast: (input: ToastInput) => void;
}

const ConsoleToastContext = React.createContext<
  ConsoleToastContextValue | undefined
>(undefined);

export function ConsoleToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const timersRef = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const counterRef = React.useRef(0);

  const dismiss = React.useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  React.useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      for (const timer of activeTimers.values()) {
        clearTimeout(timer);
      }
      activeTimers.clear();
    };
  }, []);

  const toast = React.useCallback(
    (input: ToastInput) => {
      counterRef.current += 1;
      const id = `toast-${counterRef.current}`;
      const nextItem: ToastItem = {
        id,
        title: input.title,
        tone: input.tone ?? 'info',
        ...(input.description ? { description: input.description } : {}),
      };

      setToasts((prev) => [...prev.slice(-3), nextItem]);

      const timer = setTimeout(() => {
        dismiss(id);
      }, 4200);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  return (
    <ConsoleToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const Icon =
            item.tone === 'success'
              ? CheckCircle2
              : item.tone === 'error'
                ? AlertCircle
                : Info;
          const iconClass =
            item.tone === 'success'
              ? 'text-success'
              : item.tone === 'error'
                ? 'text-danger'
                : 'text-brand';

          return (
            <div
              key={item.id}
              role="status"
              className="pointer-events-auto flex items-start gap-2.5 rounded-md border border-border bg-surface p-3 shadow-lg"
            >
              <Icon
                className={cn('mt-0.5 h-4 w-4 shrink-0', iconClass)}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-semibold text-text-primary">
                  {item.title}
                </div>
                {item.description && (
                  <p className="mt-0.5 text-text-secondary leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 cursor-pointer rounded-sm p-0.5 text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ConsoleToastContext.Provider>
  );
}

export function useConsoleToast(): ConsoleToastContextValue {
  const ctx = React.useContext(ConsoleToastContext);
  if (!ctx) {
    return {
      toast: () => {},
    };
  }
  return ctx;
}
