import { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { createUserAPI, deleteUserAPI, getUsersAPI, updateUserAPI } from '../services/endpoints';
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
import { formatDateShort, getErrorMessage } from '../utils/formatters';

const ROLES = ['Super Admin', 'Admin', 'Kasir'];

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilterCount = [roleFilter].filter(Boolean).length;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Kasir' });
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
      const res = await getUsersAPI({
        search: keyword || undefined,
        role: roleFilter || undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat daftar user.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, roleFilter, page, perPage, sort, toast]);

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
    setForm({ name: '', email: '', password: '', role: 'Kasir' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || '',
      email: row.email || '',
      password: '',
      role: row.role || 'Kasir',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      ...(form.password ? { password: form.password } : {}),
    };

    try {
      const res = editing
        ? await updateUserAPI(editing.id, payload)
        : await createUserAPI(payload);
      toast.success(res.data.message);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal menyimpan user.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteUserAPI(deleteTarget.id);
      toast.success(res.data.message);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal menghapus user.'));
    } finally {
      setDeleting(false);
    }
  };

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
              placeholder="Cari nama atau email..."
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
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#7A5642] text-white text-xs font-semibold hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah User
            </button>
          </div>
        </div>

        <FilterPanel
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          activeCount={activeFilterCount}
          onReset={() => {
            setRoleFilter('');
            setPage(1);
          }}
        >
          <FilterField label="Role Pengguna">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Role</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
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
              <option value="created_at">Tanggal Terdaftar</option>
              <option value="name">Nama</option>
              <option value="email">Email</option>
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
              <option value="desc">Terbaru / Z–A</option>
              <option value="asc">Terlama / A–Z</option>
            </select>
          </FilterField>
        </FilterPanel>
      </div>

      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
            <span className="text-xs font-medium">Memuat data user...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={Users} title="User tidak ditemukan" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                <tr>
                  <SortHeader column="name" label="Nama" sort={sort} onSort={handleSort} className="px-5 py-3 font-semibold" />
                  <SortHeader column="email" label="Email" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <th className="px-4 py-3 font-semibold text-center">Role</th>
                  <SortHeader column="created_at" label="Terdaftar" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-[#FFFBF5] transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-[#4A3323]">{u.name}</td>
                      <td className="px-4 py-3.5 text-[#6D5642]">{u.email}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.role === 'Super Admin'
                              ? 'bg-[#FDE4EC] text-[#9E4A65]'
                              : u.role === 'Admin'
                              ? 'bg-[#E1EEF9] text-[#355A7D]'
                              : 'bg-[#DFF0E5] text-[#3C694B]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[#8C7059] tabular-nums">
                        {formatDateShort(u.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isSelf ? (
                          <span className="text-[11px] text-[#A48B73] font-medium">Akun Anda</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#4A3323] hover:bg-[#FFE7B3]/40 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(u)}
                              className="p-1.5 rounded-xl border border-[#E8DDD0] text-[#7A5E46] hover:text-[#8F3A52] hover:bg-[#FFD6E0]/50 hover:border-[#F4A8BC] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
        title={editing ? 'Edit User' : 'Tambah User Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Nama Lengkap" name="name" errors={errors} required>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Email" name="email" errors={errors} required>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={inputClass(Boolean(errors.email))}
            />
          </Field>

          <Field label="Role Akses" name="role" errors={errors} required>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass(Boolean(errors.role))}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Password"
            name="password"
            errors={errors}
            help={editing ? 'Kosongkan jika tidak ingin mengubah password' : 'Minimal 8 karakter'}
            required={!editing}
          >
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className={inputClass(Boolean(errors.password))}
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
              {saving ? 'Menyimpan...' : 'Simpan User'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus User"
        message={`Hapus akun "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
