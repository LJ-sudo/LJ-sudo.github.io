-- =============================================================================
-- BDRNK Daxili İdarəetmə Sistemi — Real-Vaxt, Qalereya və İcazə Yeniləməsi
-- Bu skript idempotentdir — təkrar icra edilə bilər.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. QALEREYA CƏDVƏLİ (Tədbirlər, İmtahan Prosesi, Auditoriyalar, Tədris)
-- -----------------------------------------------------------------------------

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

-- -----------------------------------------------------------------------------
-- 2. PROFİL UPSERT SİYASƏTİ (Mövcud istifadəçilər profilini yeniləyə bilsin)
-- -----------------------------------------------------------------------------

DROP POLICY IF EXISTS "profiles_self_insert" ON public.profiles;
CREATE POLICY "profiles_self_insert" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- 3. EXPLICIT CƏDVƏL İCAZƏLƏRİ (42501 permission denied xətasının qarşısı)
-- -----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

GRANT SELECT ON
  public.news,
  public.library,
  public.memorandums,
  public.internships,
  public.admissions,
  public.gallery_items
TO anon;

GRANT INSERT ON public.contact_messages TO anon;

-- -----------------------------------------------------------------------------
-- 4. SUPABASE REALTIME PUBLİKASİYASI (Bütün 8 cədvəl üzrə real-vaxt sinxronizasiya)
-- -----------------------------------------------------------------------------

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'news',
    'library',
    'memorandums',
    'internships',
    'admissions',
    'gallery_items',
    'contact_messages'
  ]
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    EXCEPTION
      WHEN duplicate_object THEN NULL;
      WHEN undefined_object THEN NULL;
    END;
  END LOOP;
END
$$;
