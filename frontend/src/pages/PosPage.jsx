import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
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
import FilterPanel, {
  FilterField,
  FilterToggleButton,
  filterControlClass,
} from '../components/ui/FilterPanel';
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
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const activeFilterCount = [categoryId].filter(Boolean).length;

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
        sort: sortBy,
        dir: sortDir,
      });
      setItems(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat katalog barang.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryId, sortBy, sortDir, page, toast]);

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
        <div className="card-soft rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari barang atau SKU..."
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#A48B73] focus:outline-none focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9]"
              />
            </div>
            <FilterToggleButton
              open={filterOpen}
              onToggle={() => setFilterOpen((v) => !v)}
              activeCount={activeFilterCount}
            />
          </div>

          <FilterPanel
            open={filterOpen}
            onClose={() => setFilterOpen(false)}
            activeCount={activeFilterCount}
            onReset={() => {
              setCategoryId('');
              setSortBy('name');
              setSortDir('asc');
              setPage(1);
            }}
          >
            <FilterField label="Kategori Barang">
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className={filterControlClass}
              >
                <option value="">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FilterField>

            <FilterField label="Urutkan">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className={filterControlClass}
              >
                <option value="name">Nama Barang</option>
                <option value="price">Harga</option>
                <option value="stock">Stok</option>
              </select>
            </FilterField>

            <FilterField label="Arah Urutan">
              <select
                value={sortDir}
                onChange={(e) => {
                  setSortDir(e.target.value);
                  setPage(1);
                }}
                className={filterControlClass}
              >
                <option value="asc">Naik (A–Z / Termurah)</option>
                <option value="desc">Turun (Z–A / Termahal)</option>
              </select>
            </FilterField>
          </FilterPanel>
        </div>

        <div className="card-soft rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-24 text-[#8C7059] gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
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
                    className="rounded-2xl p-4 flex flex-col justify-between gap-3 bg-[#FFFBF5] border border-[#EDE2D5] hover:border-[#D5BEA4] hover:shadow-[0_8px_20px_-8px_rgba(141,94,60,0.16)] transition-all"
                  >
                    <div className="flex items-start gap-3">
                      {item.photo_url && (
                        <div className="w-12 h-12 rounded-xl border border-[#EDE2D5] overflow-hidden shrink-0">
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-mono text-[#9A7E66]">{item.sku}</p>
                        <h3 className="text-xs font-semibold text-[#4A3323] line-clamp-2 mt-0.5">
                          {item.name}
                        </h3>
                        <p className="text-sm font-bold text-[#7A4F32] tabular-nums mt-1">
                          {formatRupiah(item.price, currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#F2E9DE]">
                      <span className="text-[11px] text-[#8C7059] tabular-nums">
                        Stok: <strong className="text-[#4A3323]">{formatNumber(item.stock)}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7A4F32] text-white text-[11px] font-semibold hover:bg-[#5C3A23] shadow-sm transition-all cursor-pointer"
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
          className="card-soft rounded-2xl flex flex-col lg:sticky lg:top-24 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-[#EDE2D5] flex items-center justify-between bg-[#FFFBF5]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFE7B3]/80 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4 text-[#7A4F32]" />
              </div>
              <h2 className="text-sm font-semibold text-[#4A3323]">Keranjang Belanja</h2>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-[11px] font-semibold text-[#8C7059] hover:text-[#8F3A52] transition-colors cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="p-5 space-y-3 max-h-[320px] overflow-y-auto border-b border-[#EDE2D5]">
            {cart.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9A7E66]">
                Belum ada barang di keranjang.
              </div>
            ) : (
              cart.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-[#EDE2D5] last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#4A3323] truncate">{c.name}</p>
                    <p className="text-[11px] text-[#8C7059] tabular-nums">
                      {formatRupiah(c.price, currency)} x {c.quantity}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, -1)}
                      className="w-7 h-7 rounded-lg border border-[#E8DDD0] bg-[#FFFBF5] flex items-center justify-center text-[#5C3A23] hover:bg-[#FFE7B3]/50 cursor-pointer transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold text-[#4A3323] tabular-nums">
                      {c.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.id, 1)}
                      className="w-7 h-7 rounded-lg border border-[#E8DDD0] bg-[#FFFBF5] flex items-center justify-center text-[#5C3A23] hover:bg-[#FFE7B3]/50 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(c.id)}
                      className="p-1.5 text-[#A48B73] hover:text-[#8F3A52] cursor-pointer transition-colors"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-5 space-y-4 bg-[#FFFBF5]">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#8C7059]">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal, currency)}</span>
              </div>
              {taxPct > 0 && (
                <div className="flex justify-between text-[#8C7059]">
                  <span>Pajak ({taxPct}%)</span>
                  <span>{formatRupiah(taxAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#4A3323] pt-2 border-t border-[#EDE2D5]">
                <span>Total Tagihan</span>
                <span>{formatRupiah(totalAmount, currency)}</span>
              </div>
            </div>

            <div>
              <label htmlFor="pay_amount" className="block text-xs font-semibold text-[#5C3A23] mb-1.5">
                Nominal Bayar ({currency})
              </label>
              <input
                id="pay_amount"
                type="number"
                min="0"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="0"
                className="w-full h-10 px-3 rounded-xl border border-[#E8DDD0] bg-white text-sm font-semibold text-[#4A3323] tabular-nums focus:outline-none focus:border-[#7A4F32] focus:ring-2 focus:ring-[#FFE7B3]/60"
              />
              {totalAmount > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[totalAmount, 10000, 20000, 50000, 100000].map((preset, i) => (
                    <button
                      key={`${preset}-${i}`}
                      type="button"
                      onClick={() => setPayAmount(String(preset))}
                      className="px-2.5 py-1 rounded-lg border border-[#E8DDD0] bg-white text-[11px] font-semibold text-[#5C3A23] hover:bg-[#FFE7B3]/60 hover:border-[#F5C86A] transition-colors tabular-nums cursor-pointer"
                    >
                      {i === 0 ? 'Uang Pas' : formatRupiah(preset, currency)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {numericPay > 0 && totalAmount > 0 && (
              <div
                className={`flex justify-between items-center px-3.5 py-2.5 rounded-xl text-xs tabular-nums ${
                  changeAmount >= 0
                    ? 'bg-[#FFE7B3]/55 border border-[#F5C86A]/50 text-[#5C3A23]'
                    : 'bg-[#FFD6E0]/60 border border-[#F4A8BC]/60 text-[#8F3A52]'
                }`}
              >
                <span className="font-medium">
                  {changeAmount >= 0 ? 'Kembalian' : 'Kurang Bayar'}
                </span>
                <span className="font-bold">
                  {formatRupiah(Math.abs(changeAmount), currency)}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={processing || cart.length === 0}
              className="w-full h-10 rounded-xl bg-[#7A4F32] text-white text-xs font-semibold hover:bg-[#5C3A23] shadow-[0_4px_14px_-4px_rgba(122,79,50,0.45)] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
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
