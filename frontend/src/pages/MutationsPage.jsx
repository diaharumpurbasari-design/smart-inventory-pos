import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Loader2, Plus, Search } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { createMutationAPI, getItemsAPI, getMutationsAPI } from '../services/endpoints';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import Field, { inputClass } from '../components/ui/Field';
import { formatDateTime, formatNumber, getErrorMessage } from '../utils/formatters';

export default function MutationsPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const preselectedItemId = searchParams.get('item_id') || '';

  const [rows, setRows] = useState([]);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });

  const [modalOpen, setModalOpen] = useState(Boolean(preselectedItemId));
  const [form, setForm] = useState({
    item_id: preselectedItemId,
    type: 'in',
    quantity: '1',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const loadItems = useCallback(async () => {
    try {
      const res = await getItemsAPI({ all: 1 });
      setItems(res.data.data || []);
    } catch {
      // Abaikan jika gagal memuat dropdown
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMutationsAPI({
        search: keyword || undefined,
        type: typeFilter || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat riwayat mutasi stok.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, typeFilter, startDate, endDate, page, perPage, sort, toast]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSort = (column) => {
    setSort((prev) => ({
      column,
      dir: prev.column === column && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const selectedItem = items.find((i) => String(i.id) === String(form.item_id));
  const qtyNum = Number(form.quantity || 0);
  const projectedStock = selectedItem
    ? form.type === 'in'
      ? selectedItem.stock + qtyNum
      : selectedItem.stock - qtyNum
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const res = await createMutationAPI({
        item_id: Number(form.item_id),
        type: form.type,
        quantity: Number(form.quantity),
        notes: form.notes || null,
      });
      toast.success(res.data.message);
      setModalOpen(false);
      setForm((prev) => ({ ...prev, quantity: '1', notes: '' }));
      await Promise.all([loadData(), loadItems()]);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error(err.response.data.message || 'Periksa kembali isian mutasi.');
      } else {
        toast.error(getErrorMessage(err, 'Gagal mencatat mutasi stok.'));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-page-in">
      <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang atau catatan..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
          >
            <option value="">Semua Jenis</option>
            <option value="in">Barang Masuk</option>
            <option value="out">Barang Keluar</option>
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:border-zinc-900"
            title="Tanggal mulai"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:border-zinc-900"
            title="Tanggal selesai"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setErrors({});
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Catat Mutasi
        </button>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
            <span className="text-xs font-medium">Memuat riwayat mutasi...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="Belum ada riwayat mutasi"
            description="Catat barang masuk atau keluar untuk memantau perubahan stok."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                <tr>
                  <SortHeader column="created_at" label="Waktu" sort={sort} onSort={handleSort} className="px-5 py-3 font-semibold" />
                  <th className="px-4 py-3 font-semibold">Barang</th>
                  <SortHeader column="type" label="Jenis" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-center" />
                  <SortHeader column="quantity" label="Jumlah" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-right" />
                  <th className="px-4 py-3 font-semibold text-right">Stok Akhir</th>
                  <th className="px-4 py-3 font-semibold">Pencatat</th>
                  <th className="px-5 py-3 font-semibold">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="px-5 py-3.5 text-zinc-500 tabular-nums whitespace-nowrap">
                      {formatDateTime(m.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-zinc-950">{m.item?.name || '-'}</p>
                      <p className="text-[11px] font-mono text-zinc-500">{m.item?.sku || '-'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          m.type === 'in'
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 border border-zinc-300 text-zinc-900'
                        }`}
                      >
                        {m.type === 'in' ? (
                          <ArrowDownLeft className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        {m.type === 'in' ? 'Masuk' : 'Keluar'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-zinc-950 tabular-nums">
                      {m.type === 'in' ? `+${formatNumber(m.quantity)}` : `-${formatNumber(m.quantity)}`}
                    </td>
                    <td className="px-4 py-3.5 text-right text-zinc-700 tabular-nums">
                      {m.stock_after !== null ? formatNumber(m.stock_after) : '-'}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-600">{m.user?.name || '-'}</td>
                    <td className="px-5 py-3.5 text-zinc-600 max-w-xs truncate">{m.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          meta={meta}
          onPageChange={setPage}
          perPage={perPage}
          onPerPageChange={(n) => {
            setPerPage(n);
            setPage(1);
          }}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Catat Mutasi Stok"
        subtitle="Perubahan stok tercatat atomik dengan riwayat"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Pilih Barang" name="item_id" errors={errors} required>
            <select
              id="item_id"
              name="item_id"
              value={form.item_id}
              onChange={(e) => {
                setForm((p) => ({ ...p, item_id: e.target.value }));
                setErrors((p) => ({ ...p, item_id: undefined }));
              }}
              className={inputClass(Boolean(errors.item_id))}
            >
              <option value="">Pilih barang...</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} — {item.name} (Stok: {item.stock})
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'in', label: 'Barang Masuk (+)', icon: ArrowDownLeft },
              { value: 'out', label: 'Barang Keluar (-)', icon: ArrowUpRight },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = form.type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, type: opt.value }))}
                  className={`h-10 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Field label="Jumlah Unit" name="quantity" errors={errors} required>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => {
                setForm((p) => ({ ...p, quantity: e.target.value }));
                setErrors((p) => ({ ...p, quantity: undefined }));
              }}
              className={inputClass(Boolean(errors.quantity))}
            />
          </Field>

          {selectedItem && qtyNum > 0 && (
            <div className="px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs flex items-center justify-between tabular-nums">
              <span className="text-zinc-600">Proyeksi stok setelah mutasi:</span>
              <span className="font-bold text-zinc-950">
                {selectedItem.stock} {'->'} {projectedStock} unit
              </span>
            </div>
          )}

          <Field label="Catatan" name="notes" errors={errors}>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Contoh: Pengiriman supplier atau koreksi stok"
              className="w-full p-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </Field>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-zinc-200 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Mutasi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
