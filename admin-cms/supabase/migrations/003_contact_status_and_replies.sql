-- =============================================================================
-- BDRNK — Müraciət Statusu, Qəbul / Cavab Bildirişləri və İzləmə RPC-si
-- Bu skript idempotentdir — təkrar icra edilə bilər.
-- =============================================================================

-- 1. contact_messages cədvəlinə status, izləmə kodu, şöbə və cavab sütunları
ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS tracking_code text,
  ADD COLUMN IF NOT EXISTS department text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS admin_reply text,
  ADD COLUMN IF NOT EXISTS replied_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  ALTER TABLE public.contact_messages
    ADD CONSTRAINT contact_messages_status_check
    CHECK (status IN ('pending', 'accepted', 'replied', 'rejected'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

-- 2. Mövcud mesajlardan izləmə kodunu və şöbəni avtomatik doldur
UPDATE public.contact_messages
SET
  tracking_code = upper(substring(message FROM '^\[(BDRNK-[0-9]{4}-[0-9]{4,6})')),
  department = COALESCE(
    department,
    NULLIF(trim(substring(message FROM '^\[BDRNK-[0-9]{4}-[0-9]{4,6}\s*·\s*[^·\]]+·\s*([^\]]+)\]')), '')
  )
WHERE tracking_code IS NULL
  AND message ~ '^\[BDRNK-[0-9]{4}-[0-9]{4,6}';

CREATE INDEX IF NOT EXISTS idx_contact_messages_tracking_code
  ON public.contact_messages (upper(tracking_code));

-- 3. INSERT/UPDATE zamanı tracking_code, department, updated_at və replied_at sinxronizasiyası
CREATE OR REPLACE FUNCTION public.sync_contact_message_meta()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.tracking_code IS NULL AND NEW.message ~ '^\[BDRNK-[0-9]{4}-[0-9]{4,6}' THEN
    NEW.tracking_code := substring(NEW.message FROM '^\[(BDRNK-[0-9]{4}-[0-9]{4,6})');
  END IF;

  IF NEW.department IS NULL AND NEW.message ~ '^\[BDRNK-[0-9]{4}-[0-9]{4,6}\s*·\s*[^·\]]+·\s*([^\]]+)\]' THEN
    NEW.department := NULLIF(trim(substring(NEW.message FROM '^\[BDRNK-[0-9]{4}-[0-9]{4,6}\s*·\s*[^·\]]+·\s*([^\]]+)\]')), '');
  END IF;

  IF NEW.tracking_code IS NOT NULL THEN
    NEW.tracking_code := upper(trim(NEW.tracking_code));
  END IF;

  NEW.updated_at := now();

  IF NEW.admin_reply IS NOT NULL AND length(trim(NEW.admin_reply)) > 0 AND NEW.replied_at IS NULL THEN
    NEW.replied_at := now();
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_contact_message_meta ON public.contact_messages;
CREATE TRIGGER trg_sync_contact_message_meta
  BEFORE INSERT OR UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.sync_contact_message_meta();

-- 4. İctimai izləmə kodu yoxlaması (məxfi məlumatları — ad, e-poçt, telefon, mesaj — gizli saxlayır)
CREATE OR REPLACE FUNCTION public.get_contact_status(p_tracking_code text)
RETURNS TABLE (
  tracking_code text,
  department text,
  status text,
  admin_reply text,
  created_at timestamptz,
  replied_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text := upper(trim(COALESCE(p_tracking_code, '')));
BEGIN
  IF v_code = '' OR length(v_code) < 6 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(cm.tracking_code, v_code) AS tracking_code,
    cm.department,
    cm.status,
    cm.admin_reply,
    cm.created_at,
    cm.replied_at,
    cm.updated_at
  FROM public.contact_messages cm
  WHERE upper(cm.tracking_code) = v_code
     OR (cm.tracking_code IS NULL AND cm.message ILIKE '[' || v_code || '%')
  ORDER BY cm.created_at DESC
  LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_contact_status(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_contact_status(text) TO anon, authenticated;
