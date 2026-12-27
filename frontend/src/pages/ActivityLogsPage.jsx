import { useCallback, useEffect, useState } from 'react';
import { FileText, Loader2, Pencil, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { getActivityLogsAPI } from '../services/endpoints';
import StatCard from '../components/ui/StatCard';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import FilterPanel, {
  FilterField,
  FilterToggleButton,
  filterControlClass,
} from '../components/ui/FilterPanel';
import { formatDateTime, formatNumber, getErrorMessage } from '../utils/formatters';

export default function ActivityLogsPage() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, create: 0, update: 0, delete: 0 });
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [actionType, setActionType] = useState('');
  const [userId, setUserId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilterCount = [actionType, userId, startDate, endDate].filter(Boolean).length;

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
      const res = await getActivityLogsAPI({
        search: keyword || undefined,
        action_type: actionType || undefined,
        user_id: userId || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page,
        per_page: perPage,
      });
      setRows(res.data.data || []);
      setMeta(res.data.meta || null);
      if (res.data.summary) setSummary(res.data.summary);
      if (res.data.users) setUsers(res.data.users);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat log aktivitas.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, actionType, userId, startDate, endDate, page, perPage, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-5 animate-page-in">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Aktivitas" value={formatNumber(summary.total)} icon={FileText} accent="choco" delay={0} />
        <StatCard title="Buat Data" value={formatNumber(summary.create)} icon={PlusCircle} accent="sage" delay={60} />
        <StatCard title="Ubah Data" value={formatNumber(summary.update)} icon={Pencil} accent="sky" delay={120} />
        <StatCard title="Hapus Data" value={formatNumber(summary.delete)} icon={Trash2} accent="blush" delay={180} />
      </div>

      <div className="card-soft rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari referensi, aksi, atau deskripsi..."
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
            setActionType('');
            setUserId('');
            setStartDate('');
            setEndDate('');
            setPage(1);
          }}
        >
          <FilterField label="Tipe Aksi">
            <select
              value={actionType}
              onChange={(e) => {
                setActionType(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Tipe Aksi</option>
              {['Buat', 'Ubah', 'Hapus', 'Login', 'Logout', 'Ekspor', 'Impor'].map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Pengguna">
            <select
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setPage(1);
              }}
              className={filterControlClass}
            >
              <option value="">Semua Pengguna</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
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
        </FilterPanel>
      </div>

      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
            <span className="text-xs font-medium">Memuat log aktivitas...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={FileText} title="Belum ada log aktivitas" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Pengguna</th>
                  <th className="px-4 py-3 font-semibold">Tipe</th>
                  <th className="px-4 py-3 font-semibold">Referensi</th>
                  <th className="px-5 py-3 font-semibold">Deskripsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FFFBF5] transition-colors">
                    <td className="px-5 py-3.5 text-[#8C7059] tabular-nums whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#4A3323]">
                      {log.user?.name || 'Sistem'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          log.action_type === 'Hapus'
                            ? 'bg-[#FFD6E0]/75 text-[#8F3A52]'
                            : log.action_type === 'Buat'
                            ? 'bg-[#FFE7B3]/80 text-[#6D472A]'
                            : 'bg-[#F5EDE4] text-[#6D4E38]'
                        }`}
                      >
                        {log.action_type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-[#8C7059]">
                      {log.reference_no || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-[#6D5642]">{log.description}</td>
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
    </div>
  );
}
