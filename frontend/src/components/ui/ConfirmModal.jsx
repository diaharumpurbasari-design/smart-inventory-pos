import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi Tindakan',
  message,
  confirmLabel = 'Ya, Lanjutkan',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3.5 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#FFE3EB] border border-[#F7C2D1] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-[#9E425D]" />
        </div>
        <p className="text-sm text-[#6E4C36] leading-relaxed pt-0.5">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 rounded-xl text-xs font-bold border border-[#E8DDD0] text-[#735641] hover:bg-[#FFF3DF] transition-colors cursor-pointer disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#7A4F32] text-[#FFFBF5] hover:bg-[#5C3A23] transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Memproses...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
