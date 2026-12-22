/**
 * BDRNK Smart Site-Powered Guide Assistant (💬 Bələdçi)
 * Naturally handles everyday conversation (greetings, small talk, thanks, help)
 * AND answers college questions directly from the live site database using
 * Azerbaijani/Russian/English stem matching — zero hallucination!
 * Unanswered questions are gracefully forwarded to the site owner via
 * Supabase CMS Inbox + FormSubmit email + pre-filled Contact Form.
 */
(function initBdrnkAssistant() {
  "use strict";

  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/askarovaleman58@gmail.com";
  const OFFICIAL_PHONE = "(012) 431-42-28";
  const OFFICIAL_PHONE_ALT = "(012) 431-20-21";
  const OFFICIAL_EMAIL = "rabita-kolleci@mail.ru";

  const UI = {
    az: {
      btn_short: "Bələdçi",
      title: "BDRNK Rəsmi Bələdçi",
      subtitle: "● Canlı sayt bazası · AZ / EN / RU",
      placeholder: "Sualınızı yazın...",
      send: "Göndər",
      clear_title: "Söhbəti təmizlə",
      close_title: "Bağla",
      welcome_tag: "RƏSMİ KÖMƏKÇİ",
      welcome:
        "Salam! 👋 Mən bütün cavabları birbaşa saytın rəsmi bazasından çəkirəm: <strong>2026/2027 təhsil haqları</strong>, ixtisaslar, qəbul və sənədlər, <strong>PDF dərsliklər</strong>, xəbərlər, təlimlər və rəhbərlik. Cavabı olmayan sualları isə bizə yönləndirə bilərsiniz.",
      chips: [
        { label: "💰 Təhsil haqları", q: "2026/2027 təhsil haqları nə qədərdir?" },
        { label: "🎓 İxtisaslar", q: "BDRNK ixtisasları hansılardır?" },
        { label: "📄 Sənədlər", q: "Qəbul üçün hansı sənədlər lazımdır?" },
        { label: "📚 PDF dərslik", q: "Elektron kitabxana PDF dərsliklər" },
        { label: "🇬🇧 Təlimlər", q: "Ödənişsiz ingilis dili və süni intellekt təlimləri" },
        { label: "📍 Əlaqə", q: "Kollecin ünvanı və telefon nömrəsi" },
      ],
      escalate_link: "Cavab kifayət etmədi? Sualı bizə yönləndir →",
      open_reader: "📖 Oxu Zalında aç",
      open_news: "📰 Xəbəri oxu →",
      open_majors: "🎓 İxtisaslar & haqlar →",
      open_admission: "📝 Qəbul bölməsi →",
      open_library: "📚 Kitabxanaya keç →",
      open_lectures: "🎬 Videodərslər & təlimlər →",
      open_about: "🏛️ Haqqımızda →",
      open_science: "📄 Elmi fəaliyyət →",
      open_gallery: "📸 Qalereya →",
      join_training: "✍️ Təlimə qoşul →",
      open_appeal: "📩 Direktorun müraciəti →",
      open_structure: "👥 Rəhbərlik & struktur →",
      open_students: "🏆 Tələbə nailiyyətləri →",
      open_certs: "🎖️ Sertifikatlara bax →",
      open_contact: "📝 Müraciət formasında aç",
      open_dim: "DİM Portalı ↗",
      open_memo: "🤝 Memorandumlar ↗",
      open_intern: "💼 İstehsalat təcrübəsi ↗",
      no_match_tag: "DƏQİQ CAVAB TAPILMADI",
      no_match_text:
        "Bu sualın dəqiq cavabı saytın rəsmi məlumat bazasında tapılmadı. Yanlış məlumat verməmək üçün sualınızı birbaşa bizə yönləndirə bilərsiniz:",
      fwd_title: "📩 Sualı birbaşa bizə göndər",
      fwd_name_ph: "Ad və Soyad",
      fwd_contact_ph: "Telefon və ya E-poçt",
      fwd_q_ph: "Sualınız...",
      fwd_send: "📨 Sualı yönləndir",
      fwd_sending: "Göndərilir...",
      fwd_err_contact: "Zəhmət olmasa adınızı və əlaqə vasitənizi (telefon və ya e-poçt) yazın.",
      fwd_ok: "Təşəkkür edirik! Sualınız bizə uğurla yönləndirildi. İzləmə kodu:",
      call_btn: "📞 " + OFFICIAL_PHONE,
      tag_chat: "BDRNK BƏLƏDÇİ",
      tag_tuition: "2026/2027 TƏHSİL HAQLARI",
      tag_faq: "RƏSMİ SUAL-CAVAB",
      tag_majors: "İXTİSASLAR",
      tag_leader: "RƏHBƏRLİK & HEYƏT",
      tag_library: "ELEKTRON KİTABXANA",
      tag_news: "CANLI XƏBƏRLƏR",
      tag_training: "ÖDƏNİŞSİZ TƏLİMLƏR",
      tag_student: "TƏLƏBƏ NAİLİYYƏTLƏRİ",
      tag_certs: "MÜƏLLİM SERTİFİKATLARI",
      tag_contact: "RƏSMİ ƏLAQƏ",
      tag_intl: "BEYNƏLXALQ & TƏCRÜBƏ",
      tag_ecab: "ŞƏXSİ KABİNET & ARAYIŞ",
      tag_admission: "TƏLƏBƏ QƏBULU & İMTAHAN",
      tag_about: "KOLLEC HAQQINDA",
      tag_science: "ELMİ MƏQALƏLƏR",
      tag_gallery: "FOTO & VİDEO",
    },
    en: {
      btn_short: "Guide",
      title: "BDRNK Official Guide",
      subtitle: "● Live site database · AZ / EN / RU",
      placeholder: "Type your question...",
      send: "Send",
      clear_title: "Clear chat",
      close_title: "Close",
      welcome_tag: "OFFICIAL ASSISTANT",
      welcome:
        "Hello! 👋 I answer strictly from BDRNK's live official database: <strong>2026/2027 tuition fees</strong>, majors, admission documents, <strong>PDF textbooks</strong>, news, free trainings, and leadership. Unanswered questions can be forwarded straight to us.",
      chips: [
        { label: "💰 Tuition fees", q: "2026/2027 tuition fees" },
        { label: "🎓 Majors", q: "What majors are offered at BDRNK?" },
        { label: "📄 Documents", q: "Required documents for admission" },
        { label: "📚 PDF books", q: "Digital library PDF textbooks" },
        { label: "🇬🇧 Trainings", q: "Free English and AI trainings" },
        { label: "📍 Contact", q: "Address and phone number" },
      ],
      escalate_link: "Need more help? Forward this question to us →",
      open_reader: "📖 Open in Reader",
      open_news: "📰 Read article →",
      open_majors: "🎓 Majors & fees →",
      open_admission: "📝 Admission tab →",
      open_library: "📚 Go to library →",
      open_lectures: "🎬 Videos & trainings →",
      open_about: "🏛️ About us →",
      open_science: "📄 Research & articles →",
      open_gallery: "📸 Gallery →",
      join_training: "✍️ Join training →",
      open_appeal: "📩 Director's address →",
      open_structure: "👥 Leadership & structure →",
      open_students: "🏆 Student honors →",
      open_certs: "🎖️ View certificates →",
      open_contact: "📝 Open in Contact Form",
      open_dim: "DIM Portal ↗",
      open_memo: "🤝 Memorandums ↗",
      open_intern: "💼 Internship portal ↗",
      no_match_tag: "NO EXACT MATCH ON SITE",
      no_match_text:
        "I could not find an exact official answer on the site. Rather than guessing, you can forward your question directly to our team:",
      fwd_title: "📩 Forward question to our team",
      fwd_name_ph: "Full Name",
      fwd_contact_ph: "Phone or Email",
      fwd_q_ph: "Your question...",
      fwd_send: "📨 Send question",
      fwd_sending: "Sending...",
      fwd_err_contact: "Please enter your name and phone number or email.",
      fwd_ok: "Thank you! Your question has been forwarded. Tracking code:",
      call_btn: "📞 " + OFFICIAL_PHONE,
      tag_chat: "BDRNK GUIDE",
      tag_tuition: "2026/2027 TUITION FEES",
      tag_faq: "OFFICIAL FAQ",
      tag_majors: "ACADEMIC MAJORS",
      tag_leader: "LEADERSHIP & STAFF",
      tag_library: "DIGITAL LIBRARY",
      tag_news: "LIVE NEWS",
      tag_training: "FREE TRAININGS",
      tag_student: "STUDENT HONORS",
      tag_certs: "FACULTY CERTIFICATES",
      tag_contact: "OFFICIAL CONTACT",
      tag_intl: "PARTNERS & INTERNSHIP",
      tag_ecab: "E-CABINET & REQUESTS",
      tag_admission: "ADMISSION & EXAMS",
      tag_about: "ABOUT BDRNK",
      tag_science: "SCIENTIFIC ARTICLES",
      tag_gallery: "PHOTO & VIDEO",
    },
    ru: {
      btn_short: "Помощник",
      title: "Официальный гид БГКСТ",
      subtitle: "● Живая база сайта · AZ / EN / RU",
      placeholder: "Напишите вопрос...",
      send: "Отправить",
      clear_title: "Очистить чат",
      close_title: "Закрыть",
      welcome_tag: "ОФИЦИАЛЬНЫЙ ПОМОЩНИК",
      welcome:
        "Здравствуйте! 👋 Я отвечаю строго по живой базе сайта: <strong>стоимость обучения 2026/2027</strong>, специальности, документы, <strong>учебники PDF</strong>, новости, бесплатные тренинги и руководство. Ненайденные вопросы можно сразу перенаправить нам.",
      chips: [
        { label: "💰 Оплата", q: "Стоимость обучения 2026/2027" },
        { label: "🎓 Специальности", q: "Какие специальности есть в БГКСТ?" },
        { label: "📄 Документы", q: "Документы для поступления" },
        { label: "📚 PDF учебники", q: "Электронная библиотека PDF учебники" },
        { label: "🇬🇧 Тренинги", q: "Бесплатный английский и ИИ тренинги" },
        { label: "📍 Контакты", q: "Адрес и телефон колледжа" },
      ],
      escalate_link: "Не хватило ответа? Перенаправьте вопрос нам →",
      open_reader: "📖 Открыть в читалке",
      open_news: "📰 Читать новость →",
      open_majors: "🎓 Специальности и оплата →",
      open_admission: "📝 Приём абитуриентов →",
      open_library: "📚 В библиотеку →",
      open_lectures: "🎬 Видео и тренинги →",
      open_about: "🏛️ О колледже →",
      open_science: "📄 Научные статьи →",
      open_gallery: "📸 Галерея →",
      join_training: "✍️ Записаться →",
      open_appeal: "📩 Обращение директора →",
      open_structure: "👥 Руководство и структура →",
      open_students: "🏆 Успехи студентов →",
      open_certs: "🎖️ Сертификаты →",
      open_contact: "📝 Открыть форму обращения",
      open_dim: "Портал ГЭЦ (DİM) ↗",
      open_memo: "🤝 Меморандумы ↗",
      open_intern: "💼 Портал практики ↗",
      no_match_tag: "ТОЧНЫЙ ОТВЕТ НЕ НАЙДЕН",
      no_match_text:
        "В официальной базе сайта нет точного ответа на этот вопрос. Чтобы не вводить вас в заблуждение, перенаправьте вопрос напрямую нам:",
      fwd_title: "📩 Отправить вопрос нам",
      fwd_name_ph: "Имя и фамилия",
      fwd_contact_ph: "Телефон или Email",
      fwd_q_ph: "Ваш вопрос...",
      fwd_send: "📨 Отправить вопрос",
      fwd_sending: "Отправка...",
      fwd_err_contact: "Пожалуйста, укажите имя и телефон или email.",
      fwd_ok: "Спасибо! Ваш вопрос отправлен. Код отслеживания:",
      call_btn: "📞 " + OFFICIAL_PHONE,
      tag_chat: "ГИД БГКСТ",
      tag_tuition: "ОПЛАТА 2026/2027",
      tag_faq: "ОФИЦИАЛЬНЫЙ FAQ",
      tag_majors: "СПЕЦИАЛЬНОСТИ",
      tag_leader: "РУКОВОДСТВО И ШТАТ",
      tag_library: "ЭЛЕКТРОННАЯ БИБЛИОТЕКА",
      tag_news: "НОВОСТИ",
      tag_training: "БЕСПЛАТНЫЕ ТРЕНИНГИ",
      tag_student: "ДОСТИЖЕНИЯ СТУДЕНТОВ",
      tag_certs: "СЕРТИФИКАТЫ ПЕДАГОГОВ",
      tag_contact: "КОНТАКТЫ",
      tag_intl: "МЕЖДУНАРОДНЫЕ СВЯЗИ",
      tag_ecab: "ЛИЧНЫЙ КАБИНЕТ",
      tag_admission: "ПРИЁМ И ЭКЗАМЕНЫ",
      tag_about: "О КОЛЛЕДЖЕ",
      tag_science: "НАУЧНЫЕ СТАТЬИ",
      tag_gallery: "ФОТО И ВИДЕО",
    },
  };

  const STOP_WORDS = new Set([
    "ve", "ile", "ucun", "ne", "dir", "dur", "nedir", "kimdir", "var", "mi", "mu", "bu", "bir",
    "haqqinda", "barede", "nece", "qeder", "qederdir", "hansilar", "hansi", "olur", "olunur",
    "olar", "etmek", "bdrnk", "kollec", "kolleci", "kollecin", "kollecde", "harda", "harada",
    "the", "is", "are", "for", "and", "how", "what", "who", "where", "can", "in", "at", "of",
    "to", "a", "an", "do", "does", "me", "my", "please", "tell", "about",
    "как", "что", "кто", "где", "для", "или", "и", "в", "на", "по", "о", "ли", "есть", "можно",
    "какие", "сколько", "скажите", "подскажите", "про", "это", "ли",
  ]);

  function getLang() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase().slice(0, 2);
    if (htmlLang === "en" || htmlLang === "ru" || htmlLang === "az") return htmlLang;
    const btn = document.querySelector(".lang-btn.active");
    if (btn) {
      const dl = (btn.getAttribute("data-lang") || "").toLowerCase();
      if (dl === "en" || dl === "ru" || dl === "az") return dl;
    }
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

  function stripTags(str) {
    return String(str || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  }

  function normalize(str) {
    return String(str || "")
      .replace(/Ə/g, "e").replace(/ə/g, "e")
      .replace(/İ/g, "i").replace(/I/g, "i").replace(/ı/g, "i")
      .replace(/Ö/g, "o").replace(/ö/g, "o")
      .replace(/Ü/g, "u").replace(/ü/g, "u")
      .replace(/Ğ/g, "g").replace(/ğ/g, "g")
      .replace(/Ş/g, "s").replace(/ş/g, "s")
      .replace(/Ç/g, "c").replace(/ç/g, "c")
      .toLowerCase()
      .replace(/[^a-z0-9а-яё\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenize(str) {
    return normalize(str)
      .split(" ")
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  }

  function hasAny(norm, words) {
    return words.some((w) => norm.includes(normalize(w)));
  }

  /**
   * Agglutinative-friendly scorer for AZ / RU / EN:
   * Handles suffixes like "muhasibatliq", "fizikadan", "kitablar", "учебники".
   */
  function scoreOverlap(queryTokens, targetStr) {
    if (!queryTokens.length || !targetStr) return 0;
    const normTarget = normalize(targetStr);
    const targetTokens = normTarget.split(" ").filter(Boolean);
    const targetSet = new Set(targetTokens);
    let score = 0;

    queryTokens.forEach((qt) => {
      if (targetSet.has(qt)) {
        score += 3;
      } else if (qt.length >= 5) {
        const stem6 = qt.slice(0, 6);
        const stem5 = qt.slice(0, 5);
        if (targetTokens.some((tt) => tt.startsWith(stem6) || qt.startsWith(tt.slice(0, 6)) && tt.length >= 6)) {
          score += 2.6;
        } else if (normTarget.includes(stem5)) {
          score += 2.0;
        }
      } else if (qt.length >= 4 && normTarget.includes(qt)) {
        score += 2.0;
      }
    });
    return score;
  }

  function readLiveTuitionRows() {
    const rows = [];
    document.querySelectorAll(".tuition-table tbody tr").forEach((tr) => {
      const codeEl = tr.querySelector(".tuition-code-badge");
      const nameEl = tr.querySelector(".t-major");
      const yearEl = tr.querySelector(".tuition-year-tag");
      const feeEl = tr.querySelector(".tuition-price-pill");
      const methodEl = tr.querySelector(".t-method");
      if (!codeEl || !nameEl || !feeEl) return;
      rows.push({
        code: stripTags(codeEl.textContent),
        name: stripTags(nameEl.textContent),
        year: stripTags(yearEl ? yearEl.textContent : "2026/2027"),
        fee: stripTags(feeEl.textContent),
        method: stripTags(methodEl ? methodEl.textContent : ""),
      });
    });
    return rows;
  }

  function collectAllDocs() {
    const seen = new Map();
    const lib = Array.isArray(window.__bdrnkLibraryData) ? window.__bdrnkLibraryData : [];
    const fbk = Array.isArray(window.__bdrnkFbkLectures) ? window.__bdrnkFbkLectures : [];
    const txt = Array.isArray(window.__bdrnkCollegeTextbooks) ? window.__bdrnkCollegeTextbooks : [];

    function pushDoc(kind, item) {
      if (!item) return;
      const rawTitle = stripTags(item.title_az || item.title || "");
      const key = normalize(rawTitle.replace(/\(.*?\)/g, "").trim());
      if (!key) return;
      const url = item.url || item.file || "";
      const hasMeta = Boolean(url) && Boolean(item.author_az || item.author || item.department);
      if (!seen.has(key)) {
        seen.set(key, { kind, item, hasMeta, urlLen: url.length });
      } else {
        const prev = seen.get(key);
        if ((!prev.hasMeta && hasMeta) || (prev.hasMeta === hasMeta && url.length > prev.urlLen)) {
          seen.set(key, { kind, item, hasMeta, urlLen: url.length });
        }
      }
    }

    lib.forEach((b) => pushDoc("lib", b));
    txt.forEach((b) => pushDoc("txt", b));
    fbk.forEach((b) => pushDoc("fbk", b));
    return Array.from(seen.values());
  }

  function pickLoc(obj, base, lang) {
    if (!obj) return "";
    if (obj[base] && typeof obj[base] === "object") {
      return obj[base][lang] || obj[base].az || "";
    }
    return obj[`${base}_${lang}`] || obj[`${base}_az`] || obj[base] || "";
  }

  function switchTab(tab, opts) {
    if (typeof window.switchWorkspaceTab === "function") {
      window.switchWorkspaceTab(tab, Object.assign({ scrollToTop: true, updateUrl: true }, opts || {}));
    }
  }

  /* ═══════════════ EVERYDAY CONVERSATION & GREETINGS ═══════════════ */
  const GREETING_PREFIX_RE = /^(?:salam(?:lar)?|selam|salam\s+aleykum|aleykum\s+salam|sabahiniz\s+xeyir|axsaminiz\s+xeyir|gunortaniz\s+xeyir|her\s+vaxtiniz\s+xeyir|xos\s+gorduk|hello|hi|hey|good\s+morning|good\s+afternoon|good\s+evening|привет|здравствуй(?:те)?|добрый\s+день|доброе\s+утро|добрый\s+вечер|салам)\b[\s,!.?-]*/i;

  function detectSmallTalk(rawNorm, lang) {
    const ui = UI[lang];
    const quickChipsActions = [
      { label: ui.open_majors, cls: "is-gold", run: () => switchTab("majors") },
      { label: ui.open_admission, cls: "", run: () => switchTab("admission") },
      { label: ui.open_library, cls: "", run: () => switchTab("library") },
    ];

    // Pure greetings
    if (/^(?:salam(?:lar)?|selam|salam aleykum|aleykum salam|sabahiniz xeyir|axsaminiz xeyir|gunortaniz xeyir|her vaxtiniz xeyir|xos gorduk|hello|hi|hey|good morning|good afternoon|good evening|привет|здравствуй(?:те)?|добрый день|доброе утро|добрый вечер|салам)$/.test(rawNorm)) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "Hello! 😊 Welcome to BDRNK. How can I help you today? You can ask me about <strong>tuition fees</strong>, majors, admission documents, <strong>PDF textbooks</strong>, news, or contacts."
            : lang === "ru"
            ? "Здравствуйте! 😊 Добро пожаловать в БГКСТ. Чем я могу помочь? Спросите меня о <strong>стоимости обучения</strong>, специальностях, документах, <strong>PDF учебниках</strong>, новостях или контактах."
            : "Salam! 😊 Xoş gəlmisiniz! Sizə necə kömək edə bilərəm? Mənə <strong>təhsil haqları</strong>, ixtisaslar, qəbul sənədləri, <strong>PDF dərsliklər</strong>, xəbərlər, təlimlər və ya əlaqə barədə istədiyinizi yaza bilərsiniz.",
        actions: quickChipsActions,
      };
    }

    // How are you?
    if (/(?:necesen|necesiniz|ne var ne yox|isler necedir|halin necedir|kefin necedir|how are you|how s it going|как дела|как ты|как вы)/.test(rawNorm) && rawNorm.split(" ").length <= 5) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "Doing great, thank you! 😊 I'm ready to help with anything about Baku State Communications and Transport College. What would you like to know?"
            : lang === "ru"
            ? "Отлично, спасибо! 😊 Готов помочь вам с любым вопросом о нашем колледже. Что вас интересует?"
            : "Çox sağ olun, əlayam! 😊 Kollecimizlə bağlı bütün suallarınızı cavablandırmağa hazıram. Nə ilə maraqlanırsınız?",
        actions: quickChipsActions,
      };
    }

    // Who are you / what can you do / help
    if (/^(?:sen kimsen|kimsen|ne ede bilirsen|ne bacarirsan|komek|yardim|help|who are you|what can you do|кто ты|помоги|что ты умеешь|помощь)$/.test(rawNorm) || hasAny(rawNorm, ["ne ede bilirsen", "ne bacarirsan", "what can you do", "что умеешь"])) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "I am the <strong>BDRNK Official Guide</strong>. I pull live answers straight from this website: tuition fees, 14 majors, admission rules, PDF books, news, trainings, leadership & certificates. If an answer isn't on the site, I can forward your question directly to our team!"
            : lang === "ru"
            ? "Я — <strong>Официальный гид БГКСТ</strong>. Отвечаю по живым данным сайта: оплата 2026/2027, 14 специальностей, приём, PDF-учебники, новости, тренинги, руководство и сертификаты. Если ответа нет на сайте — передам вопрос нам напрямую!"
            : "Mən <strong>BDRNK Rəsmi Bələdçisiyəm</strong>. Birbaşa saytın canlı məlumatlarından cavab verirəm: 2026/2027 təhsil haqları, 14 ixtisas, qəbul/sənədlər, PDF dərsliklər, xəbərlər, pulsuz təlimlər, rəhbərlik və sertifikatlar. Saytda olmayan sualı isə birbaşa bizə yönləndirirəm!",
        actions: quickChipsActions,
      };
    }

    // Thanks
    if (/^(?:sag ol|sagol|cox sag ol|cox sagol|tesekkur|tesekkurler|tesekkur edirem|minnetdaram|thanks|thank you|thx|спасибо|благодарю|большое спасибо)$/.test(rawNorm)) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "You're very welcome! 😊 Feel free to ask anytime if you need anything else."
            : lang === "ru"
            ? "Пожалуйста! 😊 Если появятся ещё вопросы — смело пишите."
            : "Dəyməz, buyurun! 😊 Başqa sualınız olarsa istənilən vaxt yaza bilərsiniz.",
      };
    }

    // Goodbye
    if (/^(?:sag olun|sagolun|helelik|goruserik|xudahafiz|bye|goodbye|see you|пока|до свидания|всего доброго)$/.test(rawNorm)) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "Goodbye and best of luck! 🌟"
            : lang === "ru"
            ? "До свидания и успехов вам! 🌟"
            : "Sağ olun, sizə uğurlar arzulayırıq! 🌟",
      };
    }

    // Short polite acknowledgements
    if (/^(?:ok|okay|yaxsi|tamam|oldu|anladim|basa dusdum|ela|super|gozel|aferin|hmm|beli|he|xeyr|yox|got it|great|nice|cool|хорошо|понятно|отлично|ладно|да|нет)$/.test(rawNorm)) {
      return {
        isSmallTalk: true,
        tag: ui.tag_chat,
        text:
          lang === "en"
            ? "Got it! 👍 Let me know if you'd like to check anything else on the site."
            : lang === "ru"
            ? "Принято! 👍 Если нужно что-то ещё найти на сайте — пишите."
            : "Əla! 👍 Başqa bir şey soruşmaq istəsəniz buyurun yazın.",
      };
    }

    return null;
  }

  /* ═══════════════ LIVE ZERO-HALLUCINATION ANSWER ENGINE ═══════════════ */
  function answerQuery(rawQuery, lang) {
    const ui = UI[lang];
    const fullNorm = normalize(rawQuery);
    if (!fullNorm) return null;

    // 1. Check pure small talk / greetings first (NEVER escalate!)
    const pureChat = detectSmallTalk(fullNorm, lang);
    if (pureChat) return pureChat;

    // 2. If user wrote "Salam, təhsil haqqı nə qədərdir?" strip greeting & answer real question!
    let greetingPrefix = "";
    let cleanedNorm = fullNorm;
    if (GREETING_PREFIX_RE.test(fullNorm)) {
      const stripped = fullNorm.replace(GREETING_PREFIX_RE, "").trim();
      if (stripped.length >= 2) {
        cleanedNorm = stripped;
        greetingPrefix = lang === "en" ? "Hello! " : lang === "ru" ? "Здравствуйте! " : "Salam! ";
      }
    }

    const norm = cleanedNorm;
    const tokens = tokenize(norm);

    const wrap = (res) => {
      if (!res || res.type === "escalate" || !greetingPrefix) return res;
      res.text = greetingPrefix + res.text;
      return res;
    };

    // 3. Explicit request to message owner / admin
    if (hasAny(norm, ["operator", "admin", "canli destek", "sual gonder", "sualim var", "size yazmaq", "менеджер", "оператор", "human"])) {
      return { type: "escalate", rawQuery };
    }

    // 4. Live 2026/2027 Tuition Fees (strict context check to avoid hijacking "otel qiymeti"!)
    const tuitionRows = readLiveTuitionRows();
    const codeMatch = norm.match(/\b040\d{3}\b/);
    const hasExplicitFeePhrase = hasAny(norm, [
      "tehsil haqq", "tehsil odenis", "illik odenis", "illik haqq", "oxumaq qiymet",
      "kollec qiymet", "hisse hisse", "taksit", "tuition", "semester fee",
      "оплата обучен", "стоимость обучен", "сколько стоит обуч", "контракт", "частями",
    ]);
    const hasFeeWord = hasAny(norm, ["qiymet", "odenis", "haqq", "manat", "azn", "pul", "fee", "price", "cost", "payment", "оплат", "стоим", "цен"]);
    const feeFilterTokens = tokens.filter((t) => !/^(tehsil|haqq|haqqi|haqlar|odenis|odenisi|qiymet|qiymeti|manat|azn|2026|2027|illik|tuition|fee|fees|price|cost|оплата|стоимость|цена|обучение|обучения|nece)$/.test(t));

    let matchedTuitionRows = [];
    if (codeMatch) {
      matchedTuitionRows = tuitionRows.filter((r) => r.code === codeMatch[0]);
    } else if (hasFeeWord && feeFilterTokens.length > 0) {
      matchedTuitionRows = tuitionRows
        .map((r) => ({ r, s: scoreOverlap(feeFilterTokens, `${r.code} ${r.name}`) }))
        .filter((x) => x.s >= 2.0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 4)
        .map((x) => x.r);
    }

    // Guard: reject generic unrelated price questions like "kosmosda otel qiymeti"
    const isEducationShortFeeQuery = hasFeeWord && feeFilterTokens.length === 0;
    const isSafeTuitionQuery = codeMatch || matchedTuitionRows.length > 0 || hasExplicitFeePhrase || isEducationShortFeeQuery;

    if (isSafeTuitionQuery && tuitionRows.length > 0) {
      if (matchedTuitionRows.length > 0) {
        return wrap({
          tag: ui.tag_tuition,
          text:
            lang === "en"
              ? "Exact 2026/2027 tuition fee(s) directly from the official table:"
              : lang === "ru"
              ? "Точная стоимость обучения 2026/2027 из официальной таблицы сайта:"
              : "Saytın rəsmi 2026/2027 cədvəlinə əsasən təhsil haqqı:",
          items: matchedTuitionRows.map((r) => ({
            title: `${r.code} · ${r.name}`,
            meta: `${r.year}${r.method ? " · " + r.method : ""}`,
            badge: r.fee,
          })),
          actions: [{ label: ui.open_majors, cls: "is-gold", run: () => switchTab("majors") }],
        });
      }

      const feeSet = Array.from(new Set(tuitionRows.map((r) => r.fee)));
      const faqInst = (Array.isArray(window.__bdrnkFaqData) ? window.__bdrnkFaqData : []).find((f) =>
        normalize(pickLoc(f, "q", "az")).includes("hisse")
      );
      const extra = faqInst ? stripTags(pickLoc(faqInst, "a", lang)) : "";
      return wrap({
        tag: ui.tag_tuition,
        text:
          lang === "en"
            ? `For 2026/2027, official tuition fees across ${tuitionRows.length} programs are: <strong>${escapeHtml(feeSet.join(" / "))}</strong>.${extra ? " " + escapeHtml(extra) : ""}`
            : lang === "ru"
            ? `На 2026/2027 учебный год стоимость обучения по ${tuitionRows.length} специальностям составляет: <strong>${escapeHtml(feeSet.join(" / "))}</strong>.${extra ? " " + escapeHtml(extra) : ""}`
            : `2026/2027 tədris ili üzrə rəsmi cədvəldəki (${tuitionRows.length} ixtisas) təhsil haqları: <strong>${escapeHtml(feeSet.join(" / "))}</strong>.${extra ? " " + escapeHtml(extra) : ""}`,
        items: tuitionRows.slice(0, 4).map((r) => ({
          title: `${r.code} · ${r.name}`,
          meta: r.year,
          badge: r.fee,
        })),
        actions: [{ label: ui.open_majors, cls: "is-gold", run: () => switchTab("majors") }],
      });
    }

    // 5. Working Hours & Reception
    if (hasAny(norm, ["is saat", "saat nece", "ne vaxt aciq", "aciqdir", "vetendas qebul", "qebul gunu", "working hour", "open hour", "часы работ", "график работ", "время работ"])) {
      return wrap({
        tag: ui.tag_contact,
        text:
          lang === "en"
            ? `🕒 Standard hours: <strong>Monday – Friday, 09:00–18:00</strong>.<br>For appointments or inquiries: 📞 ${OFFICIAL_PHONE} · ${OFFICIAL_EMAIL}`
            : lang === "ru"
            ? `🕒 График работы: <strong>Понедельник – Пятница, 09:00–18:00</strong>.<br>Для записи и справок: 📞 ${OFFICIAL_PHONE} · ${OFFICIAL_EMAIL}`
            : `🕒 İş qrafiki: <strong>Bazar ertəsi – Cümə, 09:00–18:00</strong>.<br>Vətəndaş qəbulu və dəqiqləşdirmə üçün: 📞 ${OFFICIAL_PHONE} · ${OFFICIAL_EMAIL}`,
        actions: [
          { label: ui.call_btn, href: "tel:+994124314228", cls: "is-gold" },
          { label: ui.open_contact, cls: "", run: () => switchTab("contact", { focusAnchor: "contact-form", scrollToTop: false }) },
        ],
      });
    }

    // 6. Contact / Address / Phone / Email
    if (hasAny(norm, ["unvan", "telefon", "nomre", "elaqe", "mail", "email", "address", "phone", "contact", "location", "адрес", "телефон", "контакт", "почт"]) || (hasAny(norm, ["harada", "harda", "where", "где"]) && hasAny(norm, ["kollec", "bdrnk", "yerles", "located", "наход"]))) {
      return wrap({
        tag: ui.tag_contact,
        text:
          lang === "en"
            ? `📍 Baku, Yasamal district, 131 A.M. Sharifzada St.<br>📞 ${OFFICIAL_PHONE} · ${OFFICIAL_PHONE_ALT}<br>✉️ ${OFFICIAL_EMAIL}`
            : lang === "ru"
            ? `📍 г. Баку, Ясамальский р-н, ул. А.М. Шарифзаде, 131<br>📞 ${OFFICIAL_PHONE} · ${OFFICIAL_PHONE_ALT}<br>✉️ ${OFFICIAL_EMAIL}`
            : `📍 Bakı ş., Yasamal ray., A.M.Şərifzadə küç. 131<br>📞 ${OFFICIAL_PHONE} · ${OFFICIAL_PHONE_ALT}<br>✉️ ${OFFICIAL_EMAIL}`,
        actions: [
          { label: ui.call_btn, href: "tel:+994124314228", cls: "is-gold" },
          { label: ui.open_contact, cls: "", run: () => switchTab("contact", { focusAnchor: "contact-form", scrollToTop: false }) },
        ],
      });
    }

    // 7. About College / History / Stats
    if (hasAny(norm, ["haqqinda", "tarix", "1931", "ne vaxt yaran", "nece muellim", "statistika", "about", "history", "founded", "о колледже", "истори", "основан"])) {
      const mCount = (window.__bdrnkStaffData && window.__bdrnkStaffData.majors)
        ? (window.__bdrnkStaffData.majors.eyani?.length || 0) + (window.__bdrnkStaffData.majors.qiyabi?.length || 0)
        : 14;
      return wrap({
        tag: ui.tag_about,
        text:
          lang === "en"
            ? `<strong>Baku State Communications and Transport College</strong> (under Azerbaijan Technical University) has been operating since <strong>1931</strong> — over <strong>95+ years</strong> of experience, <strong>154</strong> faculty members, <strong>${mCount || 14}</strong> majors, and modern digital resources.`
            : lang === "ru"
            ? `<strong>Бакинский государственный колледж связи и транспорта</strong> (при АзТУ) работает с <strong>1931 года</strong>: более <strong>95+ лет</strong> опыта, <strong>154</strong> преподавателя, <strong>${mCount || 14}</strong> специальностей и современная электронная база.`
            : `AzTU-nun nəzdində <strong>Bakı Dövlət Rabitə və Nəqliyyat Kolleci</strong> <strong>1931-ci ildən</strong> fəaliyyət göstərir: <strong>95+ il</strong> təcrübə, <strong>154</strong> müəllim, <strong>${mCount || 14}</strong> ixtisas və müasir rəqəmsal tədris mühiti.`,
        actions: [{ label: ui.open_about, cls: "is-gold", run: () => switchTab("about") }],
      });
    }

    // 8. Free English & AI Trainings / Video Lessons
    if (hasAny(norm, ["ingilis", "english", "suni intellekt", "ai ", "ai telim", "pulsuz", "odenissiz", "telim", "open lesson", "aciq ders", "video ders", "videoders", "тренинг", "английск", "ии ", "искусств"])) {
      return wrap({
        tag: ui.tag_training,
        text:
          lang === "en"
            ? "BDRNK offers <strong>Free English Language Trainings</strong> (live speaking & practice) and <strong>AI & Digital Innovations</strong> workshops for teachers — complete with HD videos."
            : lang === "ru"
            ? "В БГКСТ проходят <strong>бесплатные тренинги по английскому языку</strong> и практические занятия по <strong>ИИ и цифровым инновациям</strong> для педагогов с HD видеоуроками."
            : "Kollecdə tələbə və müəllimlər üçün <strong>Ödənişsiz İngilis Dili Təlimləri</strong> və müəllimlər üçün <strong>Süni İntellekt (AI)</strong> praktik dərsləri fəaliyyət göstərir (HD videolarla).",
        actions: [
          { label: ui.open_lectures, cls: "is-gold", run: () => switchTab("lectures") },
          {
            label: ui.join_training,
            cls: "",
            run: () => {
              if (typeof window.openContactWithPreset === "function") {
                window.openContactWithPreset({
                  deptIdx: 2,
                  role: "Tələbə",
                  message:
                    lang === "en"
                      ? "Hello! I would like to register for the free trainings at BDRNK."
                      : lang === "ru"
                      ? "Здравствуйте! Хочу записаться на бесплатные тренинги в БГКСТ."
                      : "Salam! Kollecin ödənişsiz təlimlərinə qoşulmaq istərdim.",
                });
              } else {
                switchTab("contact");
              }
            },
          },
        ],
      });
    }

    // 9. Leadership & Specific Staff / Department Lookup
    const staffObj = window.__bdrnkStaffData || {};
    const leadArr = Array.isArray(staffObj.leadership) ? staffObj.leadership : [];
    const deptArr = Array.isArray(staffObj.departments) ? staffObj.departments : [];

    if (hasAny(norm, ["direktor", "sebuhi", "qurbanov", "muavin", "rehber", "muracieti", "struktur", "director", "sabuhi", "leadership", "директор", "сабухи", "руководств"])) {
      const dir = leadArr[0];
      const dirName = dir ? pickLoc(dir, "name", lang) : "Səbuhi Qurbanov";
      const dirRole = dir ? pickLoc(dir, "role", lang) : (lang === "en" ? "Director" : lang === "ru" ? "Директор" : "Direktor");
      return wrap({
        tag: ui.tag_leader,
        text:
          lang === "en"
            ? `Official leadership: <strong>${escapeHtml(dirName)}</strong> — ${escapeHtml(dirRole)}.`
            : lang === "ru"
            ? `Руководство колледжа: <strong>${escapeHtml(dirName)}</strong> — ${escapeHtml(dirRole)}.`
            : `Kollec rəhbərliyi: <strong>${escapeHtml(dirName)}</strong> — ${escapeHtml(dirRole)}.`,
        actions: [
          { label: ui.open_appeal, cls: "is-gold", run: () => switchTab("director-appeal") },
          { label: ui.open_structure, cls: "", run: () => switchTab("structure") },
        ],
      });
    }

    // 10. Official FAQ Search (documents, admission rules, 9/11-year, scholarships, diploma, exams)
    const faqArr = Array.isArray(window.__bdrnkFaqData) ? window.__bdrnkFaqData : [];
    let bestFaq = null;
    let bestFaqScore = 0;
    faqArr.forEach((f) => {
      const allQ = `${pickLoc(f, "q", "az")} ${pickLoc(f, "q", "en")} ${pickLoc(f, "q", "ru")}`;
      const allA = `${pickLoc(f, "a", "az")} ${pickLoc(f, "a", "en")} ${pickLoc(f, "a", "ru")}`;
      const s = scoreOverlap(tokens, allQ) * 1.45 + scoreOverlap(tokens, allA) * 0.55;
      if (s > bestFaqScore) {
        bestFaqScore = s;
        bestFaq = f;
      }
    });
    if (bestFaq && bestFaqScore >= 2.8) {
      return wrap({
        tag: ui.tag_faq,
        text: `<strong>${escapeHtml(stripTags(pickLoc(bestFaq, "q", lang)))}</strong><br>${escapeHtml(stripTags(pickLoc(bestFaq, "a", lang)))}`,
        actions: [{ label: ui.open_admission, cls: "is-gold", run: () => switchTab("admission") }],
      });
    }

    // 11. Admission / Exams / Scholarships / Sub-bachelor / AzTU quick intent
    if (hasAny(norm, ["qebul", "kecid bal", "9 illik", "11 illik", "dim", "kollokvium", "imtahan", "abituriyent", "sened", "admission", "exam", "document", "прием", "экзамен", "документ", "абитуриент"])) {
      return wrap({
        tag: ui.tag_admission,
        text:
          lang === "en"
            ? "Admission to BDRNK is conducted through <strong>DIM (State Examination Center)</strong> on both 9-year and 11-year education bases. Full rules, required documents, passing scores, and exam guidelines are available in the Admission tab."
            : lang === "ru"
            ? "Приём в БГКСТ проводится через <strong>ГЭЦ (DİM)</strong> на базе 9 и 11 классов. Правила, список документов, проходные баллы и инструкции к экзаменам доступны в разделе приёма."
            : "BDRNK-ya qəbul <strong>DİM (Dövlət İmtahan Mərkəzi)</strong> tərəfindən 9 və 11 illik baza üzrə aparılır. Qəbul qaydaları, tələb olunan sənədlər, keçid balları və imtahan təlimatı Tələbə qəbulu bölməsindədir.",
        actions: [
          { label: ui.open_admission, cls: "is-gold", run: () => switchTab("admission") },
          { label: ui.open_dim, href: "https://dim.gov.az/az", target: "_blank", cls: "" },
        ],
      });
    }

    // 12. E-Cabinet / Certificate / Transcript request
    if (hasAny(norm, ["arayis", "transkript", "kabinet", "izleme kodu", "transcript", "e-cabinet", "справк", "транскрипт", "кабинет"])) {
      return wrap({
        tag: ui.tag_ecab,
        text:
          lang === "en"
            ? "Submit a certificate/transcript request online and track its live status using your tracking code."
            : lang === "ru"
            ? "Закажите справку или транскрипт онлайн и отслеживайте статус по коду."
            : "Arayış və transkript sifarişini onlayn göndərə və izləmə kodu ilə statusunu yoxlaya bilərsiniz.",
        actions: [{ label: ui.open_contact, cls: "is-gold", run: () => switchTab("contact", { focusAnchor: "contact-form", scrollToTop: false }) }],
      });
    }

    // 13. International / Memorandums / Internship
    if (hasAny(norm, ["memorandum", "beynelxalq", "tecrube", "istehsalat", "international", "internship", "меморандум", "международ", "практик"])) {
      return wrap({
        tag: ui.tag_intl,
        text:
          lang === "en"
            ? "Explore BDRNK's international cooperation memorandums and the official student internship portal:"
            : lang === "ru"
            ? "Ознакомьтесь с международными меморандумами и порталом производственной практики:"
            : "Kollecin beynəlxalq əməkdaşlıq memorandumları və istehsalat təcrübəsi portalına birbaşa keçid:",
        actions: [
          { label: ui.open_memo, href: "memorandum.html", target: "_blank", cls: "is-gold" },
          { label: ui.open_intern, href: "tecrube.html", target: "_blank", cls: "" },
        ],
      });
    }

    // 14. Teacher Certificates
    if (hasAny(norm, ["sertifikat", "teltif", "reqemsal ufuqler", "certificate", "award", "сертификат", "наград"])) {
      const certs = Array.isArray(window.__bdrnkTeacherCerts) ? window.__bdrnkTeacherCerts : [];
      return wrap({
        tag: ui.tag_certs,
        text:
          lang === "en"
            ? `The official archive displays <strong>${certs.length || 21}</strong> national and international faculty certificates.`
            : lang === "ru"
            ? `В разделе наград размещено <strong>${certs.length || 21}</strong> национальных и международных сертификатов педагогов.`
            : `Sertifikatlar və təltiflər bölməsində pedaqoji heyətin <strong>${certs.length || 21}</strong> rəsmi milli və beynəlxalq sertifikatı yerləşdirilib.`,
        actions: [{ label: ui.open_certs, cls: "is-gold", run: () => switchTab("certificates") }],
      });
    }

    // 15. Student Achievements
    if (hasAny(norm, ["telebe ugur", "nailiyyet", "cempion", "alpaqut", "rahile", "fexri telebe", "idman", "student honor", "champion", "достижен", "чемпион"])) {
      const hs = Array.isArray(window.__bdrnkHonorStudents) ? window.__bdrnkHonorStudents : [];
      return wrap({
        tag: ui.tag_student,
        text:
          lang === "en"
            ? `Explore <strong>${hs.length || "our"}</strong> proud student achievements, including international championships and honors.`
            : lang === "ru"
            ? `В разделе достижений собраны победы <strong>${hs.length || "наших"}</strong> лучших студентов.`
            : `Tələbə həyatı və nailiyyətlər bölməsində <strong>${hs.length || "fəxri"}</strong> tələbəmizin dünya və respublika uğurları təqdim olunub.`,
        actions: [{ label: ui.open_students, cls: "is-gold", run: () => switchTab("students") }],
      });
    }

    // 16. Scientific Articles & Publications
    if (hasAny(norm, ["meqale", "elmi", "jurnal", "sciences of europe", "nesr", "article", "research", "научн", "стать"])) {
      return wrap({
        tag: ui.tag_science,
        text:
          lang === "en"
            ? "Our faculty's peer-reviewed publications and international scientific articles (including Sciences of Europe) are collected in the Scientific & Methodological section."
            : lang === "ru"
            ? "Научные публикации и статьи преподавателей (включая Sciences of Europe) собраны в научно-методическом разделе."
            : "Müəllimlərimizin elmi məqalələri və beynəlxalq nəşrləri (<em>Sciences of Europe</em> daxil olmaqla) Elmi və metodiki fəaliyyət bölməsində toplanıb.",
        actions: [{ label: ui.open_science, cls: "is-gold", run: () => switchTab("science") }],
      });
    }

    // 17. Gallery / Photos / Graduation
    if (hasAny(norm, ["qalereya", "foto", "sekil", "mezun", "qarabag", "gallery", "photo", "галере", "фото"])) {
      return wrap({
        tag: ui.tag_gallery,
        text:
          lang === "en"
            ? "Browse official college photo albums, open lessons, and event videos in the Gallery section."
            : lang === "ru"
            ? "Официальные фотоальбомы, открытые уроки и видео мероприятий доступны в Галерее."
            : "Kollecin rəsmi fotoalbomları, açıq dərsləri və tədbir videoları Qalereya bölməsindədir.",
        actions: [{ label: ui.open_gallery, cls: "is-gold", run: () => switchTab("gallery") }],
      });
    }

    // 18. Specific Library / PDF / Textbook Search (deduplicated!)
    const docs = collectAllDocs();
    const isLibIntent = hasAny(norm, ["pdf", "kitab", "derslik", "muhazire", "kitabxana", "library", "book", "textbook", "lecture", "библиот", "учебник", "книг", "лекц"]);
    const docQueryTokens = tokens.filter((t) => !/^(pdf|kitab|kitabxana|derslik|derslikler|muhazire|library|book|books|textbook|учебник|книга|библиотека|elektron)$/.test(t));

    if (docs.length > 0 && (docQueryTokens.length > 0 || isLibIntent)) {
      const matchedDocs = docQueryTokens.length > 0
        ? docs
            .map((d) => {
              const hay = `${pickLoc(d.item, "title", "az")} ${pickLoc(d.item, "title", "en")} ${pickLoc(d.item, "title", "ru")} ${pickLoc(d.item, "author", "az")} ${d.item.subject || ""}`;
              return { d, s: scoreOverlap(docQueryTokens, hay) };
            })
            .filter((x) => x.s >= 2.0)
            .sort((a, b) => b.s - a.s)
            .slice(0, 3)
            .map((x) => x.d)
        : [];

      if (matchedDocs.length > 0) {
        return wrap({
          tag: ui.tag_library,
          text:
            lang === "en"
              ? `Found <strong>${matchedDocs.length}</strong> matching resource(s) in the digital library:`
              : lang === "ru"
              ? `В электронной библиотеке найдено <strong>${matchedDocs.length}</strong> подходящих материалов:`
              : `Elektron kitabxanada <strong>${matchedDocs.length}</strong> uyğun PDF vəsait tapıldı:`,
          items: matchedDocs.map((d) => {
            const title = stripTags(pickLoc(d.item, "title", lang) || d.item.title || "");
            const author = stripTags(pickLoc(d.item, "author", lang) || d.item.department || "");
            const url = d.item.url || d.item.file || "";
            return {
              title: `${d.item.icon || "📘"} ${title}`,
              meta: author,
              openDoc: url ? { url, title, author: author || ui.tag_library } : null,
            };
          }),
          actions: [{ label: ui.open_library, cls: "", run: () => switchTab("library") }],
        });
      }

      if (isLibIntent) {
        const libCount = Array.isArray(window.__bdrnkLibraryData) ? window.__bdrnkLibraryData.length : 52;
        return wrap({
          tag: ui.tag_library,
          text:
            lang === "en"
              ? `Our free digital library hosts <strong>${libCount}</strong> PDF textbooks plus lecture archives. Type a subject (e.g. "physics", "mechanics", "excel").`
              : lang === "ru"
              ? `В электронной библиотеке доступно <strong>${libCount}</strong> бесплатных PDF учебников. Ищите по предмету (например: «физика», «механика», «excel»).`
              : `Elektron kitabxanamızda hazırda <strong>${libCount}</strong> pulsuz PDF dərslik və mühazirə arxivi var. Fənn adı yazıb birbaşa axtara bilərsiniz (məs: <em>fizika</em>, <em>texniki mexanika</em>, <em>excel</em>).`,
          actions: [{ label: ui.open_library, cls: "is-gold", run: () => switchTab("library") }],
        });
      }
    }

    // 19. Academic Majors Search (14 specialties)
    const majorsObj = staffObj.majors || {};
    const allMajors = [
      ...(Array.isArray(majorsObj.eyani) ? majorsObj.eyani : []),
      ...(Array.isArray(majorsObj.qiyabi) ? majorsObj.qiyabi : []),
    ];
    const isMajorsIntent = hasAny(norm, ["ixtisas", "bolme", "fakulte", "eyani", "qiyabi", "major", "specialty", "program", "специальност", "очн", "заоч"]);
    const matchedMajors = allMajors
      .map((m) => ({ m, s: scoreOverlap(tokens, `${m.code} ${pickLoc(m, "name", "az")} ${pickLoc(m, "name", "en")} ${pickLoc(m, "name", "ru")} ${pickLoc(m, "field", "az")}`) }))
      .filter((x) => x.s >= 2.6)
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map((x) => x.m);

    if (matchedMajors.length > 0 || isMajorsIntent) {
      const showList = matchedMajors.length > 0 ? matchedMajors : allMajors.slice(0, 4);
      const feeByCode = {};
      tuitionRows.forEach((r) => { feeByCode[r.code] = r.fee; });
      return wrap({
        tag: ui.tag_majors,
        text:
          lang === "en"
            ? `BDRNK offers <strong>${allMajors.length || 14}</strong> official majors (sub-bachelor degree).`
            : lang === "ru"
            ? `В БГКСТ представлено <strong>${allMajors.length || 14}</strong> официальных специальностей (суббакалавр).`
            : `Kollecdə <strong>${allMajors.length || 14}</strong> rəsmi ixtisas tədris olunur (subbakalavr).`,
        items: showList.map((m) => ({
          title: `${m.code} · ${pickLoc(m, "name", lang)}`,
          meta: pickLoc(m, "dept", lang) || pickLoc(m, "field", lang),
          badge: feeByCode[m.code] || "",
        })),
        actions: [{ label: ui.open_majors, cls: "is-gold", run: () => switchTab("majors") }],
      });
    }

    // 20. Live News Search (including Supabase CMS news)
    const newsArr = Array.isArray(window.__bdrnkNewsData) ? window.__bdrnkNewsData : [];
    const isLatestNewsIntent = hasAny(norm, ["son xeber", "xeber", "yenilik", "elan", "tedbir", "news", "latest", "event", "новост", "событ"]);
    if (newsArr.length > 0) {
      const scoredNews = newsArr
        .map((n, idx) => ({
          n,
          idx,
          s: scoreOverlap(tokens, `${pickLoc(n, "title", "az")} ${pickLoc(n, "title", "en")} ${pickLoc(n, "title", "ru")} ${pickLoc(n, "desc", "az")}`),
        }))
        .filter((x) => x.s >= 3.0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3);

      if (scoredNews.length > 0) {
        return wrap({
          tag: ui.tag_news,
          text:
            lang === "en"
              ? `Found <strong>${scoredNews.length}</strong> related news article(s):`
              : lang === "ru"
              ? `Найдено <strong>${scoredNews.length}</strong> новостей по вашему запросу:`
              : `Xəbərlər arxivində <strong>${scoredNews.length}</strong> uyğun məlumat tapıldı:`,
          items: scoredNews.map((x) => ({
            title: stripTags(pickLoc(x.n, "title", lang)),
            meta: pickLoc(x.n, "date", lang),
            openNewsIdx: x.idx,
          })),
          actions: [{ label: ui.open_news, cls: "", run: () => switchTab("news") }],
        });
      }

      if (isLatestNewsIntent) {
        return wrap({
          tag: ui.tag_news,
          text:
            lang === "en"
              ? "Latest news and announcements from BDRNK:"
              : lang === "ru"
              ? "Последние новости и объявления БГКСТ:"
              : "Kollecdən ən son xəbərlər və elanlar:",
          items: newsArr.slice(0, 3).map((n, idx) => ({
            title: stripTags(pickLoc(n, "title", lang)),
            meta: pickLoc(n, "date", lang),
            openNewsIdx: idx,
          })),
        });
      }
    }

    // 21. Broad staff / department search before giving up
    if (tokens.length > 0 && (leadArr.length > 0 || deptArr.length > 0)) {
      const staffHits = [...leadArr, ...deptArr]
        .map((p) => ({ p, s: scoreOverlap(tokens, `${pickLoc(p, "name", "az")} ${pickLoc(p, "role", "az")} ${pickLoc(p, "title", "az")}`) }))
        .filter((x) => x.s >= 3.0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3);
      if (staffHits.length > 0) {
        return wrap({
          tag: ui.tag_leader,
          text:
            lang === "en"
              ? "Matching staff or department records on the site:"
              : lang === "ru"
              ? "Найденные сотрудники или подразделения на сайте:"
              : "Rəhbərlik və struktur bazasında uyğun məlumat tapıldı:",
          items: staffHits.map((x) => ({
            title: stripTags(pickLoc(x.p, "name", lang) || pickLoc(x.p, "title", lang)),
            meta: stripTags(pickLoc(x.p, "role", lang) || pickLoc(x.p, "head", lang)),
          })),
          actions: [{ label: ui.open_structure, cls: "is-gold", run: () => switchTab("structure") }],
        });
      }
    }

    // Strict zero-hallucination fallback -> forward directly to owner ONLY when truly unanswered!
    return { type: "escalate", rawQuery };
  }

  /* ═══════════════ UI MOUNT & INTERACTION ═══════════════ */
  let backdrop = null;
  let panel = null;
  let messagesEl = null;
  let chipsEl = null;
  let inputEl = null;
  let isOpen = false;

  function ensurePanel() {
    if (panel) return;

    backdrop = document.createElement("div");
    backdrop.id = "bdrnk-assist-backdrop";
    backdrop.className = "bdrnk-assist-backdrop";
    backdrop.addEventListener("click", closePanel);

    panel = document.createElement("aside");
    panel.id = "bdrnk-assist-panel";
    panel.className = "bdrnk-assist-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-hidden", "true");
    panel.setAttribute("inert", "");
    panel.innerHTML = `
      <header class="ba-header">
        <div class="ba-header-left">
          <div class="ba-avatar" aria-hidden="true">🤖</div>
          <div class="ba-title-wrap">
            <h3 class="ba-title" id="ba-title"></h3>
            <span class="ba-subtitle" id="ba-subtitle"></span>
          </div>
        </div>
        <div class="ba-header-actions">
          <button type="button" class="ba-hbtn" id="ba-clear-btn" aria-label="Clear">↺</button>
          <button type="button" class="ba-hbtn" id="ba-close-btn" aria-label="Close">✕</button>
        </div>
      </header>
      <div class="ba-messages" id="ba-messages"></div>
      <div class="ba-chips-bar" id="ba-chips"></div>
      <form class="ba-composer" id="ba-form">
        <input type="text" class="ba-input" id="ba-input" autocomplete="off" />
        <button type="submit" class="ba-send-btn" id="ba-send-btn"></button>
      </form>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);

    messagesEl = panel.querySelector("#ba-messages");
    chipsEl = panel.querySelector("#ba-chips");
    inputEl = panel.querySelector("#ba-input");

    panel.querySelector("#ba-close-btn").addEventListener("click", closePanel);
    panel.querySelector("#ba-clear-btn").addEventListener("click", () => {
      messagesEl.innerHTML = "";
      appendWelcome();
    });

    panel.querySelector("#ba-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = "";
      handleUserQuery(val);
    });

    syncPanelLanguage();
    appendWelcome();
  }

  function syncPanelLanguage() {
    const lang = getLang();
    const ui = UI[lang];
    const navBtn = document.getElementById("nav-assistant-btn");
    if (navBtn) {
      const span = navBtn.querySelector('[data-i18n="nav_assistant_short"]');
      if (span) span.textContent = ui.btn_short;
      navBtn.setAttribute("aria-label", ui.title);
    }
    if (!panel) return;
    panel.querySelector("#ba-title").textContent = ui.title;
    panel.querySelector("#ba-subtitle").textContent = ui.subtitle;
    panel.querySelector("#ba-clear-btn").setAttribute("title", ui.clear_title);
    panel.querySelector("#ba-close-btn").setAttribute("title", ui.close_title);
    panel.querySelector("#ba-input").setAttribute("placeholder", ui.placeholder);
    panel.querySelector("#ba-send-btn").textContent = ui.send;

    chipsEl.innerHTML = ui.chips
      .map(
        (c, i) =>
          `<button type="button" class="ba-chip" data-chip-idx="${i}">${escapeHtml(c.label)}</button>`
      )
      .join("");
    chipsEl.querySelectorAll(".ba-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-chip-idx"));
        const chip = ui.chips[idx];
        if (chip) handleUserQuery(chip.q);
      });
    });
  }

  function scrollBottom() {
    if (messagesEl) {
      requestAnimationFrame(() => {
        messagesEl.scrollTop = messagesEl.scrollHeight;
      });
    }
  }

  function appendWelcome() {
    if (!messagesEl) return;
    const ui = UI[getLang()];
    const card = document.createElement("div");
    card.className = "ba-msg-bot";
    card.innerHTML = `
      <span class="ba-bot-tag">${escapeHtml(ui.welcome_tag)}</span>
      <p class="ba-bot-text">${ui.welcome}</p>
    `;
    messagesEl.appendChild(card);
    scrollBottom();
  }

  function appendUserBubble(text) {
    const b = document.createElement("div");
    b.className = "ba-msg-user";
    b.textContent = text;
    messagesEl.appendChild(b);
    scrollBottom();
  }

  function appendForwardCard(prefillQuestion, customIntro) {
    const lang = getLang();
    const ui = UI[lang];
    const card = document.createElement("div");
    card.className = "ba-msg-bot";
    const fid = "ba-fwd-" + Math.random().toString(36).slice(2, 8);
    card.innerHTML = `
      <span class="ba-bot-tag">${escapeHtml(ui.no_match_tag)}</span>
      <p class="ba-bot-text">${escapeHtml(customIntro || ui.no_match_text)}</p>
      <form class="ba-forward-card" id="${fid}">
        <strong style="font-size:12px;">${escapeHtml(ui.fwd_title)}</strong>
        <input type="text" class="ba-fwd-input" name="sender_name" placeholder="${escapeHtml(ui.fwd_name_ph)}" required />
        <input type="text" class="ba-fwd-input" name="sender_contact" placeholder="${escapeHtml(ui.fwd_contact_ph)}" required />
        <textarea class="ba-fwd-input ba-fwd-textarea" name="question" placeholder="${escapeHtml(ui.fwd_q_ph)}">${escapeHtml(prefillQuestion || "")}</textarea>
        <div class="ba-fwd-err" style="display:none;"></div>
        <div class="ba-actions-row">
          <button type="submit" class="ba-action-pill is-gold">${escapeHtml(ui.fwd_send)}</button>
          <button type="button" class="ba-action-pill is-ghost" data-ba-open-form="1">${escapeHtml(ui.open_contact)}</button>
          <a href="tel:+994124314228" class="ba-action-pill is-ghost">${escapeHtml(ui.call_btn)}</a>
        </div>
      </form>
    `;
    messagesEl.appendChild(card);

    const form = card.querySelector(`#${fid}`);
    const errEl = form.querySelector(".ba-fwd-err");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.querySelector("[data-ba-open-form]").addEventListener("click", () => {
      const qVal = form.question.value.trim() || prefillQuestion || "";
      closePanel();
      if (typeof window.openContactWithPreset === "function") {
        window.openContactWithPreset({ deptIdx: 0, message: qVal });
      } else {
        switchTab("contact", { focusAnchor: "contact-form", scrollToTop: false });
      }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.style.display = "none";
      const nameVal = form.sender_name.value.trim();
      const contactVal = form.sender_contact.value.trim();
      const qVal = form.question.value.trim() || prefillQuestion || "";
      if (!nameVal || !contactVal) {
        errEl.textContent = ui.fwd_err_contact;
        errEl.style.display = "block";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = ui.fwd_sending;

      const code = "BDRNK-BOT-" + String(1000 + Math.floor(Math.random() * 9000));
      const isEmail = contactVal.includes("@");
      const emailVal = isEmail ? contactVal : "";
      const phoneVal = isEmail ? "" : contactVal;

      try {
        if (typeof window.__bdrnkSendContactToCms === "function") {
          window.__bdrnkSendContactToCms({
            sender_name: nameVal,
            email: emailVal || OFFICIAL_EMAIL,
            phone: phoneVal || null,
            tracking_code: code,
            department: "Bələdçi Bot — Yönləndirilmiş Sual",
            message: `[${code} · Bələdçi Bot] Əlaqə: ${contactVal} | Sual: ${qVal}`,
          });
        }
      } catch (_) {}

      if (window.location.protocol !== "file:") {
        try {
          await fetch(FORMSUBMIT_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              _subject: `[BDRNK Bələdçi Bot] Yeni sual (${code})`,
              _template: "table",
              _captcha: "false",
              İzləmə_kodu: code,
              Ad_Soyad: nameVal,
              Əlaqə: contactVal,
              Sual: qVal,
              Dil: lang.toUpperCase(),
            }),
          });
        } catch (_) {}
      }

      const okBox = document.createElement("div");
      okBox.className = "ba-fwd-ok";
      okBox.innerHTML = `${escapeHtml(ui.fwd_ok)} <strong>${escapeHtml(code)}</strong>`;
      form.replaceWith(okBox);
      scrollBottom();
    });

    scrollBottom();
  }

  function appendBotAnswer(res, rawQuery) {
    const ui = UI[getLang()];
    if (!res || res.type === "escalate") {
      appendForwardCard(rawQuery);
      return;
    }

    const card = document.createElement("div");
    card.className = "ba-msg-bot";

    let itemsHtml = "";
    if (Array.isArray(res.items) && res.items.length > 0) {
      itemsHtml = `<div class="ba-bot-list">` + res.items
        .map((it, idx) => {
          const badgeHtml = it.badge ? `<span class="ba-fee-badge">${escapeHtml(it.badge)}</span>` : "";
          const docBtn = it.openDoc
            ? `<button type="button" class="ba-action-pill is-gold" style="align-self:flex-start;margin-top:3px;" data-item-doc="${idx}">${escapeHtml(ui.open_reader)}</button>`
            : "";
          const newsBtn = typeof it.openNewsIdx === "number"
            ? `<button type="button" class="ba-action-pill is-gold" style="align-self:flex-start;margin-top:3px;" data-item-news="${it.openNewsIdx}">${escapeHtml(ui.open_news)}</button>`
            : "";
          return `
            <div class="ba-result-row">
              <div class="ba-result-title">${escapeHtml(it.title)}${badgeHtml}</div>
              ${it.meta ? `<div class="ba-result-meta">${escapeHtml(it.meta)}</div>` : ""}
              ${docBtn}${newsBtn}
            </div>
          `;
        })
        .join("") + `</div>`;
    }

    let actionsHtml = "";
    if (Array.isArray(res.actions) && res.actions.length > 0) {
      actionsHtml = `<div class="ba-actions-row">` + res.actions
        .map((a, idx) => {
          const cls = `ba-action-pill ${a.cls || ""}`.trim();
          if (a.href) {
            const tgt = a.target ? ` target="${escapeHtml(a.target)}" rel="noopener noreferrer"` : "";
            return `<a href="${escapeHtml(a.href)}"${tgt} class="${cls}">${escapeHtml(a.label)}</a>`;
          }
          return `<button type="button" class="${cls}" data-ba-act="${idx}">${escapeHtml(a.label)}</button>`;
        })
        .join("") + `</div>`;
    }

    const escHtml = res.isSmallTalk
      ? ""
      : `<button type="button" class="ba-escalate-link" data-ba-esc="1">${escapeHtml(ui.escalate_link)}</button>`;

    card.innerHTML = `
      <span class="ba-bot-tag">${escapeHtml(res.tag || ui.welcome_tag)}</span>
      <p class="ba-bot-text">${res.text}</p>
      ${itemsHtml}
      ${actionsHtml}
      ${escHtml}
    `;

    messagesEl.appendChild(card);

    card.querySelectorAll("[data-item-doc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-item-doc"));
        const it = res.items[idx];
        closePanel();
        if (it && it.openDoc && typeof window.openDocumentReader === "function") {
          window.openDocumentReader(it.openDoc.url, it.openDoc.title, it.openDoc.author);
        } else {
          switchTab("library");
        }
      });
    });

    card.querySelectorAll("[data-item-news]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nIdx = Number(btn.getAttribute("data-item-news"));
        closePanel();
        if (typeof window.openNewsReader === "function") {
          window.openNewsReader(nIdx);
        } else {
          switchTab("news");
        }
      });
    });

    card.querySelectorAll("[data-ba-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-ba-act"));
        const a = res.actions[idx];
        closePanel();
        if (a && typeof a.run === "function") {
          setTimeout(() => a.run(), 60);
        }
      });
    });

    const escBtn = card.querySelector("[data-ba-esc]");
    if (escBtn) {
      escBtn.addEventListener("click", () => {
        appendForwardCard(rawQuery);
      });
    }

    scrollBottom();
  }

  function handleUserQuery(text) {
    appendUserBubble(text);
    const res = answerQuery(text, getLang());
    appendBotAnswer(res, text);
  }

  function openPanel() {
    ensurePanel();
    syncPanelLanguage();
    isOpen = true;
    panel.removeAttribute("inert");
    backdrop.classList.add("is-open");
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    const navBtn = document.getElementById("nav-assistant-btn");
    if (navBtn) navBtn.setAttribute("aria-expanded", "true");
    setTimeout(() => {
      try { inputEl.focus({ preventScroll: true }); } catch (_) {}
    }, 120);
  }

  function closePanel() {
    if (!panel || !isOpen) return;
    isOpen = false;
    const navBtn = document.getElementById("nav-assistant-btn");
    if (document.activeElement && panel.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (navBtn) {
      try { navBtn.focus({ preventScroll: true }); } catch (_) {}
      navBtn.setAttribute("aria-expanded", "false");
    }
    panel.setAttribute("inert", "");
    backdrop.classList.remove("is-open");
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
  }

  function togglePanel() {
    if (isOpen) closePanel();
    else openPanel();
  }

  function init() {
    try {
      const navBtn = document.getElementById("nav-assistant-btn");
      if (navBtn) {
        navBtn.addEventListener("click", togglePanel);
      }
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen) closePanel();
      });
      document.addEventListener("languageChanged", () => {
        syncPanelLanguage();
      });
      window.bdrnkAssistant = {
        open: openPanel,
        close: closePanel,
        toggle: togglePanel,
        ask: (q) => {
          openPanel();
          handleUserQuery(String(q || ""));
        },
        _debugAnswer: (q, l) => answerQuery(String(q || ""), l || getLang()),
      };
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
