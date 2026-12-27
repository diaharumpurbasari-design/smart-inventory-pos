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
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const isError = t.type === 'error';
          return (
            <div
              key={t.id}
              role="alert"
              className={`pointer-events-auto animate-toast-in flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-[0_12px_28px_-6px_rgba(141,94,60,0.2)] text-sm ${
                isError
                  ? 'bg-[#FFF0F4] border-[#F4A8BC] text-[#7A3348]'
                  : 'bg-[#7A4F32] border-[#6A4329] text-[#FFFBF5]'
              }`}
            >
              {isError ? (
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C85A79]" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#FFE7B3]" />
              )}
              <span className="flex-1 font-semibold leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className={`p-0.5 rounded-lg transition-colors cursor-pointer ${
                  isError
                    ? 'text-[#C85A79] hover:bg-[#FFD6E0]'
                    : 'text-[#EAD3BF] hover:text-white'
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
