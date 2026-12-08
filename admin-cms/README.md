# BDRNK • Daxili İdarəetmə Sistemi (Internal CMS)

Bu modul `rabitankolleci.edu.az` veb-saytı üçün **gizli və təhlükəsiz** daxili idarəetmə panelidir.

## 1. Gizlilik və Təhlükəsizlik Memarlığı
- **Marşrut:** `/sys-internal-bdrnk-mgmt-942x` və `/sys-internal-bdrnk-mgmt-942x/login`
- **Axtarış motorlarından qoruma:** `noindex, nofollow, noarchive` meta teqləri və daxili `robots.txt` (`Disallow: /`).
- **İctimai bağlantısız:** Heç bir ictimai menyuda, alt hissədə (footer) və ya `sitemap.xml`-də keçid yoxdur.

## 2. Supabase Quraşdırılması (3 Addım)

### Addım 1: SQL Miqrasiyanı icra edin
1. Supabase layihənizdə **SQL Editor** bölməsini açın.
2. `supabase/migrations/001_initial_bdrnk_cms.sql` faylının məzmununu yapışdırıb **Run** sıxın.
   - Bütün 7 cədvəl (`profiles`, `news`, `library`, `memorandums`, `internships`, `admissions`, `contact_messages`) yaradılacaq.
   - RLS (Row Level Security) siyasətləri aktivləşəcək.
   - `bdrnk-images` (5 MB limit) və `bdrnk-documents` (25 MB PDF limit) Storage bucket-ləri avtomatik yaradılacaq.

### Addım 2: Superadmin istifadəçi yaradın
1. Supabase Dashboard → **Authentication → Users → Add user** bölməsindən öz e-poçt və şifrənizi yaradın (`Auto Confirm User` işarəli olsun).
2. İstəsəniz SQL Editor-da profil adını və rolunu yeniləyin:
   ```sql
   UPDATE public.profiles
   SET full_name = 'Elvin müəllim', role = 'superadmin'
   WHERE id = 'İSTİFADƏÇİ_UUID';
   ```

### Addım 3: Mühit dəyişənlərini (`.env`) əlavə edin
1. `.env.example` faylının surətini `.env` olaraq yaradın:
   ```env
   VITE_SUPABASE_URL=https://LAYIHƏ_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=SİZİN_ANON_AÇARINIZ
   ```
2. Asılılıqları yükləyin və build edin:
   ```bash
   npm install
   npm run build
   ```
   Hazır istehsal faylları avtomatik olaraq `../sys-internal-bdrnk-mgmt-942x/` qovluğuna çıxarılacaq.
