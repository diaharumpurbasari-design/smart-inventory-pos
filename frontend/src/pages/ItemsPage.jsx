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
  getSuppliersAPI,
  importItemsCsvAPI,
  updateItemAPI,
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
import {
  downloadBlobResponse,
  formatDateTime,
  formatNumber,
  formatRupiah,
  getErrorMessage,
} from '../utils/formatters';

const EMPTY_FORM = {
  category_id: '',
  supplier_id: '',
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
  const [suppliers, setSuppliers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(searchParams.get('low_stock') === '1');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });
  const [filterOpen, setFilterOpen] = useState(searchParams.get('low_stock') === '1');

  useEffect(() => {
    const isLow = searchParams.get('low_stock') === '1';
    setLowStockOnly(isLow);
    if (isLow) setFilterOpen(true);
    setPage(1);
  }, [searchParams]);

  const activeFilterCount = [categoryFilter, supplierFilter, lowStockOnly ? '1' : ''].filter(Boolean).length;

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
    getSuppliersAPI({ all: 1 })
      .then((res) => setSuppliers(res.data.data || []))
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getItemsAPI({
        search: keyword || undefined,
        category_id: categoryFilter || undefined,
        supplier_id: supplierFilter || undefined,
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
  }, [keyword, categoryFilter, supplierFilter, lowStockOnly, page, perPage, sort, toast]);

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
      supplier_id: item.supplier_id ? String(item.supplier_id) : '',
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
      supplier_id: form.supplier_id || '',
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
      <div className="card-soft rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama barang atau SKU..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#A48B73] focus:outline-none focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FilterToggleButton
              open={filterOpen}
              onToggle={() => setFilterOpen((v) => !v)}
              activeCount={activeFilterCount}
            />
            {canManageInventory && (
              <>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#BFE0CA] bg-[#DFF0E5]/70 text-xs font-semibold text-[#3C694B] hover:bg-[#DFF0E5] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#B4CEE8] bg-[#E1EEF9]/70 text-xs font-semibold text-[#355A7D] hover:bg-[#E1EEF9] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import
                </button>
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#7A5642] text-white text-xs font-semibold hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Barang
                </button>
              </>
            )}
          </div>
        </div>

        <FilterPanel
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          activeCount={activeFilterCount}
          onReset={() => {
            setCategoryFilter('');
            setSupplierFilter('');
            setLowStockOnly(false);
            setPage(1);
          }}
        >
          <FilterField label="Kategori Barang">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Supplier">
            <select
              value={supplierFilter}
              onChange={(e) => {
                setSupplierFilter(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Supplier</option>
              {suppliers.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Status Stok">
            <select
              value={lowStockOnly ? 'low' : 'all'}
              onChange={(e) => {
                setLowStockOnly(e.target.value === 'low');
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="all">Semua Status Stok</option>
              <option value="low">Hanya Stok Menipis</option>
            </select>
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
              <option value="created_at">Terbaru Ditambahkan</option>
              <option value="name">Nama Barang</option>
              <option value="sku">Kode SKU</option>
              <option value="price">Harga</option>
              <option value="stock">Jumlah Stok</option>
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
              <option value="desc">Turun (Z–A / Terbesar)</option>
              <option value="asc">Naik (A–Z / Terkecil)</option>
            </select>
          </FilterField>
        </FilterPanel>
      </div>

      {/* Tabel Barang */}
      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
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
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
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
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FFFBF5] transition-colors">
                    <td className="px-5 py-3">
                      {item.photo_url ? (
                        <button
                          type="button"
                          onClick={() => setPreviewZoom(item)}
                          className="w-10 h-10 rounded-xl border border-[#EDE2D5] overflow-hidden block cursor-pointer hover:opacity-85 transition-opacity"
                        >
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ) : (
                        <span className="text-[#C4AE94] text-xs font-medium pl-2.5">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-[#8C7059]">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#4A3323]">{item.name}</td>
                    <td className="px-4 py-3 text-[#6D5642]">{item.category?.name || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#4A3323] tabular-nums">
                      {formatRupiah(item.price, currency)}
                    </td>
                    <td className="px-4 py-3 text-center tabular-nums">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.is_low_stock
                            ? 'bg-[#FFD6E0]/80 text-[#8F3A52]'
                            : 'bg-[#FFE7B3]/65 text-[#6D472A]'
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
                          className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#4A3323] hover:bg-[#FFE7B3]/40 transition-colors cursor-pointer"
                          title="Detail & Riwayat"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {canManageInventory && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#4A3323] hover:bg-[#FFE7B3]/40 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#8F3A52] hover:bg-[#FFD6E0]/50 hover:border-[#F4A8BC] transition-colors cursor-pointer"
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

          <Field label="Supplier (Opsional)" name="supplier_id" errors={errors}>
            <select
              id="supplier_id"
              name="supplier_id"
              value={form.supplier_id}
              onChange={handleChange}
              className={inputClass(Boolean(errors.supplier_id))}
            >
              <option value="">Tanpa Supplier</option>
              {suppliers.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name}
                </option>
              ))}
            </select>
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
              <div className="w-16 h-16 rounded-2xl border border-[#EDE2D5] bg-[#FFFBF5] flex items-center justify-center overflow-hidden shrink-0">
                {displayedPhoto ? (
                  <img src={displayedPhoto} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-5 h-5 text-[#C4AE94]" />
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
                  className="block w-full text-xs text-[#6D5642] file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border file:border-[#E8DDD0] file:text-xs file:font-semibold file:bg-[#FFFBF5] file:text-[#5C3A23] hover:file:bg-[#FFE7B3]/40 cursor-pointer"
                />
                {editing && editing.photo_url && !form.photo && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#6D5642] cursor-pointer">
                    <input
                      type="checkbox"
                      name="remove_photo"
                      checked={form.remove_photo}
                      onChange={handleChange}
                      className="rounded border-[#E8DDD0]"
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
              {detailItem.photo_url && (
                <div className="w-20 h-20 rounded-2xl border border-[#EDE2D5] bg-[#FFFBF5] flex items-center justify-center overflow-hidden shrink-0">
                  <img
                    src={detailItem.photo_url}
                    alt={detailItem.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs flex-1">
                <div>
                  <span className="text-[#9A7E66] block">Kategori</span>
                  <span className="font-semibold text-[#4A3323]">
                    {detailItem.category?.name || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-[#9A7E66] block">Supplier</span>
                  <span className="font-semibold text-[#4A3323]">
                    {detailItem.supplier?.name || '-'}
                  </span>
                </div>
                <div>
                  <span className="text-[#9A7E66] block">Harga</span>
                  <span className="font-semibold text-[#4A3323] tabular-nums">
                    {formatRupiah(detailItem.price, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[#9A7E66] block">Stok Tersedia</span>
                  <span className="font-semibold text-[#4A3323] tabular-nums">
                    {detailItem.stock} unit (min {detailItem.min_stock})
                  </span>
                </div>
                <div>
                  <span className="text-[#9A7E66] block">Deskripsi</span>
                  <span className="text-[#6D5642]">{detailItem.description || '-'}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8C7059] mb-2.5">
                Riwayat Mutasi Terakhir
              </h4>
              {detailItem.mutations?.length ? (
                <div className="border border-[#EDE2D5] rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059]">
                      <tr>
                        <th className="px-3.5 py-2 font-semibold">Tanggal</th>
                        <th className="px-3.5 py-2 font-semibold">Jenis</th>
                        <th className="px-3.5 py-2 font-semibold text-right">Jumlah</th>
                        <th className="px-3.5 py-2 font-semibold">Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2E9DE]">
                      {detailItem.mutations.map((m) => (
                        <tr key={m.id}>
                          <td className="px-3.5 py-2 text-[#8C7059] tabular-nums">
                            {formatDateTime(m.created_at)}
                          </td>
                          <td className="px-3.5 py-2 font-semibold text-[#4A3323]">
                            {m.type === 'in' ? 'Masuk' : 'Keluar'}
                          </td>
                          <td className="px-3.5 py-2 text-right font-semibold text-[#4A3323] tabular-nums">
                            {m.type === 'in' ? `+${m.quantity}` : `-${m.quantity}`}
                          </td>
                          <td className="px-3.5 py-2 text-[#6D5642]">{m.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[#8C7059]">Belum ada riwayat mutasi untuk barang ini.</p>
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
            className="w-full rounded-2xl border border-[#EDE2D5] object-contain max-h-[60vh]"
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
            className="block w-full text-xs text-[#6D5642] file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border file:border-[#E8DDD0] file:text-xs file:font-semibold file:bg-[#FFFBF5] file:text-[#5C3A23] hover:file:bg-[#FFE7B3]/40 cursor-pointer"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#E8DDD0] bg-[#FFFBF5] text-[#5C3A23] hover:bg-[#F5EDE4] cursor-pointer transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!csvFile || importing}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7A4F32] text-white hover:bg-[#5C3A23] shadow-[0_4px_14px_-4px_rgba(122,79,50,0.45)] cursor-pointer disabled:opacity-50 transition-all"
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
