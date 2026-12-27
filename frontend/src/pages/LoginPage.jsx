import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Box, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getErrorMessage } from '../utils/formatters';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@tes.com', password: 'password123' },
  { label: 'Admin', email: 'siti@tes.com', password: 'password123' },
  { label: 'Kasir', email: 'kasir@tes.com', password: 'password123' },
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
      toast.success(`Selamat datang, ${res.user?.name || 'Pengguna'}`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Email atau password salah.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setForm({ email: acc.email, password: acc.password });
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-page-in">
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-[0_12px_36px_-8px_rgba(9,9,11,0.08)] p-7 sm:p-8">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-10 h-10 rounded-xl bg-zinc-950 text-white flex items-center justify-center">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-950 leading-tight">
                Smart Inventory & POS
              </h1>
              <p className="text-xs text-zinc-500">Masuk ke sistem manajemen inventori</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 px-3.5 py-2.5 rounded-xl border border-zinc-900 bg-zinc-50 text-xs font-medium text-zinc-950">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama@domain.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full h-10 pl-9 pr-10 rounded-lg border border-zinc-200 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-lg bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Memverifikasi...' : 'Masuk'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200">
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">
              Akun Demo Cepat
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="px-2.5 py-2 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-950 hover:text-white hover:border-zinc-950 text-[11px] font-semibold text-zinc-700 transition-colors cursor-pointer"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
