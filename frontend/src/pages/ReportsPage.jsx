import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, Eye, FileText, Loader2, Search, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { exportReportsCsvAPI, getReportsAPI, getTransactionDetailAPI } from '../services/endpoints';
import StatCard from '../components/ui/StatCard';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import ReceiptModal from '../components/ui/ReceiptModal';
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

export default function ReportsPage() {
  const { storeSettings } = useAuth();
  const toast = useToast();
  const currency = storeSettings?.currency || 'Rp';

  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ total_revenue: 0, total_transactions: 0 });
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [keyword, setKeyword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState({ column: 'created_at', dir: 'desc' });
  const [filterOpen, setFilterOpen] = useState(false);

  const activeFilterCount = [startDate, endDate].filter(Boolean).length;

  const [receiptTrx, setReceiptTrx] = useState(null);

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
      const res = await getReportsAPI({
        search: keyword || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page,
        per_page: perPage,
        sort: sort.column,
        dir: sort.dir,
      });
      setRows(res.data.data || []);
      setMeta(res.data.meta || null);
      if (res.data.summary) setSummary(res.data.summary);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal memuat laporan penjualan.'));
    } finally {
      setLoading(false);
    }
  }, [keyword, startDate, endDate, page, perPage, sort, toast]);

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

  const openReceipt = async (id) => {
    try {
      const res = await getTransactionDetailAPI(id);
      setReceiptTrx(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal membuka struk transaksi.'));
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportReportsCsvAPI({
        search: keyword || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });
      downloadBlobResponse(res, 'Laporan_Penjualan.csv');
      toast.success('Laporan penjualan berhasil diekspor.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengekspor laporan.'));
    }
  };

  return (
    <div className="space-y-5 animate-page-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title="Total Pendapatan"
          value={formatRupiah(summary.total_revenue, currency)}
          subtitle="Sesuai filter periode aktif"
          icon={Wallet}
          accent="sage"
          delay={0}
        />
        <StatCard
          title="Jumlah Transaksi"
          value={formatNumber(summary.total_transactions)}
          subtitle="Faktur penjualan tersimpan"
          icon={BarChart3}
          accent="sky"
          delay={60}
        />
      </div>

      <div className="card-soft rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#A48B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari no. invoice atau kasir..."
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
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#7A5642] text-white text-xs font-semibold hover:bg-[#624637] shadow-[0_4px_14px_-4px_rgba(122,86,66,0.45)] transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <FilterPanel
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          activeCount={activeFilterCount}
          onReset={() => {
            setStartDate('');
            setEndDate('');
            setPage(1);
          }}
        >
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
              <option value="created_at">Tanggal Transaksi</option>
              <option value="invoice_number">No. Invoice</option>
              <option value="total_amount">Total Tagihan</option>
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
              <option value="desc">Terbaru / Terbesar</option>
              <option value="asc">Terlama / Terkecil</option>
            </select>
          </FilterField>
        </FilterPanel>
      </div>

      <div className="card-soft rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#8C7059] gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
            <span className="text-xs font-medium">Memuat laporan...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Tidak ada data transaksi"
            description="Belum ada transaksi penjualan pada rentang filter ini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                <tr>
                  <SortHeader column="created_at" label="Tanggal" sort={sort} onSort={handleSort} className="px-5 py-3 font-semibold" />
                  <SortHeader column="invoice_number" label="No. Invoice" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <th className="px-4 py-3 font-semibold">Kasir</th>
                  <th className="px-4 py-3 font-semibold text-center">Item</th>
                  <SortHeader column="total_amount" label="Total" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-right" />
                  <th className="px-5 py-3 font-semibold text-right">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E9DE]">
                {rows.map((trx) => {
                  const totalQty = (trx.details || []).reduce((s, d) => s + Number(d.quantity || 0), 0);
                  return (
                    <tr key={trx.id} className="hover:bg-[#FFFBF5] transition-colors">
                      <td className="px-5 py-3.5 text-[#8C7059] tabular-nums whitespace-nowrap">
                        {formatDateTime(trx.created_at)}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#4A3323]">
                        {trx.invoice_number}
                      </td>
                      <td className="px-4 py-3.5 text-[#6D5642]">{trx.user?.name || '-'}</td>
                      <td className="px-4 py-3.5 text-center tabular-nums">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#FFE7B3]/70 text-[#6D472A] font-semibold">
                          {totalQty}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#4A3323] tabular-nums">
                        {formatRupiah(trx.total_amount, currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openReceipt(trx.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-[11px] font-semibold text-[#5C3A23] hover:bg-[#7A4F32] hover:text-white hover:border-[#7A4F32] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </button>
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

      <ReceiptModal
        open={Boolean(receiptTrx)}
        onClose={() => setReceiptTrx(null)}
        transaction={receiptTrx}
        settings={storeSettings}
      />
    </div>
  );
}
