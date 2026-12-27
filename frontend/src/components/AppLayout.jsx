import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  Box,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Tags,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatRealtimeClock } from '../utils/formatters';

const PAGE_TITLES = {
  '/': { title: 'Dashboard', section: 'Utama' },
  '/items': { title: 'Daftar Barang', section: 'Inventori' },
  '/categories': { title: 'Kategori Barang', section: 'Inventori' },
  '/mutations': { title: 'Mutasi Stok', section: 'Inventori' },
  '/pos': { title: 'Kasir & Transaksi', section: 'Transaksi' },
  '/reports': { title: 'Laporan Penjualan', section: 'Transaksi' },
  '/users': { title: 'Manajemen User', section: 'Sistem' },
  '/activity-logs': { title: 'Log Aktivitas', section: 'Sistem' },
  '/settings': { title: 'Pengaturan Sistem', section: 'Sistem' },
  '/profile': { title: 'Profil Saya', section: 'Akun' },
};

export default function AppLayout() {
  const { user, storeSettings, logout, isSuperAdmin, canManageInventory } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const navGroups = useMemo(() => {
    const groups = [
      {
        title: 'Utama',
        items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
      },
      {
        title: 'Inventori',
        items: [
          ...(canManageInventory
            ? [{ to: '/categories', label: 'Kategori Barang', icon: Tags }]
            : []),
          { to: '/items', label: 'Daftar Barang', icon: Package },
          ...(canManageInventory
            ? [{ to: '/mutations', label: 'Mutasi Stok', icon: ArrowLeftRight }]
            : []),
        ],
      },
      {
        title: 'Transaksi',
        items: [
          { to: '/pos', label: 'Kasir POS', icon: ShoppingCart },
          ...(canManageInventory
            ? [{ to: '/reports', label: 'Laporan Penjualan', icon: BarChart3 }]
            : []),
        ],
      },
    ];

    if (isSuperAdmin) {
      groups.push({
        title: 'Sistem',
        items: [
          { to: '/users', label: 'Manajemen User', icon: Users },
          { to: '/activity-logs', label: 'Log Aktivitas', icon: FileText },
          { to: '/settings', label: 'Pengaturan', icon: Settings },
        ],
      });
    }

    return groups;
  }, [canManageInventory, isSuperAdmin]);

  const currentMeta = PAGE_TITLES[location.pathname] || {
    title: 'Smart Inventory',
    section: 'Workspace',
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-zinc-950 flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-zinc-950/40 z-30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-zinc-200 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-zinc-950 truncate">
                {storeSettings?.app_name || 'SMART INVENTORY'}
              </p>
              <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                Inventory & POS
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                            isActive
                              ? 'bg-zinc-950 text-white shadow-xs'
                              : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-zinc-200 shrink-0">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-950 truncate">{user?.name}</p>
              <p className="text-[11px] text-zinc-500 truncate">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-200/70 transition-colors cursor-pointer"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <span>{currentMeta.section}</span>
                <span>/</span>
                <span className="text-zinc-900 font-medium">{currentMeta.title}</span>
              </div>
              <h1 className="text-base sm:text-lg font-semibold text-zinc-950 truncate">
                {currentMeta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-700 tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-950 animate-pulse" />
              <span>{formatRealtimeClock(now)}</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 h-9 px-2.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-md bg-zinc-950 text-white text-[11px] font-bold flex items-center justify-center">
                  {initial}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">{user?.name}</span>
                <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-zinc-100 text-[10px] font-semibold text-zinc-700">
                  {user?.role}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-zinc-200 rounded-xl shadow-lg py-1.5 z-30 animate-modal-in">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Profil Saya
                  </Link>
                  {isSuperAdmin && (
                    <Link
                      to="/settings"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Pengaturan Sistem
                    </Link>
                  )}
                  <div className="my-1 border-t border-zinc-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
