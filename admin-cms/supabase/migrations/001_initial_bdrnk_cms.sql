-- =============================================================================
-- BDRNK Daxili İdarəetmə Sistemi (Internal CMS) — Supabase İlkin Miqrasiya
-- Domen: rabitankolleci.edu.az
-- Qeyd: Bu skript idempotentdir — təkrar icra edilə bilər.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. CƏDVƏLLƏR (TABLES)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Elvin müəllim',
  role text NOT NULL DEFAULT 'superadmin' CHECK (role IN ('superadmin', 'editor')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  category text NOT NULL DEFAULT 'Xəbər' CHECK (category IN ('Xəbər', 'Elan', 'Tədbir')),
  language text NOT NULL DEFAULT 'AZ' CHECK (language IN ('AZ', 'RU', 'EN')),
  date date NOT NULL DEFAULT CURRENT_DATE,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  subject text NOT NULL,
  file_url text NOT NULL,
  cover_url text,
  language text NOT NULL DEFAULT 'AZ' CHECK (language IN ('AZ', 'RU', 'EN')),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.memorandums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_name text NOT NULL,
  description text NOT NULL,
  doc_url text,
  sign_date date NOT NULL DEFAULT CURRENT_DATE,
  logo_url text,
  language text NOT NULL DEFAULT 'AZ' CHECK (language IN ('AZ', 'RU', 'EN')),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.internships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enterprise_name text NOT NULL,
  specialty text NOT NULL,
  student_count integer NOT NULL DEFAULT 0 CHECK (student_count >= 0),
  details text NOT NULL,
  doc_url text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year text NOT NULL,
  quota_info text NOT NULL,
  admission_rules_pdf text,
  specialty_list jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'Aktiv' CHECK (status IN ('Aktiv', 'Arxiv', 'Qaralama')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- İndekslər
CREATE INDEX IF NOT EXISTS idx_news_date_published ON public.news (date DESC, is_published);
CREATE INDEX IF NOT EXISTS idx_library_created_published ON public.library (created_at DESC, is_published);
CREATE INDEX IF NOT EXISTS idx_memorandums_sign_date ON public.memorandums (sign_date DESC, is_published);
CREATE INDEX IF NOT EXISTS idx_internships_created ON public.internships (created_at DESC, is_published);
CREATE INDEX IF NOT EXISTS idx_admissions_year_status ON public.admissions (year DESC, status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_unread ON public.contact_messages (is_read, created_at DESC);

-- -----------------------------------------------------------------------------
-- 2. KÖMƏKÇİ FUNKSİYALAR VƏ TRİGGERLƏR
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_bdrnk_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role IN ('superadmin', 'editor')
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), 'Elvin müəllim'),
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'role'), ''), 'superadmin')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_news_updated_at ON public.news;
CREATE TRIGGER trg_news_updated_at BEFORE UPDATE ON public.news FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_library_updated_at ON public.library;
CREATE TRIGGER trg_library_updated_at BEFORE UPDATE ON public.library FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_memorandums_updated_at ON public.memorandums;
CREATE TRIGGER trg_memorandums_updated_at BEFORE UPDATE ON public.memorandums FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_internships_updated_at ON public.internships;
CREATE TRIGGER trg_internships_updated_at BEFORE UPDATE ON public.internships FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_admissions_updated_at ON public.admissions;
CREATE TRIGGER trg_admissions_updated_at BEFORE UPDATE ON public.admissions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) SİYASƏTLƏRİ
-- -----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memorandums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Profiles: yalnız istifadəçi öz profilini görə və yeniləyə bilər
DROP POLICY IF EXISTS "profiles_self_select" ON public.profiles;
CREATE POLICY "profiles_self_select" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_bdrnk_admin());

DROP POLICY IF EXISTS "profiles_self_update" ON public.profiles;
CREATE POLICY "profiles_self_update" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- News: ictimai yalnız yayında olanları oxuyur, admin tam CRUD edir
DROP POLICY IF EXISTS "news_public_read" ON public.news;
CREATE POLICY "news_public_read" ON public.news
  FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "news_admin_all" ON public.news;
CREATE POLICY "news_admin_all" ON public.news
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- Library: ictimai yalnız yayında olanları oxuyur, admin tam CRUD edir
DROP POLICY IF EXISTS "library_public_read" ON public.library;
CREATE POLICY "library_public_read" ON public.library
  FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "library_admin_all" ON public.library;
CREATE POLICY "library_admin_all" ON public.library
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- Memorandums
DROP POLICY IF EXISTS "memorandums_public_read" ON public.memorandums;
CREATE POLICY "memorandums_public_read" ON public.memorandums
  FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "memorandums_admin_all" ON public.memorandums;
CREATE POLICY "memorandums_admin_all" ON public.memorandums
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- Internships
DROP POLICY IF EXISTS "internships_public_read" ON public.internships;
CREATE POLICY "internships_public_read" ON public.internships
  FOR SELECT TO anon, authenticated USING (is_published = true);

DROP POLICY IF EXISTS "internships_admin_all" ON public.internships;
CREATE POLICY "internships_admin_all" ON public.internships
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- Admissions: ictimai yalnız Aktiv statusu oxuyur, admin tam CRUD edir
DROP POLICY IF EXISTS "admissions_public_read" ON public.admissions;
CREATE POLICY "admissions_public_read" ON public.admissions
  FOR SELECT TO anon, authenticated USING (status = 'Aktiv');

DROP POLICY IF EXISTS "admissions_admin_all" ON public.admissions;
CREATE POLICY "admissions_admin_all" ON public.admissions
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- Contact Messages: ictimai yalnız göndərə bilər (INSERT), yalnız admin oxuyub idarə edə bilər
DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;
CREATE POLICY "contact_messages_public_insert" ON public.contact_messages
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "contact_messages_admin_all" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_all" ON public.contact_messages
  FOR ALL TO authenticated USING (public.is_bdrnk_admin()) WITH CHECK (public.is_bdrnk_admin());

-- -----------------------------------------------------------------------------
-- 4. SUPABASE STORAGE BUCKET-LƏRİ (Şəkillər <= 5MB, PDF <= 25MB)
-- -----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'bdrnk-images',
    'bdrnk-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'bdrnk-documents',
    'bdrnk-documents',
    true,
    26214400,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "bdrnk_images_public_select" ON storage.objects;
CREATE POLICY "bdrnk_images_public_select" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id IN ('bdrnk-images', 'bdrnk-documents'));

DROP POLICY IF EXISTS "bdrnk_storage_admin_insert" ON storage.objects;
CREATE POLICY "bdrnk_storage_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('bdrnk-images', 'bdrnk-documents') AND public.is_bdrnk_admin());

DROP POLICY IF EXISTS "bdrnk_storage_admin_update" ON storage.objects;
CREATE POLICY "bdrnk_storage_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id IN ('bdrnk-images', 'bdrnk-documents') AND public.is_bdrnk_admin())
  WITH CHECK (bucket_id IN ('bdrnk-images', 'bdrnk-documents') AND public.is_bdrnk_admin());

DROP POLICY IF EXISTS "bdrnk_storage_admin_delete" ON storage.objects;
CREATE POLICY "bdrnk_storage_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id IN ('bdrnk-images', 'bdrnk-documents') AND public.is_bdrnk_admin());
