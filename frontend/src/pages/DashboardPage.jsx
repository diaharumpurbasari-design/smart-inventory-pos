import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Boxes,
  FileText,
  Loader2,
  Package,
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
      <div className="flex items-center justify-center py-24 text-[#8C7059] gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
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
          accent="sage"
          delay={0}
        />
        <StatCard
          title="Total Unit Stok"
          value={formatNumber(ringkasan.total_stock)}
          subtitle={`Nilai aset ${formatRupiah(ringkasan.inventory_value, currency)}`}
          icon={Boxes}
          accent="sky"
          delay={60}
        />
        <StatCard
          title="Stok Menipis"
          value={formatNumber(ringkasan.low_stock_count)}
          subtitle="Barang di bawah batas minimum"
          icon={AlertTriangle}
          accent="blush"
          delay={120}
        />
        <StatCard
          title="Total Penjualan"
          value={formatRupiah(ringkasan.total_revenue, currency)}
          subtitle={`${formatNumber(ringkasan.total_transactions)} transaksi tercatat`}
          icon={Wallet}
          accent="choco"
          delay={180}
        />
      </div>

      {/* Visualisasi Statistik */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Grafik Aktivitas Stok 7 Hari */}
        <div className="lg:col-span-2 card-soft rounded-2xl p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-semibold text-[#4A3323]">
                Pergerakan Stok 7 Hari Terakhir
              </h2>
              <p className="text-xs text-[#8C7059] mt-0.5">
                Perbandingan mutasi barang masuk dan barang keluar harian
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-[#6D5642]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7A4F32]" />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F4A8BC]" />
                Keluar
              </span>
            </div>
          </div>

          <div className="relative h-48 flex items-end gap-2 sm:gap-4 border-b border-[#EDE2D5] pb-2 px-1">
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-2 flex flex-col justify-between">
              <div className="border-t border-dashed border-[#F2E9DE]" />
              <div className="border-t border-dashed border-[#F2E9DE]" />
              <div className="border-t border-dashed border-[#F2E9DE]" />
              <div />
            </div>
            {chart_7_days.map((day, idx) => {
              const inHeight = (day.in / maxBar) * 100;
              const outHeight = (day.out / maxBar) * 100;
              return (
                <div
                  key={day.date}
                  className="flex-1 h-full flex items-end justify-center gap-1.5 group relative"
                >
                  <div
                    className="w-3.5 sm:w-5 bg-[#7A4F32] rounded-t-lg animate-bar-up transition-opacity group-hover:opacity-85"
                    style={{
                      height: `${Math.max(inHeight, day.in > 0 ? 5 : 0)}%`,
                      animationDelay: `${idx * 45}ms`,
                    }}
                    title={`${formatDateShort(day.date)} — Masuk: ${day.in} unit`}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-[#F4A8BC] rounded-t-lg animate-bar-up transition-opacity group-hover:opacity-85"
                    style={{
                      height: `${Math.max(outHeight, day.out > 0 ? 5 : 0)}%`,
                      animationDelay: `${idx * 45 + 45}ms`,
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
                <span className="text-[10px] sm:text-[11px] font-medium text-[#8C7059] tabular-nums">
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
        <div className="card-soft rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#4A3323]">Barang per Kategori</h2>
              <p className="text-xs text-[#8C7059] mt-0.5">Sebaran item & unit stok</p>
            </div>
            <BarChart3 className="w-4 h-4 text-[#A48B73]" />
          </div>

          <div className="space-y-4 flex-1">
            {items_per_category.length === 0 ? (
              <EmptyState title="Belum ada kategori" description="Tambahkan kategori terlebih dahulu." />
            ) : (
              items_per_category.map((cat, idx) => {
                const pct = Math.round((cat.items_count / maxCategoryItems) * 100);
                const barColors = ['bg-[#7A5642]', 'bg-[#83BA95]', 'bg-[#86B0DA]', 'bg-[#E39BB2]'];
                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#4A3323] truncate">{cat.name}</span>
                      <span className="text-[#8C7059] tabular-nums shrink-0">
                        {cat.items_count} item · {formatNumber(cat.total_stock)} unit
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[#F5EDE4] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColors[idx % barColors.length]} rounded-full transition-all duration-700`}
                        style={{ width: `${Math.max(pct, cat.items_count > 0 ? 8 : 0)}%` }}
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="card-soft rounded-2xl overflow-hidden flex flex-col h-full">
          <div className="px-6 py-4 border-b border-[#EDE2D5] flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[#4A3323]">Peringatan Stok Menipis</h2>
                {ringkasan.low_stock_count > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FDE4EC] text-[#9E4A65] text-[10px] font-bold tabular-nums">
                    {ringkasan.low_stock_count} barang
                  </span>
                )}
              </div>
              <p className="text-xs text-[#8C7059]">Barang dengan stok di bawah atau sama dengan batas minimum</p>
            </div>
            <Link
              to="/items?low_stock=1"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A4F32] hover:text-[#5C3A23]"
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
                <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Barang</th>
                    <th className="px-4 py-3 font-semibold text-center">Stok</th>
                    <th className="px-5 py-3 font-semibold text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E9DE]">
                  {low_stock_items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FFFBF5] transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#4A3323]">{item.name}</p>
                        <p className="text-[11px] text-[#9A7E66]">
                          {item.sku} · {item.category?.name || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFD6E0]/80 text-[#8F3A52] text-[11px] font-semibold">
                          {item.stock} / min {item.min_stock}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {canManageInventory ? (
                          <Link
                            to={`/mutations?item_id=${item.id}`}
                            className="inline-flex items-center px-3 py-1.5 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-[11px] font-semibold text-[#5C3A23] hover:bg-[#7A4F32] hover:text-white hover:border-[#7A4F32] transition-colors"
                          >
                            Restock
                          </Link>
                        ) : (
                          <span className="text-[11px] text-[#A48B73]">Perlu Restock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-soft rounded-2xl overflow-hidden flex flex-col h-full">
          <div className="px-6 py-4 border-b border-[#EDE2D5] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#4A3323]">Transaksi Terbaru</h2>
              <p className="text-xs text-[#8C7059]">5 transaksi kasir paling akhir</p>
            </div>
            {canManageInventory && (
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A4F32] hover:text-[#5C3A23]"
              >
                Laporan <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {recent_transactions.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada transaksi"
              description="Transaksi penjualan dari Kasir POS akan tampil di sini."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFFBF5] border-b border-[#EDE2D5] text-[#8C7059] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Invoice</th>
                    <th className="px-4 py-3 font-semibold">Kasir</th>
                    <th className="px-5 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E9DE]">
                  {recent_transactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-[#FFFBF5] transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#4A3323] tabular-nums">
                          {trx.invoice_number}
                        </p>
                        <p className="text-[11px] text-[#9A7E66] tabular-nums">
                          {formatDateTime(trx.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#6D5642]">{trx.user?.name || '-'}</td>
                      <td className="px-5 py-3 text-right font-semibold text-[#4A3323] tabular-nums">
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
