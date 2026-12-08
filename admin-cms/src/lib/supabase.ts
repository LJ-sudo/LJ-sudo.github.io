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
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export const SQL_UPGRADE_SCRIPT = `-- BDRNK Real-Vaxt, Qalereya və İcazə Skripti (002_realtime_gallery_and_grants.sql)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'events' CHECK (category IN ('events', 'exam', 'rooms', 'study')),
  media_type text NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  media_url text NOT NULL,
  poster_url text,
  badge text,
  language text NOT NULL DEFAULT 'AZ' CHECK (language IN ('AZ', 'RU', 'EN')),
  event_date date NOT NULL DEFAULT CURRENT_DATE,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_category_published
  ON public.gallery_items (category, is_published, event_date DESC);

DROP TRIGGER IF EXISTS trg_gallery_items_updated_at ON public.gallery_items;
CREATE TRIGGER trg_gallery_items_updated_at
  BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gallery_public_read" ON public.gallery_items;
CREATE POLICY "gallery_public_read" ON public.gallery_items
  FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "gallery_admin_all" ON public.gallery_items;
CREATE POLICY "gallery_admin_all" ON public.gallery_items
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

DROP POLICY IF EXISTS "profiles_self_insert" ON public.profiles;
CREATE POLICY "profiles_self_insert" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT SELECT ON public.news, public.library, public.memorandums, public.internships, public.admissions, public.gallery_items TO anon;
GRANT INSERT ON public.contact_messages TO anon;

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['profiles','news','library','memorandums','internships','admissions','gallery_items','contact_messages']
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    EXCEPTION WHEN duplicate_object THEN NULL; WHEN undefined_object THEN NULL;
    END;
  END LOOP;
END $$;`;

export function getFriendlyErrorMessage(err: unknown, fallback = 'Gözlənilməz xəta baş verdi.'): string {
  if (!isSupabaseConfigured) {
    return 'Supabase bağlantı açarları (.env) tənzimlənməyib.';
  }
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: unknown }).message);
    const code = 'code' in err ? String((err as { code: unknown }).code) : '';
    if (msg.includes('Invalid login credentials')) {
      return 'E-poçt ünvanı və ya şifrə yanlışdır.';
    }
    if (msg.includes('Email not confirmed')) {
      return 'Hesabın e-poçt təsdiqi tamamlanmayıb.';
    }
    if (
      code === '42P01' ||
      code === 'PGRST205' ||
      msg.includes('Could not find the table') ||
      msg.includes('does not exist')
    ) {
      return 'Cədvəl hələ yaradılmayıb. Sistem Ayarları bölməsindən 002 SQL skriptini Supabase SQL Editor-da icra edin.';
    }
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
      galleryTableOk: false,
      realtimeReady: false,
      imagesBucketOk: false,
      documentsBucketOk: false,
      checkedAt,
      errorMessage: 'VITE_SUPABASE_URL və VITE_SUPABASE_ANON_KEY təyin edilməyib.',
    };
  }

  let authOk = false;
  let dbOk = false;
  let dbLatencyMs: number | null = null;
  let galleryTableOk = false;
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
    const { error: galErr } = await supabase
      .from('gallery_items')
      .select('id', { count: 'exact', head: true });
    galleryTableOk = !galErr;
  } catch {
    galleryTableOk = false;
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

  const realtimeReady = Boolean(supabase.realtime);

  return {
    configured: true,
    authOk,
    dbOk,
    dbLatencyMs,
    galleryTableOk,
    realtimeReady,
    imagesBucketOk,
    documentsBucketOk,
    checkedAt,
    errorMessage,
  };
}
