import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import Modal from './Modal';
import { formatDateTime, formatRupiah } from '../../utils/formatters';

function ReceiptContent({ transaction, settings, currency, details, subtotal, tax }) {
  return (
    <div className="space-y-4 text-[#4A3323]">
      <div className="text-center pb-4 border-b border-dashed border-[#DCCAB5]">
        <p className="text-base font-bold uppercase tracking-wide font-['Fredoka'] text-[#4A3323]">
          {settings?.app_name || 'SMART INVENTORY'}
        </p>
        {settings?.address && (
          <p className="text-[11px] text-[#8C7059] mt-0.5">{settings.address}</p>
        )}
        {settings?.phone && (
          <p className="text-[11px] text-[#8C7059]">Telp: {settings.phone}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-y-1.5 text-xs text-[#8C7059] pb-3.5 border-b border-dashed border-[#DCCAB5] tabular-nums">
        <span>No. Invoice</span>
        <span className="text-right font-bold text-[#4A3323]">
          {transaction.invoice_number}
        </span>
        <span>Tanggal</span>
        <span className="text-right font-medium text-[#6E4C36]">
          {formatDateTime(transaction.created_at)}
        </span>
        <span>Kasir</span>
        <span className="text-right font-medium text-[#6E4C36]">
          {transaction.user?.name || '-'}
        </span>
      </div>

      <div className="space-y-2.5 pb-3.5 border-b border-dashed border-[#DCCAB5]">
        {details.map((d) => (
          <div key={d.id} className="flex items-start justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-[#4A3323] truncate">
                {d.item?.name || 'Barang'}
              </p>
              <p className="text-[11px] text-[#9A7E66] tabular-nums">
                {d.quantity} x {formatRupiah(d.price, currency)}
              </p>
            </div>
            <span className="font-bold text-[#4A3323] tabular-nums shrink-0">
              {formatRupiah(d.subtotal, currency)}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 text-xs tabular-nums">
        <div className="flex justify-between text-[#8C7059]">
          <span>Subtotal</span>
          <span className="font-semibold text-[#6E4C36]">{formatRupiah(subtotal, currency)}</span>
        </div>
        {tax > 0 && (
          <div className="flex justify-between text-[#8C7059]">
            <span>Pajak</span>
            <span className="font-semibold text-[#6E4C36]">{formatRupiah(tax, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-bold text-[#4A3323] pt-2 border-t border-[#EDE2D5]">
          <span>Total</span>
          <span>{formatRupiah(transaction.total_amount, currency)}</span>
        </div>
        <div className="flex justify-between text-[#8C7059]">
          <span>Nominal Bayar</span>
          <span className="font-semibold text-[#6E4C36]">
            {formatRupiah(transaction.pay_amount, currency)}
          </span>
        </div>
        <div className="flex justify-between font-bold text-[#7A5642] bg-[#FFF2CC]/60 px-3 py-2 rounded-xl mt-2">
          <span>Kembalian</span>
          <span>{formatRupiah(transaction.change_amount, currency)}</span>
        </div>
      </div>

      {settings?.receipt_footer && (
        <p className="text-center text-[11px] font-medium text-[#9A7E66] pt-3 border-t border-dashed border-[#DCCAB5]">
          {settings.receipt_footer}
        </p>
      )}
    </div>
  );
}

export default function ReceiptModal({ open, onClose, transaction, settings }) {
  if (!transaction) return null;

  const currency = settings?.currency || 'Rp';
  const details = transaction.details || [];
  const subtotal = details.reduce((sum, d) => sum + Number(d.subtotal || 0), 0);
  const tax = Math.max(0, Number(transaction.total_amount || 0) - subtotal);

  const handlePrint = () => {
    document.body.classList.add('printing-area');
    const cleanup = () => {
      document.body.classList.remove('printing-area');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1000);
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Struk Transaksi"
        subtitle={transaction.invoice_number}
        maxWidth="max-w-md"
      >
        <div className="rounded-2xl border border-[#EDE2D5] bg-[#FFFDF9] p-5">
          <ReceiptContent
            transaction={transaction}
            settings={settings}
            currency={currency}
            details={details}
            subtotal={subtotal}
            tax={tax}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold border border-[#E8DDD0] text-[#735641] hover:bg-[#F5EDE4] transition-colors cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#7A5642] text-[#FFFBF5] hover:bg-[#624637] shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
        </div>
      </Modal>

      {open &&
        createPortal(
          <div id="print-receipt-root" className="hidden print:block">
            <ReceiptContent
              transaction={transaction}
              settings={settings}
              currency={currency}
              details={details}
              subtotal={subtotal}
              tax={tax}
            />
          </div>,
          document.body
        )}
    </>
  );
}
