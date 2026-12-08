import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  HardDrive,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { formatDateTimeAz } from '../lib/format';
import { checkSupabaseHealth, getFriendlyErrorMessage, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ConnectionHealthResult } from '../types/database';

export function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { metrics } = useDashboardStats();

  const [fullName, setFullName] = useState(profile?.full_name || 'Elvin müəllim');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [health, setHealth] = useState<ConnectionHealthResult | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

  async function runHealthCheck() {
    setCheckingHealth(true);
    try {
      const res = await checkSupabaseHealth();
      setHealth(res);
    } finally {
      setCheckingHealth(false);
    }
  }

  useEffect(() => {
    void runHealthCheck();
  }, []);

  async function handleProfileSave(e: FormEvent) {
    e.preventDefault();
    if (!user || !isSupabaseConfigured) {
      toast.error('Profil yeniləmək üçün aktiv Supabase sessiyası lazımdır.');
      return;
    }
    if (!fullName.trim()) {
      toast.error('Ad və soyad boş ola bilməz.');
      return;
    }

    setSavingProfile(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id);

      if (error) throw error;
      await refreshProfile();
      toast.success('Profil məlumatları yeniləndi.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err, 'Profil yenilənə bilmədi.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      toast.error('Supabase bağlantısı aktiv deyil.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Yeni şifrə minimum 8 simvol olmalıdır.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Şifrələr bir-biri ilə uyğun gəlmir.');
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Admin şifrəsi uğurla yeniləndi.');
    } catch (err) {
      toast.error(getFriendlyErrorMessage(err, 'Şifrə dəyişdirilə bilmədi.'));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-display font-bold text-[#0D2B58]">Sistem Ayarları və Profil</h2>
        <p className="text-xs text-slate-500">
          Admin hesabının təhlükəsizliyi, Supabase bağlantı diaqnostikası və sayt statistikası
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-[#0D2B58]">İdarəçi Profili</h3>
              <p className="text-xs text-slate-500">Rol: {profile?.role ?? 'superadmin'}</p>
            </div>
          </div>

          <form onSubmit={(e) => void handleProfileSave(e)} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">E-poçt ünvanı</label>
              <input
                type="email"
                value={user?.email ?? ''}
                disabled
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Ad və müraciət</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0D2B58] hover:bg-[#143970] disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Profili yadda saxla
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-[#0D2B58]">Şifrəni Dəyiş</h3>
              <p className="text-xs text-slate-500">Minimum 8 simvoldan ibarət güclü şifrə</p>
            </div>
          </div>

          <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Yeni şifrə</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Yeni şifrəni təsdiqləyin
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60"
            >
              {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Şifrəni yenilə
            </button>
          </form>
        </section>

        {/* Supabase Connection Status */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-display font-bold text-[#0D2B58]">
                  Supabase Bağlantı Statusu
                </h3>
                <p className="text-xs text-slate-500">
                  {health ? `Son yoxlama: ${formatDateTimeAz(health.checkedAt)}` : 'Yoxlanılır...'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void runHealthCheck()}
              disabled={checkingHealth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#0D2B58] bg-slate-100 hover:bg-slate-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
              Yenidən yoxla
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Mühit Dəyişənləri (.env)', ok: health?.configured ?? false, icon: ShieldCheck },
              { label: 'Auth Sessiyası (JWT)', ok: health?.authOk ?? false, icon: UserCheck },
              {
                label: `PostgreSQL Verilənlər Bazası${health?.dbLatencyMs !== null && health?.dbLatencyMs !== undefined ? ` (${health.dbLatencyMs} ms)` : ''}`,
                ok: health?.dbOk ?? false,
                icon: Database,
              },
              {
                label: 'Storage Bucket: bdrnk-images (5 MB)',
                ok: health?.imagesBucketOk ?? false,
                icon: HardDrive,
              },
              {
                label: 'Storage Bucket: bdrnk-documents (25 MB)',
                ok: health?.documentsBucketOk ?? false,
                icon: HardDrive,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                    <Icon className="w-4 h-4 text-slate-500" />
                    {item.label}
                  </span>
                  {item.ok ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Aktiv
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                      <XCircle className="w-4 h-4" /> Bağlı deyil
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {health?.errorMessage && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl">
              {health.errorMessage}
            </p>
          )}
        </section>

        {/* Site Stats Summary */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-4">
          <div>
            <h3 className="text-sm font-display font-bold text-[#0D2B58]">
              Sayt Məzmun Statistikası
            </h3>
            <p className="text-xs text-slate-500">
              Bütün cədvəllər üzrə ümumi qeyd sayı
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Xəbərlər', val: metrics.newsCount },
              { label: 'PDF Dərsliklər', val: metrics.libraryCount },
              { label: 'Memorandumlar', val: metrics.memorandumsCount },
              { label: 'Təcrübə Bazaları', val: metrics.internshipsCount },
              { label: 'Qəbul İlləri', val: metrics.admissionsCount },
              { label: 'Cəmi Müraciət', val: metrics.totalMessagesCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div className="text-xl font-display font-extrabold text-[#0D2B58]">
                  {stat.val}
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-[#0D2B58] space-y-1">
            <p className="font-semibold">SQL Miqrasiya Faylı</p>
            <p className="text-[11px] text-slate-600">
              Cədvəlləri, RLS siyasətlərini və <code>bdrnk-images</code> /{' '}
              <code>bdrnk-documents</code> bucket-lərini yaratmaq üçün{' '}
              <code>admin-cms/supabase/migrations/001_initial_bdrnk_cms.sql</code> skriptini
              Supabase SQL Editor-da icra edin.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
