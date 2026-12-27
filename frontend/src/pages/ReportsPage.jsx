import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, Loader2, Receipt, Search, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { exportReportsCsvAPI, getReportsAPI, getTransactionDetailAPI } from '../services/endpoints';
import StatCard from '../components/ui/StatCard';
import Pagination from '../components/ui/Pagination';
import SortHeader from '../components/ui/SortHeader';
import EmptyState from '../components/ui/EmptyState';
import ReceiptModal from '../components/ui/ReceiptModal';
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
        />
        <StatCard
          title="Jumlah Transaksi"
          value={formatNumber(summary.total_transactions)}
          subtitle="Faktur penjualan tersimpan"
          icon={BarChart3}
        />
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari no. invoice atau kasir..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:border-zinc-900"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:border-zinc-900"
          />
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
            <span className="text-xs font-medium">Memuat laporan...</span>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="Tidak ada data transaksi"
            description="Belum ada transaksi penjualan pada rentang filter ini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                <tr>
                  <SortHeader column="created_at" label="Tanggal" sort={sort} onSort={handleSort} className="px-5 py-3 font-semibold" />
                  <SortHeader column="invoice_number" label="No. Invoice" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold" />
                  <th className="px-4 py-3 font-semibold">Kasir</th>
                  <th className="px-4 py-3 font-semibold text-center">Item</th>
                  <SortHeader column="total_amount" label="Total" sort={sort} onSort={handleSort} className="px-4 py-3 font-semibold text-right" />
                  <th className="px-5 py-3 font-semibold text-right">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map((trx) => {
                  const totalQty = (trx.details || []).reduce((s, d) => s + Number(d.quantity || 0), 0);
                  return (
                    <tr key={trx.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="px-5 py-3.5 text-zinc-500 tabular-nums whitespace-nowrap">
                        {formatDateTime(trx.created_at)}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-zinc-950">
                        {trx.invoice_number}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-700">{trx.user?.name || '-'}</td>
                      <td className="px-4 py-3.5 text-center tabular-nums">
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold">
                          {totalQty}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-zinc-950 tabular-nums">
                        {formatRupiah(trx.total_amount, currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openReceipt(trx.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-semibold text-zinc-900 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 transition-colors cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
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
