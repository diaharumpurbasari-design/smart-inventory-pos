import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Tags, Trash2 } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import {
  createCategoryAPI,
  deleteCategoryAPI,
  getCategoriesAPI,
  updateCategoryAPI,
} from '../services/endpoints';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmModal from '../components/ui/ConfirmModal';
import Field, { inputClass } from '../components/ui/Field';
import { formatDateShort, getErrorMessage } from '../utils/formatters';

const EMPTY_FORM = { name: '', description: '' };

export default function CategoriesPage() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });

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
      const res = await getCategoriesAPI({
        search: keyword || undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat kategori.'));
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
    setForm({ name: row.name || '', description: row.description || '' });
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
        ? await updateCategoryAPI(editing.id, form)
        : await createCategoryAPI(form);
      toast.success(res.data.message);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal menyimpan kategori.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteCategoryAPI(deleteTarget.id);
      toast.success(res.data.message);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menghapus kategori.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 animate-page-in">
      <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau deskripsi kategori..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Kategori
        </button>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
            <span className="text-xs font-medium">Memuat kategori...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Tags}
            title={keyword ? 'Kategori tidak ditemukan' : 'Belum ada kategori'}
            description="Buat kategori untuk mengelompokkan data barang inventori."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold w-14">No</th>
                  <SortHeader
                    column="name"
                    label="Nama Kategori"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold"
                  />
                  <th className="px-4 py-3 font-semibold">Deskripsi</th>
                  <SortHeader
                    column="items_count"
                    label="Jumlah Barang"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold text-center"
                  />
                  <SortHeader
                    column="created_at"
                    label="Dibuat"
                    sort={sort}
                    onSort={handleSort}
                    className="px-4 py-3 font-semibold"
                  />
                  <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="px-5 py-3.5 text-zinc-500 tabular-nums">
                      {(meta?.from ?? 1) + idx}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-zinc-950">{row.name}</td>
                    <td className="px-4 py-3.5 text-zinc-600 max-w-xs truncate">
                      {row.description || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-center tabular-nums">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold">
                        {row.items_count ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-zinc-500 tabular-nums">
                      {formatDateShort(row.created_at)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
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
        title={editing ? 'Edit Kategori' : 'Tambah Kategori'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Nama Kategori" name="name" errors={errors} required>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Alat Tulis"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Deskripsi" name="description" errors={errors}>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Keterangan singkat kategori (opsional)"
              className="w-full p-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </Field>

          <div className="flex items-center justify-end gap-2.5 pt-2">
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
        title="Hapus Kategori"
        message={`Hapus kategori "${deleteTarget?.name}"? Kategori yang masih memiliki barang tidak dapat dihapus.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
