import { useEffect, useState } from 'react';
import { Database, Download, Loader2, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { downloadBackupSqlAPI, getSettingsAPI, updateSettingsAPI } from '../services/endpoints';
import Field, { inputClass } from '../components/ui/Field';
import { downloadBlobResponse, getErrorMessage } from '../utils/formatters';

export default function SettingsPage() {
  const { setStoreSettings } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    app_name: '',
    address: '',
    phone: '',
    operating_hours: '',
    tax_percentage: '0',
    receipt_footer: '',
    currency: 'Rp',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    getSettingsAPI()
      .then((res) => {
        const d = res.data.data || {};
        setForm({
          app_name: d.app_name || '',
          address: d.address || '',
          phone: d.phone || '',
          operating_hours: d.operating_hours || '',
          tax_percentage: String(d.tax_percentage ?? '0'),
          receipt_footer: d.receipt_footer || '',
          currency: d.currency || 'Rp',
        });
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Gagal memuat pengaturan.')))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const res = await updateSettingsAPI({
        ...form,
        tax_percentage: Number(form.tax_percentage || 0),
      });
      setStoreSettings(res.data.data);
      toast.success(res.data.message);
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        toast.error(getErrorMessage(err, 'Gagal menyimpan pengaturan.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBackup = async () => {
    setDownloading(true);
    try {
      const res = await downloadBackupSqlAPI();
      downloadBlobResponse(res, 'backup_database.sql');
      toast.success('Backup database SQL berhasil diunduh.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Gagal mengunduh backup database.'));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#8C7059] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#7A4F32]" />
        <span className="text-xs font-medium">Memuat pengaturan...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-page-in">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 card-soft rounded-2xl p-6 space-y-4"
        noValidate
      >
        <div className="border-b border-[#EDE2D5] pb-4">
          <h2 className="text-base font-semibold text-[#4A3323]">Identitas Toko & Struk POS</h2>
          <p className="text-xs text-[#8C7059] mt-0.5">
            Pengaturan ini tampil di sidebar, header aplikasi, dan struk transaksi kasir.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nama Aplikasi / Toko" name="app_name" errors={errors} required>
            <input
              id="app_name"
              name="app_name"
              type="text"
              value={form.app_name}
              onChange={handleChange}
              className={inputClass(Boolean(errors.app_name))}
            />
          </Field>

          <Field label="Nomor Telepon" name="phone" errors={errors}>
            <input
              id="phone"
              name="phone"
              type="text"
              value={form.phone}
              onChange={handleChange}
              className={inputClass(Boolean(errors.phone))}
            />
          </Field>
        </div>

        <Field label="Alamat Toko" name="address" errors={errors}>
          <input
            id="address"
            name="address"
            type="text"
            value={form.address}
            onChange={handleChange}
            className={inputClass(Boolean(errors.address))}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Jam Operasional" name="operating_hours" errors={errors}>
            <input
              id="operating_hours"
              name="operating_hours"
              type="text"
              value={form.operating_hours}
              onChange={handleChange}
              className={inputClass(Boolean(errors.operating_hours))}
            />
          </Field>

          <Field label="Pajak PPN (%)" name="tax_percentage" errors={errors} required>
            <input
              id="tax_percentage"
              name="tax_percentage"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={form.tax_percentage}
              onChange={handleChange}
              className={inputClass(Boolean(errors.tax_percentage))}
            />
          </Field>

          <Field label="Simbol Mata Uang" name="currency" errors={errors} required>
            <input
              id="currency"
              name="currency"
              type="text"
              value={form.currency}
              onChange={handleChange}
              className={inputClass(Boolean(errors.currency))}
            />
          </Field>
        </div>

        <Field label="Catatan Kaki Struk" name="receipt_footer" errors={errors}>
          <textarea
            id="receipt_footer"
            name="receipt_footer"
            rows={2}
            value={form.receipt_footer}
            onChange={handleChange}
            className="w-full p-3 rounded-xl border border-[#E8DDD0] bg-[#FFFBF5] text-sm text-[#4A3323] focus:outline-none focus:border-[#7A4F32] focus:ring-2 focus:ring-[#FFE7B3]/60"
          />
        </Field>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A4F32] text-white text-xs font-semibold hover:bg-[#5C3A23] shadow-[0_4px_14px_-4px_rgba(122,79,50,0.45)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>

      <div className="card-soft rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <div className="w-11 h-11 rounded-2xl bg-[#FFE7B3]/70 border border-[#F5C86A]/40 flex items-center justify-center mb-4">
            <Database className="w-5 h-5 text-[#7A4F32]" />
          </div>
          <h2 className="text-base font-semibold text-[#4A3323]">Backup Database SQL</h2>
          <p className="text-xs text-[#8C7059] mt-1.5 leading-relaxed">
            Unduh salinan lengkap data barang, kategori, mutasi stok, transaksi POS, dan log aktivitas dalam format SQL.
          </p>
        </div>

        <div className="pt-6 border-t border-[#EDE2D5] mt-6">
          <button
            type="button"
            onClick={handleBackup}
            disabled={downloading}
            className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-[#7A4F32] text-white text-xs font-semibold hover:bg-[#5C3A23] shadow-[0_4px_14px_-4px_rgba(122,79,50,0.45)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Menyiapkan Backup...' : 'Unduh Backup (.sql)'}
          </button>
        </div>
      </div>
    </div>
  );
}
