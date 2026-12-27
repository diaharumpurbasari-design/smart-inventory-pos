import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Boxes,
  Loader2,
  Package,
  Receipt,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getDashboardAPI } from '../services/endpoints';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { formatDateShort, formatDateTime, formatNumber, formatRupiah, getErrorMessage } from '../utils/formatters';

export default function DashboardPage() {
  const { canManageInventory, storeSettings } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDashboardAPI()
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err, 'Gagal memuat dashboard.')))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-24 text-zinc-500 gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
        <span className="text-sm font-medium">Memuat ringkasan sistem...</span>
      </div>
    );
  }

  const currency = storeSettings?.currency || 'Rp';
  const { ringkasan, low_stock_items, items_per_category, chart_7_days, recent_transactions } = data;
  const maxBar = Math.max(1, ...chart_7_days.flatMap((d) => [d.in, d.out]));
  const maxCategoryItems = Math.max(1, ...items_per_category.map((c) => c.items_count));

  return (
    <div className="space-y-6 animate-page-in">
      {/* 4 Ringkasan Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Jenis Barang"
          value={formatNumber(ringkasan.total_items)}
          subtitle={`${formatNumber(ringkasan.total_categories)} kategori terdaftar`}
          icon={Package}
        />
        <StatCard
          title="Total Unit Stok"
          value={formatNumber(ringkasan.total_stock)}
          subtitle={`Nilai aset ${formatRupiah(ringkasan.inventory_value, currency)}`}
          icon={Boxes}
        />
        <StatCard
          title="Stok Menipis"
          value={formatNumber(ringkasan.low_stock_count)}
          subtitle="Barang di bawah batas minimum"
          icon={AlertTriangle}
        />
        <StatCard
          title="Total Penjualan"
          value={formatRupiah(ringkasan.total_revenue, currency)}
          subtitle={`${formatNumber(ringkasan.total_transactions)} transaksi tercatat`}
          icon={Wallet}
        />
      </div>

      {/* Visualisasi Statistik */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Grafik Aktivitas Stok 7 Hari */}
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Pergerakan Stok 7 Hari Terakhir
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Perbandingan mutasi barang masuk dan barang keluar harian
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-zinc-950" />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-zinc-300 border border-zinc-400" />
                Keluar
              </span>
            </div>
          </div>

          <div className="h-48 flex items-end gap-2 sm:gap-4 border-b border-zinc-200 pb-2 px-1">
            {chart_7_days.map((day, idx) => {
              const inHeight = (day.in / maxBar) * 100;
              const outHeight = (day.out / maxBar) * 100;
              return (
                <div
                  key={day.date}
                  className="flex-1 h-full flex items-end justify-center gap-1.5 group relative"
                >
                  <div
                    className="w-3.5 sm:w-5 bg-zinc-950 rounded-t-md animate-bar-up transition-opacity group-hover:opacity-85"
                    style={{
                      height: `${Math.max(inHeight, day.in > 0 ? 4 : 0)}%`,
                      animationDelay: `${idx * 40}ms`,
                    }}
                    title={`${formatDateShort(day.date)} — Masuk: ${day.in} unit`}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-zinc-300 border border-zinc-400/60 rounded-t-md animate-bar-up transition-opacity group-hover:opacity-85"
                    style={{
                      height: `${Math.max(outHeight, day.out > 0 ? 4 : 0)}%`,
                      animationDelay: `${idx * 40 + 40}ms`,
                    }}
                    title={`${formatDateShort(day.date)} — Keluar: ${day.out} unit`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 sm:gap-4 pt-2.5 px-1">
            {chart_7_days.map((day) => (
              <div key={day.date} className="flex-1 text-center">
                <span className="text-[10px] sm:text-[11px] font-medium text-zinc-500 tabular-nums">
                  {new Date(`${day.date}T00:00:00`).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Distribusi Kategori */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">Barang per Kategori</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Sebaran item & unit stok</p>
            </div>
            <BarChart3 className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="space-y-4 flex-1">
            {items_per_category.length === 0 ? (
              <EmptyState title="Belum ada kategori" description="Tambahkan kategori terlebih dahulu." />
            ) : (
              items_per_category.map((cat) => {
                const pct = Math.round((cat.items_count / maxCategoryItems) * 100);
                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-900 truncate">{cat.name}</span>
                      <span className="text-zinc-500 tabular-nums shrink-0">
                        {cat.items_count} item · {formatNumber(cat.total_stock)} unit
                      </span>
                    </div>
                    <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-950 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(pct, cat.items_count > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Tabel Bawah: Peringatan Stok Menipis & Transaksi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">Peringatan Stok Menipis</h2>
              <p className="text-xs text-zinc-500">Barang dengan stok di bawah atau sama dengan batas minimum</p>
            </div>
            <Link
              to="/items?low_stock=1"
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-950"
            >
              Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {low_stock_items.length === 0 ? (
            <EmptyState
              title="Semua stok aman"
              description="Tidak ada barang yang berada di bawah batas stok minimum."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Barang</th>
                    <th className="px-4 py-3 font-semibold text-center">Stok</th>
                    <th className="px-5 py-3 font-semibold text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {low_stock_items.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-zinc-950">{item.name}</p>
                        <p className="text-[11px] text-zinc-500">
                          {item.sku} · {item.category?.name || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-zinc-900 bg-zinc-950 text-white text-[11px] font-semibold">
                          {item.stock} / min {item.min_stock}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {canManageInventory ? (
                          <Link
                            to={`/mutations?item_id=${item.id}`}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-zinc-200 text-[11px] font-semibold text-zinc-900 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 transition-colors"
                          >
                            Restock
                          </Link>
                        ) : (
                          <span className="text-[11px] text-zinc-400">Perlu Restock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950">Transaksi Terbaru</h2>
              <p className="text-xs text-zinc-500">5 transaksi kasir paling akhir</p>
            </div>
            {canManageInventory && (
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-zinc-950"
              >
                Laporan <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {recent_transactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="Belum ada transaksi"
              description="Transaksi penjualan dari Kasir POS akan tampil di sini."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Invoice</th>
                    <th className="px-4 py-3 font-semibold">Kasir</th>
                    <th className="px-5 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {recent_transactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-zinc-950 tabular-nums">
                          {trx.invoice_number}
                        </p>
                        <p className="text-[11px] text-zinc-500 tabular-nums">
                          {formatDateTime(trx.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-zinc-700">{trx.user?.name || '-'}</td>
                      <td className="px-5 py-3 text-right font-semibold text-zinc-950 tabular-nums">
                        {formatRupiah(trx.total_amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
