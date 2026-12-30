import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2, Truck } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import {
  createSupplierAPI,
  deleteSupplierAPI,
  getSuppliersAPI,
  updateSupplierAPI,
} from '../services/endpoints';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmModal from '../components/ui/ConfirmModal';
import Field, { inputClass } from '../components/ui/Field';
import FilterPanel, {
  FilterField,
  FilterToggleButton,
  filterControlClass,
} from '../components/ui/FilterPanel';
import { getErrorMessage } from '../utils/formatters';

const EMPTY_FORM = { name: '', phone: '', email: '', address: '' };

export default function SuppliersPage() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });
  const [filterOpen, setFilterOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSuppliersAPI({
        search: keyword || undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat data supplier.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, page, perPage, sort, toast]);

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

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || '',
      phone: row.phone || '',
      email: row.email || '',
      address: row.address || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const res = editing
        ? await updateSupplierAPI(editing.id, form)
        : await createSupplierAPI(form);
      toast.success(res.data.message);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal menyimpan supplier.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteSupplierAPI(deleteTarget.id);
      toast.success(res.data.message);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menghapus supplier.'));
    } finally {
      setDeleting(false);
    }
  };

  const activeFilterCount = sort.column !== 'created_at' || sort.dir !== 'desc' ? 1 : 0;

  return (
    <div className="space-y-5 animate-page-in">
      <div className="card-soft rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, telepon, email, atau alamat..."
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
              onClick={openCreate}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#7A5642] text-white text-xs font-semibold hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Supplier
            </button>
          </div>
        </div>

        <FilterPanel
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          activeCount={activeFilterCount}
          onReset={() => {
            setSort({ column: 'created_at', dir: 'desc' });
            setPage(1);
          }}
        >
          <FilterField label="Urutkan Berdasarkan">
            <select
              value={sort.column}
              onChange={(e) => {
                setSort((prev) => ({ ...prev, column: e.target.value }));
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="created_at">Tanggal Ditambahkan</option>
              <option value="name">Nama Supplier</option>
              <option value="email">Email</option>
              <option value="items_count">Jumlah Barang</option>
            </select>
          </FilterField>
          <FilterField label="Arah Urutan">
            <select
              value={sort.dir}
              onChange={(e) => {
                setSort((prev) => ({ ...prev, dir: e.target.value }));
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="desc">Terbaru / Terbanyak</option>
              <option value="asc">Terlama / Tersedikit (A–Z)</option>
            </select>
          </FilterField>
          <FilterField label="Data per Halaman">
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value={10}>10 baris</option>
              <option value={25}>25 baris</option>
              <option value={50}>50 baris</option>
            </select>
          </FilterField>
        </FilterPanel>
      </div>

      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A5642]" />
            <span className="text-xs font-medium">Memuat data supplier...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Truck}
            title={keyword ? 'Supplier tidak ditemukan' : 'Belum ada supplier'}
            description="Tambahkan data pemasok barang untuk memudahkan pengelolaan stok."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold w-14">No</th>
                  <SortHeader
                    column="name"
                    label="Nama Supplier"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold"
                  />
                  <th className="px-4 py-3 font-semibold">Telepon</th>
                  <SortHeader
                    column="email"
                    label="Email"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold"
                  />
                  <th className="px-4 py-3 font-semibold">Alamat</th>
                  <SortHeader
                    column="items_count"
                    label="Barang"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold text-center"
                  />
                  <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-[#FFFBF5] transition-colors">
                    <td className="px-5 py-3.5 text-[#8C7059] tabular-nums">
                      {(meta?.from ?? 1) + idx}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#4A3323]">{row.name}</td>
                    <td className="px-4 py-3.5 text-[#6D5642] tabular-nums whitespace-nowrap">
                      {row.phone || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-[#6D5642]">{row.email || '-'}</td>
                    <td className="px-4 py-3.5 text-[#6D5642] max-w-xs truncate">
                      {row.address || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-center tabular-nums">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#E1EEF9] text-[#355A7D] font-semibold">
                        {row.items_count ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#4A3323] hover:bg-[#FFF2CC]/50 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#9E4A65] hover:bg-[#FDE4EC]/60 hover:border-[#F2BDCE] transition-colors cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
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
        title={editing ? 'Edit Supplier' : 'Tambah Supplier Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Nama Supplier" name="name" errors={errors} required>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: PT Alat Tulis Nusantara"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="No. Telepon" name="phone" errors={errors}>
              <input
                id="phone"
                name="phone"
                type="text"
                value={form.phone}
                onChange={handleChange}
                placeholder="021-5551234"
                className={inputClass(Boolean(errors.phone))}
              />
            </Field>
            <Field label="Email" name="email" errors={errors}>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="sales@supplier.co.id"
                className={inputClass(Boolean(errors.email))}
              />
            </Field>
          </div>

          <Field label="Alamat" name="address" errors={errors}>
            <textarea
              id="address"
              name="address"
              rows={3}
              value={form.address}
              onChange={handleChange}
              placeholder="Alamat lengkap kantor atau gudang supplier (opsional)"
              className="w-full p-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#A48B73] focus:outline-none focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9]"
            />
          </Field>

          <div className="flex items-center justify-end gap-2.5 pt-2">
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
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7A5642] text-white hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] cursor-pointer disabled:opacity-50 transition-all"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Supplier"
        message={`Hapus supplier "${deleteTarget?.name}"? Supplier yang masih digunakan oleh data barang tidak dapat dihapus.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
