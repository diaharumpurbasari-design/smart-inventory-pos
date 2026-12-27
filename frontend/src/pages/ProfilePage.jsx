import { useState } from 'react';
import { KeyRound, Save, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { updatePasswordAPI, updateProfileAPI } from '../services/endpoints';
import Field, { inputClass } from '../components/ui/Field';
import { getErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passForm, setPassForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passErrors, setPassErrors] = useState({});
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileErrors({});
    try {
      const res = await updateProfileAPI(profileForm);
      setUser(res.data.user);
      toast.success(res.data.message);
    } catch (err) {
      if (err.response?.status === 422) {
        setProfileErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal memperbarui profil.'));
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    setPassErrors({});
    try {
      const res = await updatePasswordAPI(passForm);
      toast.success(res.data.message);
      setPassForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      if (err.response?.status === 422) {
        setPassErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal memperbarui password.'));
      }
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-page-in">
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs space-y-4"
        noValidate
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 pb-4">
          <User className="w-4 h-4 text-zinc-900" />
          <h2 className="text-base font-semibold text-zinc-950">Informasi Akun</h2>
        </div>

        <Field label="Nama Lengkap" name="name" errors={profileErrors} required>
          <input
            id="name"
            name="name"
            type="text"
            value={profileForm.name}
            onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
            className={inputClass(Boolean(profileErrors.name))}
          />
        </Field>

        <Field label="Email" name="email" errors={profileErrors} required>
          <input
            id="email"
            name="email"
            type="email"
            value={profileForm.email}
            onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
            className={inputClass(Boolean(profileErrors.email))}
          />
        </Field>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs space-y-4"
        noValidate
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 pb-4">
          <KeyRound className="w-4 h-4 text-zinc-900" />
          <h2 className="text-base font-semibold text-zinc-950">Ubah Password</h2>
        </div>

        <Field label="Password Saat Ini" name="current_password" errors={passErrors} required>
          <input
            id="current_password"
            name="current_password"
            type="password"
            value={passForm.current_password}
            onChange={(e) => setPassForm((p) => ({ ...p, current_password: e.target.value }))}
            className={inputClass(Boolean(passErrors.current_password))}
          />
        </Field>

        <Field label="Password Baru" name="password" errors={passErrors} required>
          <input
            id="password"
            name="password"
            type="password"
            value={passForm.password}
            onChange={(e) => setPassForm((p) => ({ ...p, password: e.target.value }))}
            className={inputClass(Boolean(passErrors.password))}
          />
        </Field>

        <Field label="Konfirmasi Password Baru" name="password_confirmation" errors={passErrors} required>
          <input
            id="password_confirmation"
            name="password_confirmation"
            type="password"
            value={passForm.password_confirmation}
            onChange={(e) =>
              setPassForm((p) => ({ ...p, password_confirmation: e.target.value }))
            }
            className={inputClass(Boolean(passErrors.password_confirmation))}
          />
        </Field>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingPass}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {savingPass ? 'Memperbarui...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
