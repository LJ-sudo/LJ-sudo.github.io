/**
 * BDRNK Animated Promotional Poster Popup & Floating Capsule Controller
 * Showcases:
 *   1) Free English Language Trainings (Günel Məmmədova)
 *   2) Artificial Intelligence & Digital Innovations for Teachers
 * Features: inline video playback (Facebook Reels + local MP4), AZ/EN/RU live sync,
 * pre-filled registration CTA wired to window.openContactWithPreset(), session-once auto-open.
 */
(function initBdrnkPromoSpotlight() {
  "use strict";

  const SESSION_KEY = "bdrnk_promo_spotlight_seen_v1";

  const UI_STRINGS = {
    az: {
      fab_label: "Ödənişsiz Təlimlər & AI",
      fab_badge: "4 🎬",
      fab_aria: "Ödənişsiz İngilis dili və Süni İntellekt təlimləri afişasını aç",
      close_aria: "Pəncərəni bağla",
      play_hint: "Videonu pəncərədə izləmək üçün klikləyin",
      fb_open: "Facebook-da aç ↗",
      news_btn: "📰 Bütün xəbərlərə bax",
      videos_count: "2 Video",
      format_reel: "Facebook Reel",
      format_mp4: "HD Video",
    },
    en: {
      fab_label: "Free Trainings & AI",
      fab_badge: "4 🎬",
      fab_aria: "Open Free English and Artificial Intelligence trainings poster",
      close_aria: "Close window",
      play_hint: "Click to play video inside this window",
      fb_open: "Open on Facebook ↗",
      news_btn: "📰 View all news",
      videos_count: "2 Videos",
      format_reel: "Facebook Reel",
      format_mp4: "HD Video",
    },
    ru: {
      fab_label: "Бесплатные тренинги и ИИ",
      fab_badge: "4 🎬",
      fab_aria: "Открыть афишу бесплатных курсов английского языка и ИИ",
      close_aria: "Закрыть окно",
      play_hint: "Нажмите, чтобы смотреть видео прямо здесь",
      fb_open: "Открыть в Facebook ↗",
      news_btn: "📰 Все новости",
      videos_count: "2 видео",
      format_reel: "Facebook Reel",
      format_mp4: "HD видео",
    },
  };

  const PROGRAMS = {
    english: {
      key: "english",
      icon: "🇬🇧",
      tab_az: "Ödənişsiz İngilis Dili",
      tab_en: "Free English Course",
      tab_ru: "Бесплатный английский",
      ribbon_az: "ÖDƏNİŞSİZ · CANLI TƏLİM",
      ribbon_en: "FREE · LIVE TRAINING",
      ribbon_ru: "БЕСПЛАТНО · ЖИВОЙ ТРЕНИНГ",
      title_az: "Günel Məmmədova ilə Ödənişsiz İngilis Dili Təlimləri",
      title_en: "Free English Language Trainings with Gunel Mammadova",
      title_ru: "Бесплатные тренинги по английскому языку с Гюнель Мамедовой",
      host_az: "👩‍🏫 Təşkilatçı: Günel Məmmədova · BDRNK İngilis dili müəllimi",
      host_en: "👩‍🏫 Organizer: Gunel Mammadova · BDRNK English Instructor",
      host_ru: "👩‍🏫 Организатор: Гюнель Мамедова · Преподаватель английского БГКСТ",
      desc_az: "Tələbə və müəllimlər üçün nəzərdə tutulmuş interaktiv, yaradıcı və tam ödənişsiz ingilis dili məşğələləri. Gündəlik ünsiyyət bacarıqları, praktik tapşırıqlar və sərbəst danışıq mühiti ilə xarici dil biliyinizi yüksəldin.",
      desc_en: "Interactive, creative, and completely free English lessons designed for both students and faculty. Strengthen everyday communication, practice real conversations, and grow your confidence in English.",
      desc_ru: "Интерактивные, творческие и полностью бесплатные занятия по английскому языку для студентов и преподавателей. Развивайте навыки общения, практикуйте живую речь и уверенно владейте иностранным языком.",
      chips_az: ["✨ 100% Ödənişsiz", "🗣️ İnteraktiv Danışıq", "🎓 Tələbə & Müəllimlər"],
      chips_en: ["✨ 100% Free", "🗣️ Interactive Speaking", "🎓 Students & Faculty"],
      chips_ru: ["✨ 100% бесплатно", "🗣️ Живая речь", "🎓 Студенты и педагоги"],
      motto_az: "“Öyrənmək, inkişaf etmək və yeni uğurlara doğru irəliləmək daim davam edən bir prosesdir!”",
      motto_en: "“Learning, growing, and moving toward new achievements is a continuous journey!”",
      motto_ru: "«Учиться, развиваться и стремиться к новым успехам — это непрерывный процесс!»",
      cta_az: "✍️ Təlimə qoşul / Müraciət et →",
      cta_en: "✍️ Join Training / Apply →",
      cta_ru: "✍️ Записаться / Подать заявку →",
      switch_other_az: "🤖 Süni İntellekt dərsləri →",
      switch_other_en: "🤖 AI Trainings for Teachers →",
      switch_other_ru: "🤖 Тренинги по ИИ →",
      apply_role: "Tələbə",
      apply_dept_idx: 2,
      apply_msg_az: "Salam! Günel Məmmədovanın təşkil etdiyi ödənişsiz ingilis dili təlimlərinə qoşulmaq və cədvəl barədə ətraflı məlumat almaq istərdim.",
      apply_msg_en: "Hello! I would like to join the free English language trainings organized by Gunel Mammadova and receive schedule details.",
      apply_msg_ru: "Здравствуйте! Хотел(а) бы присоединиться к бесплатным тренингам по английскому языку преподавателя Гюнель Мамедовой и узнать расписание.",
      videos: [
        {
          id: "eng-2026-12-15",
          type: "fb_reel",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1159266713570467&show_text=0",
          externalUrl: "https://www.facebook.com/share/v/1CpxJhummE/",
          poster: "ingilis_dili_odenissiz_telim_gunel_2026_poster.jpg",
          date_az: "15 Dekabr 2026",
          date_en: "15 December 2026",
          date_ru: "15 Декабря 2026",
          title_az: "Növbəti ödənişsiz ingilis dili təlimi",
          title_en: "Next free English language training",
          title_ru: "Очередной бесплатный тренинг",
        },
        {
          id: "eng-2026-12-10",
          type: "fb_reel",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1144072661588190&show_text=0",
          externalUrl: "https://www.facebook.com/share/r/1AL2a2CwcH/?mibextid=wwXIfr",
          poster: "ingilis_dili_kursu_gunel_2026_poster.jpg",
          date_az: "10 Dekabr 2026",
          date_en: "10 December 2026",
          date_ru: "10 Декабря 2026",
          title_az: "İngilis dilinə maraq — kursu görüntülər",
          title_en: "Interest in English — course highlights",
          title_ru: "Интерес к английскому — кадры курса",
        },
      ],
    },
    ai: {
      key: "ai",
      icon: "🤖",
      tab_az: "Müəllimlər üçün Süni İntellekt",
      tab_en: "AI for Teachers",
      tab_ru: "ИИ для преподавателей",
      ribbon_az: "AI LAB · PEŞƏKAR İNKİŞAF",
      ribbon_en: "AI LAB · FACULTY DEVELOPMENT",
      ribbon_ru: "AI LAB · ПРОФРАЗВИТИЕ",
      title_az: "Müasir Təhsilin Yeni Üfüqləri: Süni İntellekt Təlimləri",
      title_en: "New Horizons of Modern Education: AI Trainings for Teachers",
      title_ru: "Новые горизонты образования: тренинги по ИИ для педагогов",
      host_az: "🏛️ BDRNK Pedaqoji Heyət üçün İnnovativ Təlim Proqramı",
      host_en: "🏛️ BDRNK Innovative Training Program for Faculty",
      host_ru: "🏛️ Инновационная программа для педагогов БГКСТ",
      desc_az: "Müəllimlərimiz üçün süni intellekt alətlərinin dərs prosesinə tətbiqi, kreativ və vizual baxımdan cəlbedici təqdimatların hazırlanması, dərslərin daha interaktiv və səmərəli təşkili üzrə praktiki məşğələlər.",
      desc_en: "Hands-on workshops empowering teachers to integrate artificial intelligence tools into lessons, design visually compelling presentations, and create engaging, innovative classroom experiences.",
      desc_ru: "Практические занятия для преподавателей по применению инструментов ИИ в учебном процессе, созданию креативных презентаций и организации интерактивных, инновационных уроков.",
      chips_az: ["🤖 Müasir Sİ Alətləri", "📊 Kreativ Təqdimatlar", "🚀 İnnovativ Tədris"],
      chips_en: ["🤖 Modern AI Tools", "📊 Creative Slides", "🚀 Innovative Teaching"],
      chips_ru: ["🤖 Инструменты ИИ", "📊 Креативные слайды", "🚀 Инновации в учёбе"],
      motto_az: "“Gələcəyin təhsili bu günün yeniliklərindən başlayır!”",
      motto_en: "“The education of the future begins with today's innovations!”",
      motto_ru: "«Образование будущего начинается с сегодняшних инноваций!»",
      cta_az: "✍️ Təlimə qoşul / Müraciət et →",
      cta_en: "✍️ Join Training / Apply →",
      cta_ru: "✍️ Записаться / Подать заявку →",
      switch_other_az: "🇬🇧 Ödənişsiz İngilis dili →",
      switch_other_en: "🇬🇧 Free English Course →",
      switch_other_ru: "🇬🇧 Бесплатный английский →",
      apply_role: "Müəllim / Əməkdaş",
      apply_dept_idx: 2,
      apply_msg_az: "Salam! Müəllimlər üçün keçirilən «Süni intellekt və rəqəmsal innovasiyalar» təlimlərində iştirak etmək və ətraflı məlumat almaq istərdim.",
      apply_msg_en: "Hello! I would like to participate in the “Artificial Intelligence and Digital Innovations” trainings for teachers and receive further details.",
      apply_msg_ru: "Здравствуйте! Хотел(а) бы принять участие в тренингах «Искусственный интеллект и цифровые инновации» для преподавателей и получить подробности.",
      videos: [
        {
          id: "ai-2026-12-17",
          type: "fb_reel",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F28731555596519257&show_text=0",
          externalUrl: "https://www.facebook.com/share/r/1DTBPa24Yw/",
          poster: "suni_intellekt_yeni_ufuqler_2026_poster.jpg",
          date_az: "17 Dekabr 2026",
          date_en: "17 December 2026",
          date_ru: "17 Декабря 2026",
          title_az: "Süni intellektin imkanları — təlim",
          title_en: "Possibilities of AI — training reel",
          title_ru: "Возможности ИИ — видео тренинга",
        },
        {
          id: "ai-2026-12-10",
          type: "mp4",
          src: "suni_intellekt_telim_gun2_2026.mp4",
          poster: "suni_intellekt_telim_gun2_2026_poster.jpg",
          date_az: "10 Dekabr 2026",
          date_en: "10 December 2026",
          date_ru: "10 Декабря 2026",
          title_az: "Sİ və rəqəmsal innovasiyalar | II gün",
          title_en: "AI & digital innovations | Day II",
          title_ru: "ИИ и цифровые инновации | День II",
        },
      ],
    },
  };

  let activeProgram = "english";
  let activeVideoIndex = 0;
  let isPlaying = false;
  let isOpen = false;
  let fabEl = null;
  let modalEl = null;
  let dialogEl = null;
  let tabsEl = null;
  let bodyEl = null;

  function getLang() {
    if (typeof window.currentLang === "string" && UI_STRINGS[window.currentLang]) {
      return window.currentLang;
    }
    const htmlLang = document.documentElement.getAttribute("lang");
    if (htmlLang && UI_STRINGS[htmlLang]) return htmlLang;
    try {
      const saved = window.localStorage.getItem("bdrnk_lang");
      if (saved && UI_STRINGS[saved]) return saved;
    } catch (_e) {}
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

  function clearMediaPlayback() {
    isPlaying = false;
    if (!bodyEl) return;
    const stage = bodyEl.querySelector(".promo-stage");
    if (stage) {
      stage.querySelectorAll("iframe, video").forEach((node) => {
        try {
          if (node.tagName === "VIDEO") node.pause();
        } catch (_e) {}
        node.remove();
      });
    }
  }

  function renderFab() {
    if (!fabEl) return;
    const l = getLang();
    const s = UI_STRINGS[l];
    fabEl.setAttribute("aria-label", s.fab_aria);
    fabEl.innerHTML = `
      <span class="promo-fab-dot" aria-hidden="true"></span>
      <span class="promo-fab-icons" aria-hidden="true">🇬🇧🤖</span>
      <span class="promo-fab-label">${escapeHtml(s.fab_label)}</span>
      <span class="promo-fab-badge">${escapeHtml(s.fab_badge)}</span>
    `;
  }

  function renderModalContent(animate = true) {
    if (!dialogEl || !tabsEl || !bodyEl) return;
    const l = getLang();
    const s = UI_STRINGS[l];
    const prog = PROGRAMS[activeProgram] || PROGRAMS.english;
    const ep = prog.videos[activeVideoIndex] || prog.videos[0];
    const otherKey = activeProgram === "english" ? "ai" : "english";

    dialogEl.setAttribute("data-theme-mode", prog.key);

    const closeBtn = modalEl.querySelector(".promo-close-btn");
    if (closeBtn) closeBtn.setAttribute("aria-label", s.close_aria);

    tabsEl.innerHTML = ["english", "ai"].map((key) => {
      const p = PROGRAMS[key];
      const active = key === activeProgram ? "is-active" : "";
      return `
        <button type="button" class="promo-tab-btn ${active}" data-tab="${key}" role="tab" aria-selected="${key === activeProgram ? "true" : "false"}">
          <span aria-hidden="true">${p.icon}</span>
          <span>${escapeHtml(p["tab_" + l])}</span>
          <span class="promo-tab-count">${escapeHtml(s.videos_count)}</span>
        </button>
      `;
    }).join("");

    tabsEl.querySelectorAll(".promo-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextKey = btn.getAttribute("data-tab");
        if (!nextKey || nextKey === activeProgram) return;
        clearMediaPlayback();
        activeProgram = nextKey;
        activeVideoIndex = 0;
        renderModalContent(true);
      });
    });

    const formatBadge = ep.type === "mp4" ? s.format_mp4 : s.format_reel;
    const stageInner = isPlaying
      ? (ep.type === "mp4"
          ? `<video controls playsinline autoplay poster="${escapeHtml(ep.poster)}"><source src="${escapeHtml(ep.src)}" type="video/mp4"></video>`
          : `<iframe src="${escapeHtml(ep.embedUrl)}&autoplay=true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen title="${escapeHtml(ep["title_" + l])}"></iframe>`)
      : `
        <button type="button" class="promo-stage-poster" id="promo-play-trigger" aria-label="${escapeHtml(ep["title_" + l])}">
          <img src="${escapeHtml(ep.poster)}" alt="${escapeHtml(ep["title_" + l])}" class="promo-stage-img" />
          <span class="promo-stage-scrim" aria-hidden="true"></span>
          <span class="promo-stage-top">
            <span class="promo-date-pill">📅 ${escapeHtml(ep["date_" + l])}</span>
            <span class="promo-format-pill">🎬 ${escapeHtml(formatBadge)}</span>
          </span>
          <span class="promo-play-btn" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </span>
          <span class="promo-stage-bottom">
            <p class="promo-stage-ep-title">${escapeHtml(ep["title_" + l])}</p>
            <p class="promo-stage-ep-hint">▶ ${escapeHtml(s.play_hint)}</p>
          </span>
        </button>
      `;

    const episodesHtml = prog.videos.map((v, idx) => `
      <button type="button" class="promo-ep-card ${idx === activeVideoIndex ? "is-active" : ""}" data-ep-idx="${idx}">
        <img src="${escapeHtml(v.poster)}" alt="${escapeHtml(v["title_" + l])}" class="promo-ep-thumb" />
        <span class="promo-ep-meta">
          <span class="promo-ep-name">${escapeHtml(v["title_" + l])}</span>
          <span class="promo-ep-date">📅 ${escapeHtml(v["date_" + l])}</span>
        </span>
      </button>
    `).join("");

    const extRow = ep.externalUrl
      ? `<a href="${escapeHtml(ep.externalUrl)}" target="_blank" rel="noopener noreferrer" class="promo-ext-link">${escapeHtml(s.fb_open)}</a>`
      : "";

    const chipsHtml = prog["chips_" + l].map((chip) => `<span class="promo-chip">${escapeHtml(chip)}</span>`).join("");

    bodyEl.className = animate ? "promo-body promo-panel-fade" : "promo-body";
    if (animate) {
      void bodyEl.offsetWidth;
    }

    bodyEl.innerHTML = `
      <div class="promo-media-col">
        <div class="promo-stage">${stageInner}</div>
        <div class="promo-episodes">${episodesHtml}</div>
        <div class="promo-ext-link-row">${extRow}</div>
      </div>

      <div class="promo-info-col">
        <span class="promo-live-ribbon">
          <span class="promo-live-dot" aria-hidden="true"></span>
          ${escapeHtml(prog["ribbon_" + l])}
        </span>
        <h3 class="promo-headline">${escapeHtml(prog["title_" + l])}</h3>
        <div class="promo-host-tag">${escapeHtml(prog["host_" + l])}</div>
        <p class="promo-desc">${escapeHtml(prog["desc_" + l])}</p>
        <div class="promo-highlights">${chipsHtml}</div>
        <div class="promo-motto">${escapeHtml(prog["motto_" + l])}</div>
        <div class="promo-cta-group">
          <button type="button" class="promo-cta-primary" id="promo-apply-btn">
            ${escapeHtml(prog["cta_" + l])}
          </button>
          <div class="promo-secondary-row">
            <button type="button" class="promo-cta-secondary" id="promo-switch-other-btn">
              ${escapeHtml(prog["switch_other_" + l])}
            </button>
            <button type="button" class="promo-cta-secondary" id="promo-open-news-btn">
              ${escapeHtml(s.news_btn)}
            </button>
          </div>
        </div>
      </div>
    `;

    const playBtn = bodyEl.querySelector("#promo-play-trigger");
    playBtn?.addEventListener("click", () => {
      isPlaying = true;
      renderModalContent(false);
    });

    bodyEl.querySelectorAll(".promo-ep-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = parseInt(card.getAttribute("data-ep-idx"), 10);
        if (Number.isNaN(idx)) return;
        if (idx === activeVideoIndex && isPlaying) return;
        clearMediaPlayback();
        activeVideoIndex = idx;
        isPlaying = true;
        renderModalContent(false);
      });
    });

    bodyEl.querySelector("#promo-apply-btn")?.addEventListener("click", () => {
      const lang = getLang();
      const targetProg = PROGRAMS[activeProgram] || PROGRAMS.english;
      closeModal();
      if (typeof window.openContactWithPreset === "function") {
        window.openContactWithPreset({
          deptIdx: targetProg.apply_dept_idx,
          role: targetProg.apply_role,
          message: targetProg["apply_msg_" + lang] || targetProg.apply_msg_az,
        });
      } else if (typeof window.switchWorkspaceTab === "function") {
        window.switchWorkspaceTab("contact", { scrollToTop: false, updateUrl: true, focusAnchor: "contact-form" });
      }
    });

    bodyEl.querySelector("#promo-switch-other-btn")?.addEventListener("click", () => {
      clearMediaPlayback();
      activeProgram = otherKey;
      activeVideoIndex = 0;
      renderModalContent(true);
    });

    bodyEl.querySelector("#promo-open-news-btn")?.addEventListener("click", () => {
      closeModal();
      if (typeof window.switchWorkspaceTab === "function") {
        window.switchWorkspaceTab("news", { scrollToTop: true, updateUrl: true, pushHistory: true });
      }
    });
  }

  function openModal(tabKey) {
    if (!modalEl) return;
    if (tabKey && PROGRAMS[tabKey]) {
      activeProgram = tabKey;
      activeVideoIndex = 0;
    }
    clearMediaPlayback();
    isOpen = true;
    renderModalContent(true);
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("scroll-locked");
    if (fabEl) fabEl.classList.add("is-hidden");
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch (_e) {}
  }

  function closeModal() {
    if (!modalEl || !isOpen) return;
    isOpen = false;
    clearMediaPlayback();
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("scroll-locked");
    if (fabEl) fabEl.classList.remove("is-hidden");
  }

  function buildUI() {
    if (document.getElementById("bdrnk-promo-modal")) return;

    // Floating Capsule Button
    fabEl = document.createElement("button");
    fabEl.type = "button";
    fabEl.id = "bdrnk-promo-fab";
    fabEl.className = "bdrnk-promo-fab";
    fabEl.addEventListener("click", () => openModal(activeProgram));
    renderFab();
    document.body.appendChild(fabEl);

    // Animated Poster Modal
    modalEl = document.createElement("div");
    modalEl.id = "bdrnk-promo-modal";
    modalEl.className = "bdrnk-promo-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.innerHTML = `
      <div class="bdrnk-promo-dialog" data-theme-mode="english">
        <div class="promo-bg-layer" aria-hidden="true">
          <div class="promo-neural-grid"></div>
          <div class="promo-orb promo-orb-1"></div>
          <div class="promo-orb promo-orb-2"></div>
        </div>
        <div class="promo-header">
          <div class="promo-tabs" role="tablist"></div>
          <button type="button" class="promo-close-btn" aria-label="Close">✕</button>
        </div>
        <div class="promo-body"></div>
      </div>
    `;
    document.body.appendChild(modalEl);

    dialogEl = modalEl.querySelector(".bdrnk-promo-dialog");
    tabsEl = modalEl.querySelector(".promo-tabs");
    bodyEl = modalEl.querySelector(".promo-body");

    modalEl.querySelector(".promo-close-btn")?.addEventListener("click", closeModal);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) closeModal();
    });

    document.addEventListener("languageChanged", () => {
      renderFab();
      if (isOpen) renderModalContent(false);
    });

    window.openTrainingPromoModal = openModal;
    window.closeTrainingPromoModal = closeModal;

    scheduleFirstVisitAutoOpen();
  }

  function scheduleFirstVisitAutoOpen() {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (_e) {}
    if (seen) return;

    let triggered = false;
    const triggerOnce = () => {
      if (triggered || isOpen) return;
      triggered = true;
      window.setTimeout(() => {
        if (!isOpen) openModal("english");
      }, 650);
    };

    const preloader = document.getElementById("neon-preloader");
    if (!preloader || preloader.classList.contains("is-hidden")) {
      triggerOnce();
      return;
    }

    const observer = new MutationObserver(() => {
      if (preloader.classList.contains("is-hidden")) {
        observer.disconnect();
        triggerOnce();
      }
    });
    observer.observe(preloader, { attributes: true, attributeFilter: ["class"] });

    // Safety fallback if preloader lingers
    window.setTimeout(() => {
      observer.disconnect();
      triggerOnce();
    }, 3800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildUI);
  } else {
    buildUI();
  }
})();
