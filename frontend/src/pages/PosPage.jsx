import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { createTransactionAPI, getCategoriesAPI, getItemsAPI } from '../services/endpoints';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import ReceiptModal from '../components/ui/ReceiptModal';
import { formatNumber, formatRupiah, getErrorMessage } from '../utils/formatters';

export default function PosPage() {
  const { storeSettings } = useAuth();
  const toast = useToast();
  const currency = storeSettings?.currency || 'Rp';
  const taxPct = Number(storeSettings?.tax_percentage || 0);

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  const [cart, setCart] = useState([]);
  const [payAmount, setPayAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receiptTrx, setReceiptTrx] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    getCategoriesAPI({ all: 1 })
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getItemsAPI({
        search: keyword || undefined,
        category_id: categoryId || undefined,
        in_stock: 1,
        page,
        per_page: 8,
        sort: 'name',
        dir: 'asc',
      });
      setItems(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat katalog barang.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryId, page, toast]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        if (existing.quantity + 1 > item.stock) {
          toast.error(`Stok ${item.name} hanya tersisa ${item.stock} unit.`);
          return prev;
        }
        return prev.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          sku: item.sku,
          name: item.name,
          price: item.price,
          stock: item.stock,
          quantity: 1,
        },
      ];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id !== id) return c;
          const next = c.quantity + delta;
          if (next > c.stock) {
            toast.error(`Stok ${c.name} tersisa ${c.stock} unit.`);
            return c;
          }
          return { ...c, quantity: next };
        })
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + c.price * c.quantity, 0),
    [cart]
  );
  const taxAmount = Math.round((subtotal * taxPct) / 100);
  const totalAmount = subtotal + taxAmount;
  const numericPay = Number(payAmount || 0);
  const changeAmount = numericPay - totalAmount;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error('Keranjang belanja masih kosong.');
      return;
    }
    if (numericPay < totalAmount) {
      toast.error('Nominal pembayaran kurang dari total tagihan.');
      return;
    }

    setProcessing(true);
    try {
      const res = await createTransactionAPI({
        items: cart.map((c) => ({ id: c.id, quantity: c.quantity })),
        pay_amount: numericPay,
      });
      toast.success(res.data.message);
      setReceiptTrx(res.data.data);
      setCart([]);
      setPayAmount('');
      await loadCatalog();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memproses transaksi.'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-page-in">
      {/* Katalog Barang */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap gap-2.5 shadow-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang atau SKU..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
          {loading ? (
            <div className="flex items-center justify-center py-24 text-zinc-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
              <span className="text-xs font-medium">Memuat katalog...</span>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="Barang tersedia tidak ditemukan"
              description="Pastikan stok barang lebih dari 0 atau ubah filter pencarian."
            />
          ) : (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {items.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="border border-zinc-200 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-zinc-400 transition-colors bg-white"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-mono text-zinc-500">{item.sku}</p>
                        <h3 className="text-xs font-semibold text-zinc-950 line-clamp-2">
                          {item.name}
                        </h3>
                        <p className="text-sm font-bold text-zinc-950 tabular-nums mt-1">
                          {formatRupiah(item.price, currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        Stok: <strong className="text-zinc-900">{formatNumber(item.stock)}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 text-white text-[11px] font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {inCart ? `Tambah (${inCart.quantity})` : 'Tambah'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      </div>

      {/* Keranjang & Pembayaran */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleCheckout}
          className="bg-white border border-zinc-200 rounded-2xl shadow-xs flex flex-col lg:sticky lg:top-24 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-zinc-950" />
              <h2 className="text-sm font-semibold text-zinc-950">Keranjang Belanja</h2>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-[11px] font-medium text-zinc-500 hover:text-zinc-950 cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="p-5 space-y-3 max-h-[320px] overflow-y-auto border-b border-zinc-200">
            {cart.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                Belum ada barang di keranjang.
              </div>
            ) : (
              cart.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-zinc-200 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-zinc-950 truncate">{c.name}</p>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      {formatRupiah(c.price, currency)} x {c.quantity}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, -1)}
                      className="w-7 h-7 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold tabular-nums">
                      {c.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, 1)}
                      className="w-7 h-7 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(c.id)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-950 cursor-pointer"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-5 space-y-4 bg-zinc-50/60">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal, currency)}</span>
              </div>
              {taxPct > 0 && (
                <div className="flex justify-between text-zinc-600">
                  <span>Pajak ({taxPct}%)</span>
                  <span>{formatRupiah(taxAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-zinc-950 pt-2 border-t border-zinc-200">
                <span>Total Tagihan</span>
                <span>{formatRupiah(totalAmount, currency)}</span>
              </div>
            </div>

            <div>
              <label htmlFor="pay_amount" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Nominal Bayar ({currency})
              </label>
              <input
                id="pay_amount"
                type="number"
                min="0"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="0"
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm font-semibold tabular-nums focus:outline-none focus:border-zinc-900"
              />
              {totalAmount > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[totalAmount, 10000, 20000, 50000, 100000].map((preset, i) => (
                    <button
                      key={`${preset}-${i}`}
                      type="button"
                      onClick={() => setPayAmount(String(preset))}
                      className="px-2.5 py-1 rounded-md border border-zinc-200 bg-white text-[11px] font-medium text-zinc-700 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 transition-colors tabular-nums cursor-pointer"
                    >
                      {i === 0 ? 'Uang Pas' : formatRupiah(preset, currency)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {numericPay > 0 && totalAmount > 0 && (
              <div className="flex justify-between items-center px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs tabular-nums">
                <span className="text-zinc-600">
                  {changeAmount >= 0 ? 'Kembalian' : 'Kurang Bayar'}
                </span>
                <span className="font-bold text-zinc-950">
                  {formatRupiah(Math.abs(changeAmount), currency)}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={processing || cart.length === 0}
              className="w-full h-10 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
            >
              <Check className="w-4 h-4" />
              {processing ? 'Memproses...' : 'Proses Pembayaran'}
            </button>
          </div>
        </form>
      </div>

      <ReceiptModal
        open={Boolean(receiptTrx)}
        onClose={() => setReceiptTrx(null)}
        transaction={receiptTrx}
        settings={storeSettings}
      />
    </div>
  );
}
