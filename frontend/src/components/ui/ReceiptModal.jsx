import { Printer } from 'lucide-react';
import Modal from './Modal';
import { formatDateTime, formatRupiah } from '../../utils/formatters';

export default function ReceiptModal({ open, onClose, transaction, settings }) {
  if (!transaction) return null;

  const currency = settings?.currency || 'Rp';
  const details = transaction.details || [];
  const subtotal = details.reduce((sum, d) => sum + Number(d.subtotal || 0), 0);
  const tax = Math.max(0, Number(transaction.total_amount || 0) - subtotal);

  const handlePrint = () => {
    document.body.classList.add('printing-area');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-area');
    }, 300);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Struk Transaksi"
      subtitle={transaction.invoice_number}
      maxWidth="max-w-md"
    >
      <div
        id="print-area"
        className="border border-zinc-200 rounded-xl p-5 bg-white text-zinc-950 space-y-4"
      >
        <div className="text-center border-b border-dashed border-zinc-300 pb-4">
          <h4 className="text-base font-bold uppercase tracking-wide">
            {settings?.app_name || 'SMART INVENTORY'}
          </h4>
          {settings?.address && (
            <p className="text-[11px] text-zinc-500 mt-0.5">{settings.address}</p>
          )}
          {settings?.phone && (
            <p className="text-[11px] text-zinc-500">Telp: {settings.phone}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-y-1 text-xs text-zinc-600 border-b border-dashed border-zinc-300 pb-3 tabular-nums">
          <span>No. Invoice</span>
          <span className="text-right font-semibold text-zinc-950">
            {transaction.invoice_number}
          </span>
          <span>Tanggal</span>
          <span className="text-right">{formatDateTime(transaction.created_at)}</span>
          <span>Kasir</span>
          <span className="text-right">{transaction.user?.name || '-'}</span>
        </div>

        <div className="space-y-2 border-b border-dashed border-zinc-300 pb-3">
          {details.map((d) => (
            <div key={d.id} className="flex items-start justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-zinc-950 truncate">
                  {d.item?.name || 'Barang'}
                </p>
                <p className="text-[11px] text-zinc-500 tabular-nums">
                  {d.quantity} x {formatRupiah(d.price, currency)}
                </p>
              </div>
              <span className="font-semibold text-zinc-950 tabular-nums shrink-0">
                {formatRupiah(d.subtotal, currency)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-xs tabular-nums">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal, currency)}</span>
          </div>
          {tax > 0 && (
            <div className="flex justify-between text-zinc-600">
              <span>Pajak</span>
              <span>{formatRupiah(tax, currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold text-zinc-950 pt-1 border-t border-zinc-200">
            <span>Total</span>
            <span>{formatRupiah(transaction.total_amount, currency)}</span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>Tunai / Bayar</span>
            <span>{formatRupiah(transaction.pay_amount, currency)}</span>
          </div>
          <div className="flex justify-between font-semibold text-zinc-950">
            <span>Kembalian</span>
            <span>{formatRupiah(transaction.change_amount, currency)}</span>
          </div>
        </div>

        {settings?.receipt_footer && (
          <p className="text-center text-[11px] text-zinc-500 pt-3 border-t border-dashed border-zinc-300">
            {settings.receipt_footer}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2.5 mt-5">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-zinc-200 text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
        >
          Tutup
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Cetak Struk
        </button>
      </div>
    </Modal>
  );
}
