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
import FilterPanel, {
  FilterField,
  FilterToggleButton,
  filterControlClass,
} from '../components/ui/FilterPanel';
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
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilterCount = [typeFilter, startDate, endDate].filter(Boolean).length;

  const [modalOpen, setModalOpen] = useState(Boolean(preselectedItemId));
  const [form, setForm] = useState({
    item_id: preselectedItemId,
    type: 'in',
    quantity: '1',
    notes: '',
  });

  useEffect(() => {
    if (preselectedItemId) {
      setForm((prev) => ({ ...prev, item_id: preselectedItemId, type: 'in' }));
      setModalOpen(true);
    }
  }, [preselectedItemId]);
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
      <div className="card-soft rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang atau catatan..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#A48B73] focus:outline-none focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9]"
            />
          </div>

          <div className="flex items-center gap-2">
            <FilterToggleButton
              open={filterOpen}
              onToggle={() => setFilterOpen((v) => !v)}
              activeCount={activeFilterCount}
            />
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#7A5642] text-white text-xs font-semibold hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Mutasi
            </button>
          </div>
        </div>

        <FilterPanel
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          activeCount={activeFilterCount}
          onReset={() => {
            setTypeFilter('');
            setStartDate('');
            setEndDate('');
            setPage(1);
          }}
        >
          <FilterField label="Jenis Mutasi">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Jenis</option>
              <option value="in">Barang Masuk (+)</option>
              <option value="out">Barang Keluar (-)</option>
            </select>
          </FilterField>

          <FilterField label="Tanggal Mulai">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            />
          </FilterField>

          <FilterField label="Tanggal Selesai">
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            />
          </FilterField>

          <FilterField label="Urutkan Berdasarkan">
            <select
              value={sort.column}
              onChange={(e) => {
                setSort((prev) => ({ ...prev, column: e.target.value }));
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="created_at">Waktu Mutasi</option>
              <option value="type">Jenis</option>
              <option value="quantity">Jumlah Unit</option>
            </select>
          </FilterField>
        </FilterPanel>
      </div>

      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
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
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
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
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FFFBF5] transition-colors">
                    <td className="px-5 py-3.5 text-[#8C7059] tabular-nums whitespace-nowrap">
                      {formatDateTime(m.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#4A3323]">{m.item?.name || '-'}</p>
                      <p className="text-[11px] font-mono text-[#9A7E66]">{m.item?.sku || '-'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          m.type === 'in'
                            ? 'bg-[#FFE7B3]/80 text-[#6D472A]'
                            : 'bg-[#FFD6E0]/75 text-[#8F3A52]'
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
                    <td className="px-4 py-3.5 text-right font-semibold text-[#4A3323] tabular-nums">
                      {m.type === 'in' ? `+${formatNumber(m.quantity)}` : `-${formatNumber(m.quantity)}`}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#6D5642] tabular-nums">
                      {m.stock_after !== null ? formatNumber(m.stock_after) : '-'}
                    </td>
                    <td className="px-4 py-3.5 text-[#6D5642]">{m.user?.name || '-'}</td>
                    <td className="px-5 py-3.5 text-[#6D5642] max-w-xs truncate">{m.notes || '-'}</td>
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
                  className={`h-10 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#7A4F32] text-white border-[#7A4F32] shadow-sm'
                      : 'bg-[#FFFBF5] text-[#5C3A23] border-[#E8DDD0] hover:bg-[#FFE7B3]/35'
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
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FFE7B3]/40 border border-[#F5C86A]/60 text-xs flex items-center justify-between tabular-nums">
              <span className="text-[#6D472A]">Proyeksi stok setelah mutasi:</span>
              <span className="font-bold text-[#4A3323]">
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
              className="w-full p-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#A48B73] focus:outline-none focus:border-[#7A4F32] focus:ring-2 focus:ring-[#FFE7B3]/60"
            />
          </Field>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#E8DDD0] bg-[#FFFBF5] text-[#5C3A23] hover:bg-[#F5EDE4] cursor-pointer transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7A4F32] text-white hover:bg-[#5C3A23] shadow-[0_4px_14px_-4px_rgba(122,79,50,0.45)] cursor-pointer disabled:opacity-50 transition-all"
            >
              {saving ? 'Menyimpan...' : 'Simpan Mutasi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
