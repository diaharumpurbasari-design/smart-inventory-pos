import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ToastContext = createContext(null);

let nextToastId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, type = 'success') => {
      const id = nextToastId++;
      setToasts((list) => [...list, { id, message, type }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const toast = useMemo(
    () => ({
      success: (message) => show(message, 'success'),
      error: (message) => show(message, 'error'),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const isError = t.type === 'error';
          return (
            <div
              key={t.id}
              role="alert"
              className={`pointer-events-auto animate-toast-in flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm ${
                isError
                  ? 'bg-white border-zinc-900 text-zinc-950'
                  : 'bg-zinc-950 border-zinc-800 text-white'
              }`}
            >
              {isError ? (
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-zinc-950" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-white" />
              )}
              <span className="flex-1 font-medium leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className={`p-0.5 rounded transition-colors cursor-pointer ${
                  isError
                    ? 'text-zinc-400 hover:text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
