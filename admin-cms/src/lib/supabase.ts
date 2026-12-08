import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ConnectionHealthResult } from '../types/database';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  '';

export const isSupabaseConfigured =
  Boolean(rawUrl) &&
  Boolean(rawAnonKey) &&
  !rawUrl.includes('YOUR_PROJECT_ID') &&
  !rawAnonKey.includes('YOUR_SUPABASE_');

export const supabaseUrl = rawUrl || 'https://placeholder.supabase.co';
export const supabaseAnonKey = rawAnonKey || 'placeholder-anon-key';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: 'bdrnk_sys_942x_auth',
  },
});

export function getFriendlyErrorMessage(err: unknown, fallback = 'Gözlənilməz xəta baş verdi.'): string {
  if (!isSupabaseConfigured) {
    return 'Supabase bağlantı açarları (.env) tənzimlənməyib.';
  }
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: unknown }).message);
    if (msg.includes('Invalid login credentials')) {
      return 'E-poçt ünvanı və ya şifrə yanlışdır.';
    }
    if (msg.includes('Email not confirmed')) {
      return 'Hesabın e-poçt təsdiqi tamamlanmayıb.';
    }
    const code = 'code' in err ? String((err as { code: unknown }).code) : '';
    if (code === '42501' || msg.includes('permission denied for table')) {
      return 'Verilənlər bazası cədvəlinə icazə yoxdur (SQL GRANT / RLS siyasətini yoxlayın).';
    }
    if (msg.includes('row-level security')) {
      return 'Bu əməliyyat üçün icazəniz yoxdur (RLS məhdudiyyəti).';
    }
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return 'Serverlə əlaqə yaradıla bilmədi. İnternet bağlantısını yoxlayın.';
    }
    return msg || fallback;
  }
  return fallback;
}

export async function checkSupabaseHealth(): Promise<ConnectionHealthResult> {
  const checkedAt = new Date().toISOString();
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      authOk: false,
      dbOk: false,
      dbLatencyMs: null,
      imagesBucketOk: false,
      documentsBucketOk: false,
      checkedAt,
      errorMessage: 'VITE_SUPABASE_URL və VITE_SUPABASE_ANON_KEY təyin edilməyib.',
    };
  }

  let authOk = false;
  let dbOk = false;
  let dbLatencyMs: number | null = null;
  let imagesBucketOk = false;
  let documentsBucketOk = false;
  let errorMessage: string | null = null;

  try {
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    authOk = !sessionErr && Boolean(sessionData.session);
  } catch (err) {
    errorMessage = getFriendlyErrorMessage(err);
  }

  try {
    const start = performance.now();
    const { error: dbErr } = await supabase.from('news').select('id', { count: 'exact', head: true });
    dbLatencyMs = Math.round(performance.now() - start);
    if (dbErr) {
      errorMessage = getFriendlyErrorMessage(dbErr);
    } else {
      dbOk = true;
    }
  } catch (err) {
    errorMessage = getFriendlyErrorMessage(err);
  }

  try {
    const [imgRes, docRes] = await Promise.all([
      supabase.storage.from('bdrnk-images').list('', { limit: 1 }),
      supabase.storage.from('bdrnk-documents').list('', { limit: 1 }),
    ]);
    imagesBucketOk = !imgRes.error;
    documentsBucketOk = !docRes.error;
    if (imgRes.error && !errorMessage) errorMessage = getFriendlyErrorMessage(imgRes.error);
    if (docRes.error && !errorMessage) errorMessage = getFriendlyErrorMessage(docRes.error);
  } catch (err) {
    if (!errorMessage) errorMessage = getFriendlyErrorMessage(err);
  }

  return {
    configured: true,
    authOk,
    dbOk,
    dbLatencyMs,
    imagesBucketOk,
    documentsBucketOk,
    checkedAt,
    errorMessage,
  };
}
