/**
 * BDRNK 24-Hour Auto-Updating WhatsApp-Style Stories Panel
 * Pulls live content from:
 *   - window.__bdrnkNewsData (including live Supabase CMS news)
 *   - window.__bdrnkHonorStudents
 *   - window.__bdrnkTeacherCerts
 *   - window.__bdrnkLibraryData (including live Supabase CMS books)
 *   - Featured Free English & AI Training Programs
 * Automatically rotates daily at 00:00 Asia/Baku time (every 24h) and resets seen rings.
 */
(function initBdrnkStories() {
  "use strict";

  const SEEN_STORAGE_KEY = "bdrnk_stories_seen_v1";
  const STORY_DURATION_MS = 7000;

  const UI_TEXT = {
    az: {
      eyebrow: "BDRNK · Statuslar",
      heading: "Günün Xülasəsi və Yeniliklər",
      refresh_label: "00:00 yenilənmə",
      new_badge: "YENİ",
      cta_news: "Xəbəri oxu →",
      cta_student: "Tələbə nailiyyətləri →",
      cta_cert: "Sertifikatlara bax →",
      cta_training: "Təlimə keç →",
      cta_book: "PDF-i oxu →",
      cat_news: "Son Xəbər",
      cat_archive: "Günün Xatirəsi",
      cat_student: "Tələbə Fəxri",
      cat_cert: "Müəllim Təltifi",
      cat_training: "Ödənişsiz Təlim",
      cat_book: "Günün Dərsliyi",
      lbl_news1: "Son Xəbər",
      lbl_news2: "Gündəm",
      lbl_student: "Uğurlar",
      lbl_cert: "Sertifikatlar",
      lbl_training_eng: "İngilis Dili",
      lbl_training_ai: "AI Təlimi",
      lbl_book: "Dərslik",
      lbl_archive: "Arxiv",
      meta_student: "Fəxri Tələbə",
      meta_cert_suffix: "+ Təltif",
      cert_card_badge: "PEDAQOJİ HEYƏT",
      lbl_guide: "Yeni Bələdçi",
      meta_guide: "24/7 Kömək",
      cat_guide: "Saytda Yenilik",
      guide_badge: "✨ SAYTDA YENİLİK",
      cta_guide: "💬 Bələdçini indi sına →",
      lbl_shelf: "Mənim Rəfim",
      meta_shelf: "PDF Əlfəcin",
      cat_shelf: "Kitabxana Yeniliyi",
      shelf_badge: "⭐ YENİ FUNKSİYA",
      cta_shelf: "⭐ Mənim Rəfimə keç →",
      aria_strip: "BDRNK 24 saatlıq avtomatik yenilənən statuslar",
      aria_pause: "Dayandır",
      aria_play: "Davam et",
      aria_close: "Bağla",
      aria_prev: "Əvvəlki status",
      aria_next: "Növbəti status",
      pdf_badge: "ELEKTRON PDF",
      daily_tag: "24 saatlıq seçim",
    },
    en: {
      eyebrow: "BDRNK · Stories",
      heading: "Daily Digest & Highlights",
      refresh_label: "Refreshes 00:00",
      new_badge: "NEW",
      cta_news: "Read article →",
      cta_student: "Student honors →",
      cta_cert: "View certificates →",
      cta_training: "Open training →",
      cta_book: "Read PDF →",
      cat_news: "Latest News",
      cat_archive: "Archive Highlight",
      cat_student: "Student Pride",
      cat_cert: "Faculty Award",
      cat_training: "Free Training",
      cat_book: "Book of the Day",
      lbl_news1: "Latest",
      lbl_news2: "News",
      lbl_student: "Honors",
      lbl_cert: "Certificates",
      lbl_training_eng: "English",
      lbl_training_ai: "AI Lab",
      lbl_book: "PDF Book",
      lbl_archive: "Archive",
      meta_student: "Student Pride",
      meta_cert_suffix: "+ Awards",
      cert_card_badge: "FACULTY HONORS",
      lbl_guide: "New Guide",
      meta_guide: "24/7 Help",
      cat_guide: "New Feature",
      guide_badge: "✨ NEW ON SITE",
      cta_guide: "💬 Try Guide now →",
      lbl_shelf: "My Shelf",
      meta_shelf: "PDF Bookmarks",
      cat_shelf: "Library Update",
      shelf_badge: "⭐ NEW FEATURE",
      cta_shelf: "⭐ Open My Shelf →",
      aria_strip: "BDRNK 24-hour auto-updating stories",
      aria_pause: "Pause",
      aria_play: "Play",
      aria_close: "Close",
      aria_prev: "Previous story",
      aria_next: "Next story",
      pdf_badge: "DIGITAL PDF",
      daily_tag: "24h spotlight",
    },
    ru: {
      eyebrow: "БГКСТ · Статусы",
      heading: "Сводка дня и обновления",
      refresh_label: "Обновление 00:00",
      new_badge: "НОВОЕ",
      cta_news: "Читать новость →",
      cta_student: "Успехи студентов →",
      cta_cert: "Сертификаты →",
      cta_training: "К тренингу →",
      cta_book: "Открыть PDF →",
      cat_news: "Свежая новость",
      cat_archive: "Из архива",
      cat_student: "Гордость колледжа",
      cat_cert: "Награда педагога",
      cat_training: "Бесплатный тренинг",
      cat_book: "Учебник дня",
      lbl_news1: "Свежее",
      lbl_news2: "Новости",
      lbl_student: "Успехи",
      lbl_cert: "Сертификаты",
      lbl_training_eng: "Английский",
      lbl_training_ai: "ИИ-урок",
      lbl_book: "Учебник",
      lbl_archive: "Архив",
      meta_student: "Студенты",
      meta_cert_suffix: "+ Наград",
      cert_card_badge: "ПЕДАГОГИ",
      lbl_guide: "Новый гид",
      meta_guide: "Помощь 24/7",
      cat_guide: "Новинка сайта",
      guide_badge: "✨ НОВИНКА САЙТА",
      cta_guide: "💬 Попробовать сейчас →",
      lbl_shelf: "Моя полка",
      meta_shelf: "PDF Полка",
      cat_shelf: "Новинка библиотеки",
      shelf_badge: "⭐ НОВАЯ ФУНКЦИЯ",
      cta_shelf: "⭐ Открыть мою полку →",
      aria_strip: "Автоматически обновляемые статусы БГКСТ каждые 24 часа",
      aria_pause: "Пауза",
      aria_play: "Продолжить",
      aria_close: "Закрыть",
      aria_prev: "Предыдущий статус",
      aria_next: "Следующий статус",
      pdf_badge: "ЭЛЕКТРОННЫЙ PDF",
      daily_tag: "Выбор на 24 ч",
    },
  };

  function getLang() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase().slice(0, 2);
    if (htmlLang === "en" || htmlLang === "ru" || htmlLang === "az") return htmlLang;
    const activeBtn = document.querySelector(".lang-btn.active");
    if (activeBtn) {
      const dl = (activeBtn.getAttribute("data-lang") || "").toLowerCase();
      if (dl === "en" || dl === "ru" || dl === "az") return dl;
    }
    try {
      const saved = (localStorage.getItem("bdrnk-lang") || "").toLowerCase();
      if (saved === "en" || saved === "ru" || saved === "az") return saved;
    } catch (_) {}
    return "az";
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripText(str) {
    return String(str || "")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getBakuTimeParts() {
    const now = new Date();
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Baku",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(now);
      const map = {};
      parts.forEach((p) => {
        if (p.type !== "literal") map[p.type] = p.value;
      });
      const y = Number(map.year);
      const m = Number(map.month);
      const d = Number(map.day);
      const hh = Number(map.hour) % 24;
      const mm = Number(map.minute);
      const ss = Number(map.second);
      const dayKey = `${map.year}-${map.month}-${map.day}`;
      const daySeed = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
      const secondsLeft = Math.max(0, 86400 - (hh * 3600 + mm * 60 + ss));
      return { dayKey, daySeed, secondsLeft };
    } catch (_) {
      // Safe fallback to UTC+4 (Azerbaijan standard time, no DST)
      const bakuMs = now.getTime() + 4 * 3600 * 1000;
      const bd = new Date(bakuMs);
      const y = bd.getUTCFullYear();
      const m = bd.getUTCMonth() + 1;
      const d = bd.getUTCDate();
      const hh = bd.getUTCHours();
      const mm = bd.getUTCMinutes();
      const ss = bd.getUTCSeconds();
      const pad = (n) => String(n).padStart(2, "0");
      return {
        dayKey: `${y}-${pad(m)}-${pad(d)}`,
        daySeed: Math.floor(Date.UTC(y, m - 1, d) / 86400000),
        secondsLeft: Math.max(0, 86400 - (hh * 3600 + mm * 60 + ss)),
      };
    }
  }

  function formatCountdown(sec) {
    const pad = (n) => String(n).padStart(2, "0");
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  let currentDayKey = getBakuTimeParts().dayKey;
  let seenIds = new Set();

  function loadSeen(dayKey) {
    try {
      const raw = localStorage.getItem(SEEN_STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (parsed && parsed.dayKey === dayKey && Array.isArray(parsed.ids)) {
        return new Set(parsed.ids);
      }
    } catch (_) {}
    return new Set();
  }

  function saveSeen(dayKey, set) {
    try {
      localStorage.setItem(
        SEEN_STORAGE_KEY,
        JSON.stringify({ dayKey, ids: Array.from(set) })
      );
    } catch (_) {}
  }

  seenIds = loadSeen(currentDayKey);

  function pickLoc(obj, base, lang) {
    if (!obj) return "";
    return obj[`${base}_${lang}`] || obj[`${base}_az`] || obj[base] || "";
  }

  function buildStories(lang, daySeed) {
    const ui = UI_TEXT[lang];
    const stories = [];

    const newsArr = Array.isArray(window.__bdrnkNewsData) ? window.__bdrnkNewsData : [];
    const studentsArr = Array.isArray(window.__bdrnkHonorStudents) ? window.__bdrnkHonorStudents : [];
    const certsArr = Array.isArray(window.__bdrnkTeacherCerts) ? window.__bdrnkTeacherCerts : [];
    const libArr = Array.isArray(window.__bdrnkLibraryData) ? window.__bdrnkLibraryData : [];

    // 1. Lead Spotlight Story: New Personal PDF Shelf ("Mənim Rəfim") inside Electronic Library
    stories.push({
      uid: "bdrnk-shelf-launch-2026",
      label: ui.lbl_shelf,
      meta: ui.meta_shelf,
      icon: "⭐",
      category: ui.cat_shelf,
      date: ui.new_badge,
      title:
        lang === "en"
          ? "New Personal PDF Shelf — «My Shelf» is Live!"
          : lang === "ru"
          ? "Личная полка PDF — «Моя полка» уже в библиотеке!"
          : "Elektron Kitabxanada «Mənim Rəfim» İstifadəyə Verildi!",
      desc:
        lang === "en"
          ? "Star any lecture or textbook inside the Electronic Library to save it to your personal shelf. «Recently Opened» also keeps your last 6 PDFs right at your fingertips — no sign-in needed."
          : lang === "ru"
          ? "Отмечайте звёздочкой лекции и учебники в Электронной библиотеке, чтобы сохранять их на личной полке. Раздел «Недавно открытые» также хранит 6 последних PDF без входа в аккаунт."
          : "Elektron Kitabxanada bəyəndiyiniz mühazirə və dərslikləri ulduz (★) işarəsi ilə «Mənim Rəfim»ə əlavə edin. «Son oxunanlar» bölməsi isə son açdığınız 6 PDF-i avtomatik yadda saxlayır — qeydiyyatsız və anında!",
      pill: ui.shelf_badge,
      image: "",
      bookIcon: "⭐",
      bookBadge: ui.shelf_badge,
      cardTheme: "shelf",
      cardMetric:
        lang === "en"
          ? "Personal PDF Shelf"
          : lang === "ru"
          ? "Личная полка PDF"
          : "Şəxsi PDF Rəfi",
      cardSub:
        lang === "en"
          ? "No sign-in · Saved locally"
          : lang === "ru"
          ? "Без входа · В браузере"
          : "Qeydiyyatsız · Brauzerdə saxlanır",
      cardChips:
        lang === "en"
          ? ["★ Star to save", "🕒 Last 6 PDFs", "📚 Lectures & Books"]
          : lang === "ru"
          ? ["★ В избранное", "🕒 6 недавних", "📚 Лекции и книги"]
          : ["★ Ulduzla saxla", "🕒 Son 6 PDF", "📚 Mühazirə & Dərslik"],
      fit: "book",
      isNew: true,
      ctaLabel: ui.cta_shelf,
      action: () => {
        if (typeof window.switchWorkspaceTab === "function") {
          window.switchWorkspaceTab("library", { scrollToTop: true, updateUrl: true });
        }
        setTimeout(() => {
          if (typeof window.__bdrnkSetLibraryView === "function") {
            window.__bdrnkSetLibraryView("shelf");
          }
        }, 120);
      },
    });

    // 2. Spotlight Story: BDRNK Official Guide Assistant
    stories.push({
      uid: "bdrnk-guide-launch-2026",
      label: ui.lbl_guide,
      meta: ui.meta_guide,
      icon: "🤖",
      category: ui.cat_guide,
      date: ui.new_badge,
      title:
        lang === "en"
          ? "Meet the New BDRNK Official Guide!"
          : lang === "ru"
          ? "Встречайте нового Официального гида БГКСТ!"
          : "Saytda Yeni Bələdçi İstifadəyə Verildi!",
      desc:
        lang === "en"
          ? "Find a new «Guide» button right beside Search! Ask about 2026/2027 tuition fees, majors, admission documents, PDF textbooks, or trainings — unanswered questions go straight to our team in 1 click."
          : lang === "ru"
          ? "Рядом с кнопкой «Поиск» появился «Помощник»! Спрашивайте об оплате 2026/2027, специальностях, документах, PDF-учебниках и тренингах — а редкие вопросы отправляйте напрямую нам."
          : "Axtar düyməsinin yanında artıq «Bələdçi» aktivdir! 2026/2027 təhsil haqları, ixtisaslar, qəbul sənədləri, PDF dərsliklər və təlimlər barədə anında cavab alın — cavabı olmayan sualları isə 1 kliklə bizə yönləndirin!",
      pill: ui.guide_badge,
      image: "",
      bookIcon: "🤖",
      bookBadge: ui.guide_badge,
      cardTheme: "guide",
      cardMetric: "24/7",
      cardSub:
        lang === "en"
          ? "Live Official Portal Data"
          : lang === "ru"
          ? "Живая база сайта"
          : "Canlı Rəsmi Sayt Bazası",
      cardChips:
        lang === "en"
          ? ["💰 2026/2027 Fees", "📄 Admission Docs", "📩 1-click forward"]
          : lang === "ru"
          ? ["💰 Оплата 2026/2027", "📄 Документы", "📩 Запрос в 1 клик"]
          : ["💰 2026/2027 Haqlar", "📄 Qəbul & Sənədlər", "📩 1 klik müraciət"],
      fit: "book",
      isNew: false,
      ctaLabel: ui.cta_guide,
      action: () => {
        if (window.bdrnkAssistant && typeof window.bdrnkAssistant.open === "function") {
          window.bdrnkAssistant.open();
        } else {
          document.getElementById("nav-assistant-btn")?.click();
        }
      },
    });

    // 2. Latest News #1 (always freshest item)
    if (newsArr[0]) {
      const n = newsArr[0];
      stories.push({
        uid: `news-${n.official_id || n.id || 0}`,
        label: ui.lbl_news1,
        meta: pickLoc(n, "date", lang) || ui.new_badge,
        icon: "📰",
        category: ui.cat_news,
        date: pickLoc(n, "date", lang),
        title: stripText(pickLoc(n, "title", lang)),
        desc: stripText(pickLoc(n, "desc", lang) || pickLoc(n, "full", lang)),
        pill: pickLoc(n, "tag", lang) || ui.cat_news,
        image: n.image || "",
        fit: "cover",
        isNew: false,
        ctaLabel: ui.cta_news,
        action: () => {
          if (typeof window.openNewsReader === "function") {
            window.openNewsReader(0);
          } else if (typeof window.switchWorkspaceTab === "function") {
            window.switchWorkspaceTab("news", { scrollToTop: true, updateUrl: true });
          }
        },
      });
    }

    // 3. Student Pride of the Day (rotates every 24h)
    if (studentsArr.length > 0) {
      const sIdx = daySeed % studentsArr.length;
      const s = studentsArr[sIdx];
      stories.push({
        uid: `student-${s.id || sIdx}-${daySeed}`,
        label: ui.lbl_student,
        meta: ui.meta_student,
        icon: s.kickerIcon || "🏆",
        category: ui.cat_student,
        date: ui.daily_tag,
        title: stripText(pickLoc(s, "fullName", lang)),
        desc: stripText(pickLoc(s, "titleBadge", lang) || pickLoc(s, "statusText", lang) || pickLoc(s, "quote", lang)),
        pill: stripText(pickLoc(s, "kicker", lang)) || ui.cat_student,
        image: s.photo || s.fallbackPhoto || "",
        fit: "cover",
        isNew: false,
        ctaLabel: ui.cta_student,
        action: () => {
          if (typeof window.switchWorkspaceTab === "function") {
            window.switchWorkspaceTab("students", { scrollToTop: true, updateUrl: true });
          }
        },
      });
    }

    // 4. Teacher Certificates (collective institutional spotlight — no single teacher singled out)
    if (certsArr.length > 0) {
      const totalCerts = certsArr.length;
      stories.push({
        uid: `certs-collective-${totalCerts}-${daySeed}`,
        label: ui.lbl_cert,
        meta: `${totalCerts}${ui.meta_cert_suffix}`,
        icon: "🎖️",
        category: ui.cat_cert,
        date: String(new Date().getFullYear()),
        title:
          lang === "en"
            ? "International & National Faculty Certifications"
            : lang === "ru"
            ? "Международные и национальные сертификаты педагогов"
            : "Pedaqoji Heyətin Beynəlxalq və Milli Sertifikatları",
        desc:
          lang === "en"
            ? `${totalCerts} official certificates and distinctions earned by BDRNK faculty across Digital Horizons, Coursera, IEQC, and international programs.`
            : lang === "ru"
            ? `${totalCerts} официальных сертификатов и наград преподавателей БГКСТ в рамках программ «Цифровые горизонты», Coursera, IEQC и международных курсов.`
            : `Kollecimizin pedaqoji heyətinin «Rəqəmsal Üfüqlər», Coursera, IEQC və digər proqramlar üzrə qazandığı ${totalCerts} rəsmi sertifikat və təltiflər.`,
        pill: ui.cert_card_badge,
        image: "",
        bookIcon: "🎖️",
        bookBadge: ui.cert_card_badge,
        cardTheme: "certs",
        cardMetric: `${totalCerts}+`,
        cardSub:
          lang === "en"
            ? "Verified Official Honors"
            : lang === "ru"
            ? "Официальные награды"
            : "Təsdiqlənmiş Rəsmi Təltiflər",
        cardChips:
          lang === "en"
            ? ["Digital Horizons", "IEQC Council", "Coursera · IRU"]
            : lang === "ru"
            ? ["Цифровые горизонты", "IEQC Council", "Coursera · IRU"]
            : ["Rəqəmsal Üfüqlər", "IEQC Council", "Coursera · IRU"],
        fit: "book",
        isNew: false,
        ctaLabel: ui.cta_cert,
        action: () => {
          if (typeof window.switchWorkspaceTab === "function") {
            window.switchWorkspaceTab("certificates", { scrollToTop: true, updateUrl: true });
          }
        },
      });
    }

    // 5. Free Training Spotlight (alternates daily between English & AI)
    const isAiDay = daySeed % 2 === 1;
    stories.push({
      uid: `training-${isAiDay ? "ai" : "en"}-${daySeed}`,
      label: isAiDay ? ui.lbl_training_ai : ui.lbl_training_eng,
      meta: ui.cat_training,
      icon: isAiDay ? "🤖" : "🇬🇧",
      category: ui.cat_training,
      date: ui.daily_tag,
      title: isAiDay
        ? lang === "en"
          ? "AI & Digital Innovations for Teachers"
          : lang === "ru"
          ? "ИИ и цифровые инновации для педагогов"
          : "Süni İntellekt və Rəqəmsal İnnovasiyalar"
        : lang === "en"
        ? "Free English Language Trainings"
        : lang === "ru"
        ? "Бесплатные тренинги по английскому"
        : "Ödənişsiz İngilis Dili Təlimləri",
      desc: isAiDay
        ? lang === "en"
          ? "Hands-on workshops using modern AI tools for creative presentations and smarter classroom teaching."
          : lang === "ru"
          ? "Практические занятия по применению ИИ-инструментов для креативных презентаций и интерактивных уроков."
          : "Müəllimlərimiz üçün müasir süni intellekt alətləri ilə kreativ təqdimat və interaktiv tədris sessiyaları."
        : lang === "en"
        ? "Interactive speaking and practical English sessions free for BDRNK students and faculty."
        : lang === "ru"
        ? "Интерактивные разговорные и практические уроки английского — бесплатно для студентов и педагогов."
        : "Kollecimizdə tələbə və müəllimlər üçün tam ödənişsiz, interaktiv canlı ingilis dili təlimləri.",
      pill: isAiDay ? "AI LAB · BDRNK" : "100% ÖDƏNİŞSİZ",
      image: isAiDay ? "suni_intellekt_qapaq_2026.jpg" : "ingilis_dili_qapaq_2026.jpg",
      fit: "contain",
      isNew: false,
      ctaLabel: ui.cta_training,
      action: () => {
        if (typeof window.switchWorkspaceTab === "function") {
          window.switchWorkspaceTab("lectures", { scrollToTop: true, updateUrl: true });
        }
      },
    });

    // 6. Textbook of the Day (rotates daily across all PDF books)
    if (libArr.length > 0) {
      const bIdx = (daySeed * 3) % libArr.length;
      const b = libArr[bIdx];
      const bookTitle = stripText(pickLoc(b, "title", lang));
      const bookAuthor = stripText(pickLoc(b, "author", lang));
      stories.push({
        uid: `book-${b.id || bIdx}-${daySeed}`,
        label: ui.lbl_book,
        meta: ui.pdf_badge,
        icon: b.icon || "📚",
        category: ui.cat_book,
        date: ui.daily_tag,
        title: bookTitle,
        desc: bookAuthor || ui.pdf_badge,
        pill: ui.pdf_badge,
        image: "",
        bookIcon: b.icon || "📘",
        cardTheme: "book",
        cardMetric: "PDF",
        cardSub:
          bookAuthor ||
          (lang === "en"
            ? "Digital Reading Room"
            : lang === "ru"
            ? "Читальный зал"
            : "Onlayn Oxu Zalı"),
        cardChips:
          lang === "en"
            ? ["📖 Reading Room", "⚡ Instant PDF", "⭐ Save to Shelf"]
            : lang === "ru"
            ? ["📖 Читальный зал", "⚡ Быстрый PDF", "⭐ На мою полку"]
            : ["📖 Oxu Zalı", "⚡ Sürətli PDF", "⭐ Rəfə əlavə et"],
        fit: "book",
        isNew: false,
        ctaLabel: ui.cta_book,
        action: () => {
          if (typeof window.openDocumentReader === "function" && b.url) {
            window.openDocumentReader(b.url, bookTitle, bookAuthor || ui.cat_book);
          } else if (typeof window.switchWorkspaceTab === "function") {
            window.switchWorkspaceTab("library", { scrollToTop: true, updateUrl: true });
          }
        },
      });
    }

    // 7. Archive News Highlight of the Day (rotates every 24h across news[1..24])
    if (newsArr.length > 2) {
      const poolSize = Math.min(24, newsArr.length - 1);
      const actualIdx = 1 + (daySeed % poolSize);
      const n = newsArr[actualIdx];
      stories.push({
        uid: `archive-${n.official_id || n.id || actualIdx}-${daySeed}`,
        label: ui.lbl_archive,
        meta: pickLoc(n, "date", lang) || ui.daily_tag,
        icon: "✨",
        category: ui.cat_archive,
        date: pickLoc(n, "date", lang),
        title: stripText(pickLoc(n, "title", lang)),
        desc: stripText(pickLoc(n, "desc", lang) || pickLoc(n, "full", lang)),
        pill: pickLoc(n, "tag", lang) || ui.cat_archive,
        image: n.image || "",
        fit: "cover",
        isNew: false,
        ctaLabel: ui.cta_news,
        action: () => {
          if (typeof window.openNewsReader === "function") {
            window.openNewsReader(actualIdx);
          } else if (typeof window.switchWorkspaceTab === "function") {
            window.switchWorkspaceTab("news", { scrollToTop: true, updateUrl: true });
          }
        },
      });
    }

    return stories;
  }

  let stories = [];
  let modalEl = null;
  let activeIdx = 0;
  let isOpen = false;
  let isPaused = false;
  let elapsedMs = 0;
  let lastFrameTs = 0;
  let rafId = 0;
  let prevOverflow = "";
  let touchStartX = 0;
  let lastTriggerEl = null;
  let lastStripSig = "";

  function ensureModal() {
    if (modalEl) return modalEl;
    const div = document.createElement("div");
    div.id = "bdrnk-stories-modal";
    div.className = "bs-modal";
    div.setAttribute("role", "dialog");
    div.setAttribute("aria-modal", "true");
    div.setAttribute("aria-hidden", "true");
    div.innerHTML = `
      <button type="button" class="bs-nav-arrow prev" data-bs-action="prev" aria-label="Previous">‹</button>
      <div class="bs-modal-stage" id="bs-modal-stage">
        <div class="bs-media-layer" id="bs-media-layer"></div>
        <div class="bs-scrim-top" aria-hidden="true"></div>
        <div class="bs-scrim-bottom" aria-hidden="true"></div>
        <div class="bs-tap-zone left" data-bs-action="prev" aria-hidden="true"></div>
        <div class="bs-tap-zone right" data-bs-action="next" aria-hidden="true"></div>
        <div class="bs-modal-top">
          <div class="bs-progress-row" id="bs-progress-row"></div>
          <div class="bs-modal-header">
            <div class="bs-modal-author">
              <div class="bs-modal-mini-avatar" id="bs-mini-avatar"></div>
              <div class="bs-modal-author-text">
                <span class="bs-modal-cat" id="bs-modal-cat"></span>
                <span class="bs-modal-date" id="bs-modal-date"></span>
              </div>
            </div>
            <div class="bs-modal-actions">
              <button type="button" class="bs-icon-btn" id="bs-pause-btn" data-bs-action="pause" aria-label="Pause">⏸</button>
              <button type="button" class="bs-icon-btn" id="bs-close-btn" data-bs-action="close" aria-label="Close">✕</button>
            </div>
          </div>
        </div>
        <div class="bs-modal-bottom">
          <span class="bs-modal-pill" id="bs-modal-pill"></span>
          <h3 class="bs-modal-title" id="bs-modal-title"></h3>
          <p class="bs-modal-desc" id="bs-modal-desc"></p>
          <div class="bs-modal-footer">
            <button type="button" class="bs-cta-btn" id="bs-cta-btn"></button>
            <span class="bs-modal-counter" id="bs-modal-counter"></span>
          </div>
        </div>
      </div>
      <button type="button" class="bs-nav-arrow next" data-bs-action="next" aria-label="Next">›</button>
    `;
    document.body.appendChild(div);
    modalEl = div;

    div.addEventListener("click", (e) => {
      if (e.target === div) {
        closeModal();
        return;
      }
      const actEl = e.target.closest("[data-bs-action]");
      if (!actEl) return;
      const act = actEl.getAttribute("data-bs-action");
      if (act === "close") closeModal();
      else if (act === "prev") goStep(-1);
      else if (act === "next") goStep(1);
      else if (act === "pause") togglePause();
    });

    const stage = div.querySelector("#bs-modal-stage");
    stage.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 52) {
        if (dx < 0) goStep(1);
        else goStep(-1);
      }
    }, { passive: true });

    div.querySelector("#bs-cta-btn").addEventListener("click", () => {
      const s = stories[activeIdx];
      closeModal();
      if (s && typeof s.action === "function") {
        setTimeout(() => s.action(), 60);
      }
    });

    return div;
  }

  function stopProgressLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTs = 0;
  }

  function startProgressLoop() {
    stopProgressLoop();
    if (!isOpen || isPaused || document.hidden) return;
    const step = (ts) => {
      if (!isOpen || isPaused || document.hidden) {
        rafId = 0;
        return;
      }
      if (!lastFrameTs) lastFrameTs = ts;
      const dt = Math.min(ts - lastFrameTs, 120);
      lastFrameTs = ts;
      elapsedMs += dt;
      const pct = Math.min(100, (elapsedMs / STORY_DURATION_MS) * 100);
      const fill = modalEl && modalEl.querySelector(`.bs-prog-fill[data-prog="${activeIdx}"]`);
      if (fill) fill.style.width = `${pct.toFixed(2)}%`;
      if (elapsedMs >= STORY_DURATION_MS) {
        if (activeIdx < stories.length - 1) {
          goStep(1);
        } else {
          closeModal();
        }
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }

  function markSeen(uid) {
    if (!uid) return;
    if (!seenIds.has(uid)) {
      seenIds.add(uid);
      saveSeen(currentDayKey, seenIds);
      const ring = document.querySelector(`.bs-item[data-uid="${CSS.escape(uid)}"] .bs-ring`);
      const item = document.querySelector(`.bs-item[data-uid="${CSS.escape(uid)}"]`);
      if (ring) ring.classList.add("is-seen");
      if (item) item.classList.add("is-seen");
    }
  }

  function renderModalSlide() {
    if (!modalEl || !stories[activeIdx]) return;
    const lang = getLang();
    const ui = UI_TEXT[lang];
    const s = stories[activeIdx];
    markSeen(s.uid);

    // Progress bars
    const progRow = modalEl.querySelector("#bs-progress-row");
    progRow.innerHTML = stories
      .map((_, i) => {
        const w = i < activeIdx ? "100%" : "0%";
        return `<div class="bs-prog-track"><div class="bs-prog-fill" data-prog="${i}" style="width:${w};"></div></div>`;
      })
      .join("");

    // Media layer
    const mediaLayer = modalEl.querySelector("#bs-media-layer");
    if (s.fit === "book" || !s.image) {
      const theme = s.cardTheme || "book";
      const chipsHtml = Array.isArray(s.cardChips) && s.cardChips.length
        ? `<div class="bs-media-card-chips">${s.cardChips.map((c) => `<span class="bs-media-card-chip">${escapeHtml(c)}</span>`).join("")}</div>`
        : "";
      mediaLayer.innerHTML = `
        <div class="bs-media-book-card is-theme-${escapeHtml(theme)}">
          <div class="bs-media-book-glow" aria-hidden="true"></div>
          <div class="bs-media-book-icon">${escapeHtml(s.bookIcon || s.icon || "📘")}</div>
          ${s.cardMetric ? `<div class="bs-media-book-metric">${escapeHtml(s.cardMetric)}</div>` : ""}
          ${s.cardSub ? `<div class="bs-media-book-sub">${escapeHtml(s.cardSub)}</div>` : ""}
          ${chipsHtml}
        </div>
      `;
    } else {
      const cls = s.fit === "contain" ? "bs-media-img is-contain" : "bs-media-img";
      mediaLayer.innerHTML = `<img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" class="${cls}" />`;
    }

    // Header mini avatar & texts
    const miniAvatar = modalEl.querySelector("#bs-mini-avatar");
    if (s.image) {
      miniAvatar.innerHTML = `<img src="${escapeHtml(s.image)}" alt="" />`;
    } else {
      miniAvatar.textContent = s.icon || "✨";
    }

    modalEl.querySelector("#bs-modal-cat").textContent = s.category;
    modalEl.querySelector("#bs-modal-date").textContent = s.date || "";
    modalEl.querySelector("#bs-modal-pill").textContent = s.pill;
    modalEl.querySelector("#bs-modal-title").textContent = s.title;
    modalEl.querySelector("#bs-modal-desc").textContent = s.desc;
    modalEl.querySelector("#bs-cta-btn").textContent = s.ctaLabel;
    modalEl.querySelector("#bs-modal-counter").textContent = `${activeIdx + 1} / ${stories.length}`;

    const pauseBtn = modalEl.querySelector("#bs-pause-btn");
    pauseBtn.textContent = isPaused ? "▶" : "⏸";
    pauseBtn.setAttribute("aria-label", isPaused ? ui.aria_play : ui.aria_pause);
    modalEl.querySelector("#bs-close-btn").setAttribute("aria-label", ui.aria_close);
    modalEl.querySelector(".bs-nav-arrow.prev").setAttribute("aria-label", ui.aria_prev);
    modalEl.querySelector(".bs-nav-arrow.next").setAttribute("aria-label", ui.aria_next);

    elapsedMs = 0;
    startProgressLoop();
  }

  function openModal(idx) {
    if (!stories.length) return;
    ensureModal();
    activeIdx = Math.max(0, Math.min(idx, stories.length - 1));
    lastTriggerEl = document.activeElement && typeof document.activeElement.focus === "function"
      ? document.activeElement
      : null;
    isPaused = false;
    isOpen = true;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    renderModalSlide();
  }

  function closeModal() {
    if (!modalEl || !isOpen) return;
    isOpen = false;
    stopProgressLoop();
    if (document.activeElement && modalEl.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = prevOverflow || "";
    if (lastTriggerEl && document.body.contains(lastTriggerEl)) {
      try { lastTriggerEl.focus({ preventScroll: true }); } catch (_) {}
    }
    lastTriggerEl = null;
  }

  function goStep(delta) {
    if (!stories.length) return;
    const next = activeIdx + delta;
    if (next < 0) activeIdx = 0;
    else if (next >= stories.length) activeIdx = stories.length - 1;
    else activeIdx = next;
    renderModalSlide();
  }

  function togglePause() {
    if (!isOpen) return;
    isPaused = !isPaused;
    const ui = UI_TEXT[getLang()];
    const pauseBtn = modalEl && modalEl.querySelector("#bs-pause-btn");
    if (pauseBtn) {
      pauseBtn.textContent = isPaused ? "▶" : "⏸";
      pauseBtn.setAttribute("aria-label", isPaused ? ui.aria_play : ui.aria_pause);
    }
    if (isPaused) stopProgressLoop();
    else startProgressLoop();
  }

  function renderStrip() {
    const mount = document.getElementById("bdrnk-stories-mount");
    if (!mount) return;
    const lang = getLang();
    const ui = UI_TEXT[lang];
    const timeInfo = getBakuTimeParts();
    if (timeInfo.dayKey !== currentDayKey) {
      currentDayKey = timeInfo.dayKey;
      seenIds = loadSeen(currentDayKey);
    }

    const nextStories = buildStories(lang, timeInfo.daySeed);
    if (!nextStories.length) {
      lastStripSig = "";
      mount.innerHTML = "";
      return;
    }

    const nextSig = `${lang}|${currentDayKey}|${nextStories.map((s) => `${s.uid}:${s.title}`).join("||")}`;
    if (nextSig === lastStripSig && mount.children.length > 0) {
      return;
    }
    lastStripSig = nextSig;
    stories = nextStories;

    mount.innerHTML = `
      <section class="bdrnk-stories-band" aria-label="${escapeHtml(ui.aria_strip)}">
        <div class="bdrnk-stories-inner">
          <div class="bs-head-row">
            <div class="bs-head-left">
              <span class="bs-eyebrow-pill">
                <span class="bs-live-dot" aria-hidden="true"></span>
                <span>${escapeHtml(ui.eyebrow)}</span>
              </span>
              <h3 class="bs-head-title">${escapeHtml(ui.heading)}</h3>
            </div>
            <span class="bs-countdown-pill" title="${escapeHtml(ui.refresh_label)}">
              <span aria-hidden="true">🔄</span>
              <span>${escapeHtml(ui.refresh_label)}</span>
              <span class="bs-countdown-time" id="bs-countdown-clock">${formatCountdown(timeInfo.secondsLeft)}</span>
            </span>
          </div>
          <div class="bs-track" role="list">
            ${stories
              .map((s, idx) => {
                const isSeen = seenIds.has(s.uid);
                const imgHtml = s.image
                  ? `<img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" class="bs-avatar-img${s.fit === "contain" ? " is-contain" : ""}" loading="lazy" />`
                  : `<span class="bs-avatar-fallback" aria-hidden="true">${escapeHtml(s.icon || "📘")}</span>`;
                return `
                  <button type="button" class="bs-item${isSeen ? " is-seen" : ""}" data-uid="${escapeHtml(s.uid)}" data-idx="${idx}" role="listitem" aria-label="${escapeHtml(s.category + ": " + s.title)}">
                    <span class="bs-ring-wrap">
                      ${s.isNew ? `<span class="bs-new-tag">${escapeHtml(ui.new_badge)}</span>` : ""}
                      <span class="bs-ring${isSeen ? " is-seen" : ""}" aria-hidden="true"></span>
                      <span class="bs-avatar-inner"${!s.image && s.cardTheme ? ` data-card-theme="${escapeHtml(s.cardTheme)}"` : ""}>${imgHtml}</span>
                      <span class="bs-cat-badge" aria-hidden="true">${escapeHtml(s.icon)}</span>
                    </span>
                    <span class="bs-label">${escapeHtml(s.label)}</span>
                    <span class="bs-sub-meta">${escapeHtml(s.meta || "")}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>
    `;

    mount.querySelectorAll(".bs-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx")) || 0;
        openModal(idx);
      });
    });

    if (isOpen) {
      if (activeIdx >= stories.length) activeIdx = 0;
      renderModalSlide();
    }
  }

  function startCountdownClock() {
    setInterval(() => {
      const info = getBakuTimeParts();
      if (info.dayKey !== currentDayKey) {
        currentDayKey = info.dayKey;
        seenIds = loadSeen(currentDayKey);
        renderStrip();
        return;
      }
      const clockEl = document.getElementById("bs-countdown-clock");
      if (clockEl) {
        clockEl.textContent = formatCountdown(info.secondsLeft);
      }
    }, 1000);
  }

  function onKeydown(e) {
    if (!isOpen) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowRight") goStep(1);
    else if (e.key === "ArrowLeft") goStep(-1);
    else if (e.key === " ") {
      e.preventDefault();
      togglePause();
    }
  }

  function init() {
    renderStrip();
    startCountdownClock();
    document.addEventListener("languageChanged", renderStrip);
    document.addEventListener("bdrnk:cms-updated", renderStrip);
    document.addEventListener("keydown", onKeydown);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopProgressLoop();
      else if (isOpen && !isPaused) startProgressLoop();
    });
    // Retry once if script.js data globals populated slightly later
    setTimeout(() => {
      if (stories.length < 5) renderStrip();
    }, 400);
  }

  window.bdrnkStories = {
    refresh: renderStrip,
    open: openModal,
    close: closeModal,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
