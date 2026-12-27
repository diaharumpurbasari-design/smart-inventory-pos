import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  Eye,
  Image as ImageIcon,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  createItemAPI,
  deleteItemAPI,
  exportItemsCsvAPI,
  getCategoriesAPI,
  getItemDetailAPI,
  getItemsAPI,
  importItemsCsvAPI,
  updateItemAPI,
} from '../services/endpoints';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ConfirmModal from '../components/ui/ConfirmModal';
import Field, { inputClass } from '../components/ui/Field';
import {
  downloadBlobResponse,
  formatDateTime,
  formatNumber,
  formatRupiah,
  getErrorMessage,
} from '../utils/formatters';

const EMPTY_FORM = {
  category_id: '',
  sku: '',
  name: '',
  description: '',
  price: '',
  stock: '',
  min_stock: '5',
  photo: null,
  photo_url: null,
  remove_photo: false,
};

export default function ItemsPage() {
  const { canManageInventory, storeSettings } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const currency = storeSettings?.currency || 'Rp';

  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(searchParams.get('low_stock') === '1');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fileKey, setFileKey] = useState(0);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [previewZoom, setPreviewZoom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const localPreview = useMemo(
    () => (form.photo ? URL.createObjectURL(form.photo) : null),
    [form.photo]
  );

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  useEffect(() => {
    const t = setTimeout(() => {
      setKeyword(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    getCategoriesAPI({ all: 1 })
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getItemsAPI({
        search: keyword || undefined,
        category_id: categoryFilter || undefined,
        low_stock: lowStockOnly ? 1 : undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat daftar barang.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryFilter, lowStockOnly, page, perPage, sort, toast]);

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
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setFileKey((k) => k + 1);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      category_id: item.category_id ? String(item.category_id) : '',
      sku: item.sku || '',
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      stock: String(item.stock ?? ''),
      min_stock: String(item.min_stock ?? 5),
      photo: null,
      photo_url: item.photo_url || null,
      remove_photo: false,
    });
    setFileKey((k) => k + 1);
    setErrors({});
    setModalOpen(true);
  };

  const openDetail = async (item) => {
    try {
      const res = await getItemDetailAPI(item.id);
      setDetailItem(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat detail barang.'));
    }
  };

  const handleChange = (e) => {
    const { name, type, value, checked, files } = e.target;
    let nextVal = value;
    if (type === 'file') nextVal = files?.[0] ?? null;
    if (type === 'checkbox') nextVal = checked;

    setForm((prev) => ({ ...prev, [name]: nextVal }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      category_id: form.category_id,
      sku: form.sku,
      name: form.name,
      description: form.description,
      price: form.price,
      min_stock: form.min_stock,
      photo: form.photo,
      ...(editing ? { remove_photo: form.remove_photo ? 1 : 0 } : { stock: form.stock }),
    };

    try {
      const res = editing
        ? await updateItemAPI(editing.id, payload)
        : await createItemAPI(payload);
      toast.success(res.data.message);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        toast.error('Periksa kembali data yang dimasukkan.');
      } else {
        toast.error(getErrorMessage(err, 'Gagal menyimpan barang.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteItemAPI(deleteTarget.id);
      toast.success(res.data.message);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menghapus barang.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportItemsCsvAPI();
      downloadBlobResponse(res, 'data_barang.csv');
      toast.success('Data barang berhasil diekspor.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengekspor CSV.'));
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    setImporting(true);
    try {
      const res = await importItemsCsvAPI(csvFile);
      toast.success(res.data.message);
      setImportOpen(false);
      setCsvFile(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengimpor CSV.'));
    } finally {
      setImporting(false);
    }
  };

  const displayedPhoto = localPreview || (!form.remove_photo ? form.photo_url : null);

  return (
    <div className="space-y-5 animate-page-in">
      {/* Bar Kontrol & Filter */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama barang atau SKU..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setLowStockOnly((v) => !v);
              setPage(1);
            }}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              lowStockOnly
                ? 'bg-zinc-950 text-white border-zinc-950'
                : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            Stok Menipis
          </button>
        </div>

        {canManageInventory && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Barang
            </button>
          </div>
        )}
      </div>

      {/* Tabel Barang */}
      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
            <span className="text-xs font-medium">Memuat data barang...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Data barang tidak ditemukan"
            description="Ubah kata kunci pencarian atau tambahkan barang baru."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold w-14">Foto</th>
                  <SortHeader column="sku" label="SKU" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <SortHeader column="name" label="Nama Barang" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <SortHeader column="category" label="Kategori" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <SortHeader column="price" label="Harga" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-right" />
                  <SortHeader column="stock" label="Stok" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-center" />
                  <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="px-5 py-3">
                      {item.photo_url ? (
                        <button
                          type="button"
                          onClick={() => setPreviewZoom(item)}
                          className="w-10 h-10 rounded-lg border border-zinc-200 overflow-hidden block cursor-pointer hover:opacity-85 transition-opacity"
                        >
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center text-zinc-400">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-zinc-700">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 font-semibold text-zinc-950">{item.name}</td>
                    <td className="px-4 py-3 text-zinc-600">{item.category?.name || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-zinc-950 tabular-nums">
                      {formatRupiah(item.price, currency)}
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.is_low_stock
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 border border-zinc-200 text-zinc-800'
                        }`}
                      >
                        {formatNumber(item.stock)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(item)}
                          className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
                          title="Detail & Riwayat"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {canManageInventory && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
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

      {/* Modal Tambah/Edit Barang */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Barang' : 'Tambah Barang Baru'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Kategori" name="category_id" errors={errors} required>
              <select
                id="category_id"
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className={inputClass(Boolean(errors.category_id))}
              >
                <option value="">Pilih Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Kode SKU"
              name="sku"
              errors={errors}
              help={!editing ? 'Kosongkan untuk generate SKU otomatis' : undefined}
              required={Boolean(editing)}
            >
              <input
                id="sku"
                name="sku"
                type="text"
                value={form.sku}
                onChange={handleChange}
                placeholder="Contoh: ATK-021"
                className={inputClass(Boolean(errors.sku))}
              />
            </Field>
          </div>

          <Field label="Nama Barang" name="name" errors={errors} required>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Nama lengkap barang"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label={`Harga (${currency})`} name="price" errors={errors} required>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                value={form.price}
                onChange={handleChange}
                className={inputClass(Boolean(errors.price))}
              />
            </Field>

            <Field
              label={editing ? 'Stok Saat Ini' : 'Stok Awal'}
              name="stock"
              errors={errors}
              help={editing ? 'Ubah lewat menu Mutasi Stok' : undefined}
              required={!editing}
            >
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={handleChange}
                disabled={Boolean(editing)}
                className={inputClass(Boolean(errors.stock))}
              />
            </Field>

            <Field label="Stok Minimum" name="min_stock" errors={errors}>
              <input
                id="min_stock"
                name="min_stock"
                type="number"
                min="0"
                value={form.min_stock}
                onChange={handleChange}
                className={inputClass(Boolean(errors.min_stock))}
              />
            </Field>
          </div>

          <Field label="Foto Barang (Maks. 2MB)" name="photo" errors={errors}>
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl border border-zinc-200 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
                {displayedPhoto ? (
                  <img src={displayedPhoto} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-5 h-5 text-zinc-400" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  key={fileKey}
                  id="photo"
                  name="photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleChange}
                  className="block w-full text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-zinc-200 file:text-xs file:font-semibold file:bg-zinc-50 file:text-zinc-900 hover:file:bg-zinc-100 cursor-pointer"
                />
                {editing && editing.photo_url && !form.photo && (
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    <input
                      type="checkbox"
                      name="remove_photo"
                      checked={form.remove_photo}
                      onChange={handleChange}
                      className="rounded border-zinc-300"
                    />
                    Hapus foto yang tersimpan
                  </label>
                )}
              </div>
            </div>
          </Field>

          <Field label="Deskripsi" name="description" errors={errors}>
            <textarea
              id="description"
              name="description"
              rows={2}
              value={form.description}
              onChange={handleChange}
              placeholder="Catatan spesifikasi barang (opsional)"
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
              {saving ? 'Menyimpan...' : 'Simpan Barang'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Barang */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.name || 'Detail Barang'}
        subtitle={detailItem?.sku}
        maxWidth="max-w-xl"
      >
        {detailItem && (
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-xl border border-zinc-200 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
                {detailItem.photo_url ? (
                  <img
                    src={detailItem.photo_url}
                    alt={detailItem.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-zinc-400" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs flex-1">
                <div>
                  <span className="text-zinc-500 block">Kategori</span>
                  <span className="font-semibold text-zinc-950">
                    {detailItem.category?.name || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Harga</span>
                  <span className="font-semibold text-zinc-950 tabular-nums">
                    {formatRupiah(detailItem.price, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Stok Tersedia</span>
                  <span className="font-semibold text-zinc-950 tabular-nums">
                    {detailItem.stock} unit (min {detailItem.min_stock})
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block">Deskripsi</span>
                  <span className="text-zinc-700">{detailItem.description || '-'}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
                Riwayat Mutasi Terakhir
              </h4>
              {detailItem.mutations?.length ? (
                <div className="border border-zinc-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500">
                      <tr>
                        <th className="px-3.5 py-2 font-semibold">Tanggal</th>
                        <th className="px-3.5 py-2 font-semibold">Jenis</th>
                        <th className="px-3.5 py-2 font-semibold text-right">Jumlah</th>
                        <th className="px-3.5 py-2 font-semibold">Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {detailItem.mutations.map((m) => (
                        <tr key={m.id}>
                          <td className="px-3.5 py-2 text-zinc-500 tabular-nums">
                            {formatDateTime(m.created_at)}
                          </td>
                          <td className="px-3.5 py-2 font-semibold">
                            {m.type === 'in' ? 'Masuk' : 'Keluar'}
                          </td>
                          <td className="px-3.5 py-2 text-right font-semibold tabular-nums">
                            {m.type === 'in' ? `+${m.quantity}` : `-${m.quantity}`}
                          </td>
                          <td className="px-3.5 py-2 text-zinc-600">{m.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Belum ada riwayat mutasi untuk barang ini.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Preview Foto Besar */}
      <Modal
        open={Boolean(previewZoom)}
        onClose={() => setPreviewZoom(null)}
        title={previewZoom?.name || 'Foto Barang'}
        subtitle={previewZoom?.sku}
        maxWidth="max-w-md"
      >
        {previewZoom?.photo_url && (
          <img
            src={previewZoom.photo_url}
            alt={previewZoom.name}
            className="w-full rounded-xl border border-zinc-200 object-contain max-h-[60vh]"
          />
        )}
      </Modal>

      {/* Modal Import CSV */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Data Barang (CSV)"
        subtitle="Kolom yang didukung: SKU, Nama Barang, Kategori, Harga, Stok"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleImport} className="space-y-4">
          <input
            type="file"
            accept=".csv,text/csv"
            required
            onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-zinc-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-zinc-200 file:text-xs file:font-semibold file:bg-zinc-50 file:text-zinc-900 cursor-pointer"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-zinc-200 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!csvFile || importing}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
            >
              {importing ? 'Mengimpor...' : 'Unggah & Import'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Barang"
        message={`Hapus barang "${deleteTarget?.name}"? Barang yang sudah pernah dipakai dalam transaksi atau mutasi tidak dapat dihapus.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
