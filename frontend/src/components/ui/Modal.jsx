import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-[#4A3323]/35 backdrop-blur-[2px] animate-backdrop-in"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)] flex flex-col bg-white border border-[#EDE2D5] rounded-3xl shadow-[0_24px_60px_-14px_rgba(74,51,35,0.28)] animate-modal-in overflow-hidden`}
      >
        <div className="shrink-0 flex items-start justify-between gap-4 px-6 py-4 bg-[#FFFBF5] border-b border-[#EDE2D5]">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#4A3323] truncate">{title}</h3>
            {subtitle && <p className="text-xs text-[#9A7E66] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 p-1.5 rounded-xl text-[#A48A72] hover:text-[#4A3323] hover:bg-[#FFF0D9] transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 p-6 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}
