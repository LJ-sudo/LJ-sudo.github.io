import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

function generateChallenge(): { a: number; b: number } {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 7) + 1;
  return { a, b };
}

export function LoginPage() {
  const { isAuthenticated, loading, signIn, lockRemainingSec } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [securityToggle, setSecurityToggle] = useState(false);
  const [challenge, setChallenge] = useState<{ a: number; b: number }>(() => generateChallenge());
  const [challengeInput, setChallengeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'BDRNK • Daxili İdarəetmə Girişi';
  }, []);

  if (!loading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  function refreshChallenge() {
    setChallenge(generateChallenge());
    setChallengeInput('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase açarları (.env) əlavə edilməyib.');
      return;
    }

    if (lockRemainingSec > 0) {
      setErrorMsg(`Çoxsaylı uğursuz cəhd. ${lockRemainingSec} saniyə sonra yenidən cəhd edin.`);
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg('E-poçt ünvanı və şifrə daxil edilməlidir.');
      return;
    }

    if (!securityToggle) {
      setErrorMsg('Daxil olmaq üçün təhlükəsizlik təsdiqini aktivləşdirin.');
      return;
    }

    if (Number(challengeInput.trim()) !== challenge.a + challenge.b) {
      setErrorMsg('Təhlükəsizlik hesablaması yanlışdır. Yenidən yoxlayın.');
      refreshChallenge();
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      toast.success('Xoş gəldiniz! Sessiya aktivləşdirildi.');
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Giriş zamanı xəta baş verdi.';
      setErrorMsg(msg);
      refreshChallenge();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#071A38] bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.22),_transparent_60%)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-elevated border border-slate-200/80 overflow-hidden">
        <div className="bg-[#0D2B58] px-6 py-6 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-sm">
              <KeyRound className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-display font-bold tracking-tight">
                BDRNK • Daxili İdarəetmə Girişi
              </h1>
              <p className="text-xs text-blue-200/80 mt-0.5">
                Məhdudlaşdırılmış sistem girişi
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
          {!isSupabaseConfigured && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Quraşdırma qeydi:</strong> <code>admin-cms/.env</code> faylında{' '}
                <code>VITE_SUPABASE_URL</code> və <code>VITE_SUPABASE_ANON_KEY</code> dəyərlərini təyin edin.
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
              E-poçt ünvanı
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@rabitankolleci.edu.az"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
              Şifrə
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Captcha & Security Gate */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D2B58]">
                <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                Təhlükəsizlik Təsdiqi
              </span>
              <button
                type="button"
                onClick={refreshChallenge}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#2563EB]"
              >
                <RefreshCw className="w-3 h-3" /> Yenilə
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#0D2B58] select-none shrink-0">
                {challenge.a} + {challenge.b} = ?
              </div>
              <input
                type="number"
                inputMode="numeric"
                value={challengeInput}
                onChange={(e) => setChallengeInput(e.target.value)}
                placeholder="Cavab"
                required
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <label className="flex items-center justify-between gap-3 cursor-pointer pt-1">
              <span className="text-xs text-slate-600 select-none">
                Səlahiyyətli daxili istifadəçi olduğumu təsdiq edirəm
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={securityToggle}
                onClick={() => setSecurityToggle((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                  securityToggle ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    securityToggle ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || lockRemainingSec > 0}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {lockRemainingSec > 0
              ? `Gözləyin (${lockRemainingSec} san.)`
              : submitting
                ? 'Yoxlanılır...'
                : 'Giriş'}
          </button>
        </form>
      </div>
    </div>
  );
}
