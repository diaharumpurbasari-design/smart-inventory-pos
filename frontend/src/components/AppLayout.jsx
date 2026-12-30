import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  ChevronUp,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Tags,
  Truck,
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
  '/suppliers': { title: 'Data Supplier', section: 'Inventori' },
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
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
          ...(canManageInventory
            ? [{ to: '/suppliers', label: 'Data Supplier', icon: Truck }]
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
          { to: '/pos', label: 'Kasir POS', icon: ShoppingBag },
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
  const roleTextClass =
    user?.role === 'Super Admin'
      ? 'text-[#B85673]'
      : user?.role === 'Admin'
      ? 'text-[#4A7BA8]'
      : 'text-[#4E8460]';

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#4A3323] flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-[#4A3323]/30 backdrop-blur-[1px] z-30 lg:hidden animate-backdrop-in"
        />
      )}

      {/* Sidebar bersih tanpa duplikasi menu profil */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#FFFDF9] border-r border-[#EDE2D5] flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-[72px] px-5 border-b border-[#EDE2D5] flex items-center justify-between shrink-0">
          <Link to="/" className="flex items-center gap-3 min-w-0 group">
            <div className="w-9 h-9 rounded-xl bg-[#7A5642] text-[#FFFBF5] flex items-center justify-center shrink-0 shadow-[0_5px_14px_-4px_rgba(122,86,66,0.45)] group-hover:scale-105 transition-transform">
              <Store className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0 flex flex-col justify-center">
              <p className="text-[13px] font-bold leading-none tracking-tight text-[#4A3323] truncate font-['Fredoka']">
                {storeSettings?.app_name || 'Smart Inventory'}
              </p>
              <p className="text-[10px] font-bold leading-none text-[#A48A72] uppercase tracking-[0.08em] mt-1">
                Inventory & POS
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-xl text-[#8C7059] hover:bg-[#F5EDE4] cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#B59C84]">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-200 ${
                            isActive
                              ? 'bg-[#7A5642] text-[#FFFBF5] shadow-[0_6px_16px_-6px_rgba(122,86,66,0.45)]'
                              : 'text-[#735641] hover:text-[#4A3323] hover:bg-[#F5EDE4]/70'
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

        <div className="px-4 py-4 border-t border-[#EDE2D5] shrink-0 space-y-2.5">
          {/* Profil akun & dropdown menu di kiri bawah */}
          <div className="relative" ref={menuRef}>
            {menuOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#EDE2D5] rounded-2xl shadow-[0_14px_34px_-8px_rgba(122,86,66,0.2)] py-1.5 z-50 animate-modal-in">
                <Link
                  to="/profile"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#6E4C36] hover:bg-[#FFF2CC]/50 transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  Profil Saya
                </Link>
                <div className="my-1 border-t border-[#F2E9DE]" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#9E4A65] hover:bg-[#FDE4EC]/60 text-left cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="w-full rounded-2xl border border-[#E8DDD0] bg-[#FFFBF5] hover:bg-white px-3 py-2.5 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#7A5642] text-[#FFFBF5] text-xs font-bold flex items-center justify-center shrink-0">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#4A3323] truncate leading-tight">
                    {user?.name}
                  </p>
                  <p className={`text-[11px] font-bold leading-tight mt-0.5 ${roleTextClass}`}>
                    {user?.role}
                  </p>
                </div>
              </div>
              <ChevronUp
                className={`w-4 h-4 text-[#A48A72] shrink-0 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Jam real-time */}
          <div className="rounded-xl bg-[#FFF2CC]/65 border border-[#F5DCA3] px-3.5 py-2 flex items-center justify-center text-[11px] text-[#7A5934] font-bold tabular-nums">
            <span>{formatRealtimeClock(now)}</span>
          </div>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-[72px] bg-[#FFFDF9]/92 backdrop-blur-md border-b border-[#EDE2D5] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-[#735641] hover:bg-[#F5EDE4] cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#A48A72]">
                <span>{currentMeta.section}</span>
                <span>/</span>
                <span className="text-[#7A5642]">{currentMeta.title}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[#4A3323] truncate leading-tight">
                {currentMeta.title}
              </h1>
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
