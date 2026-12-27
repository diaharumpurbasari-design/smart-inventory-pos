import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Store } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getErrorMessage } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  {
    name: 'Dia Harum',
    role: 'Super Admin',
    email: 'superadmin@tes.com',
    password: 'password123',
    roleText: 'text-[#B85673]',
    active: 'border-[#E8B2C4] bg-[#FDE4EC]/35',
  },
  {
    name: 'Ghina Alyana',
    role: 'Admin',
    email: 'admin@tes.com',
    password: 'password123',
    roleText: 'text-[#4A7BA8]',
    active: 'border-[#B4CEE8] bg-[#E1EEF9]/35',
  },
  {
    name: 'Najla Amalia',
    role: 'Kasir',
    email: 'kasir@tes.com',
    password: 'password123',
    roleText: 'text-[#4E8460]',
    active: 'border-[#BFE0CA] bg-[#DFF0E5]/35',
  },
];

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() =>
    sessionStorage.getItem('session_expired')
      ? 'Sesi Anda telah berakhir. Silakan login kembali.'
      : ''
  );

  useEffect(() => {
    sessionStorage.removeItem('session_expired');
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login(form);
      toast.success(`Halo, selamat datang kembali ${res.user?.name || ''}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Email atau password salah.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          'radial-gradient(circle at 12% 18%, #DFF0E5 0%, rgba(223,240,229,0) 38%), radial-gradient(circle at 88% 15%, #E1EEF9 0%, rgba(225,238,249,0) 38%), radial-gradient(circle at 85% 85%, #FDE4EC 0%, rgba(253,228,236,0) 42%), #FAF7F4',
      }}
    >
      <div className="w-full max-w-md animate-page-in">
        <div className="card-soft rounded-3xl p-8 sm:p-9">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-[#7A5642] text-[#FFFBF5] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(122,86,66,0.45)] animate-soft-float mb-4">
              <Store className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-[#4A3323] leading-tight">
              Smart Inventory & POS
            </h1>
            <p className="text-xs font-medium text-[#8C7059] mt-1">
              Masuk untuk mengelola stok barang dan transaksi kasir
            </p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-2.5 rounded-2xl border border-[#F2BDCE] bg-[#FFF0F4] text-xs font-semibold text-[#8E3C56]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-[#6E4C36] mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#B09680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama@domain.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#C1AD99] focus:outline-none focus:bg-white focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9] transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-[#6E4C36] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#B09680] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] placeholder:text-[#C1AD99] focus:outline-none focus:bg-white focus:border-[#7A5642] focus:ring-2 focus:ring-[#E1EEF9] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#B09680] hover:text-[#6E4C36] transition-colors cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-2 rounded-xl bg-[#7A5642] text-[#FFFBF5] text-sm font-bold hover:bg-[#624637] shadow-[0_8px_20px_-6px_rgba(122,86,66,0.45)] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Memverifikasi...' : 'Masuk'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-dashed border-[#E8DDD0]">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A48A72] text-center mb-3">
              Pilih Akun Demo
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const selected = form.email === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setForm({ email: acc.email, password: acc.password });
                      if (error) setError('');
                    }}
                    className={`rounded-2xl border py-2.5 px-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      selected
                        ? `${acc.active} shadow-xs`
                        : 'bg-[#FFFBF5] border-[#E8DDD0] hover:bg-white'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-[#4A3323] leading-tight text-center">
                      {acc.name}
                    </span>
                    <span className={`text-[10px] font-bold leading-tight ${acc.roleText}`}>
                      {acc.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
