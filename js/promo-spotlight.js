/**
 * BDRNK Integrated Dual Training Posters Showcase
 * Renders two side-by-side live poster cards directly at the top of
 * #panel-news and #panel-lectures:
 *   - Left:  Free English Language Trainings (Günel Məmmədova)
 *   - Right: AI & Digital Innovations for Teachers
 * Supports inline video playback (HD MP4 + Facebook Reels), live AZ/EN/RU sync,
 * and pre-filled registration CTA wired to window.openContactWithPreset().
 */
(function initBdrnkTrainingPosters() {
  "use strict";

  const UI_TEXT = {
    az: {
      eyebrow: "✨ XÜSUSİ TƏLİM PROQRAMLARI",
      heading: "Ödənişsiz Təlimlər və Süni İntellekt Dərsləri",
      live_pill: "2 Aktiv Proqram · 4 Video",
      reset_btn: "✕ Afişa",
      fb_btn: "Facebook ↗",
      play_hd: "HD Video ▶",
      watch_hint: "Videonu burada izləmək üçün klikləyin",
    },
    en: {
      eyebrow: "✨ FEATURED TRAINING PROGRAMS",
      heading: "Free English & AI Trainings for Faculty",
      live_pill: "2 Active Programs · 4 Videos",
      reset_btn: "✕ Poster",
      fb_btn: "Facebook ↗",
      play_hd: "HD Video ▶",
      watch_hint: "Click to watch right inside this card",
    },
    ru: {
      eyebrow: "✨ СПЕЦИАЛЬНЫЕ ПРОГРАММЫ",
      heading: "Бесплатный английский и тренинги по ИИ",
      live_pill: "2 активные программы · 4 видео",
      reset_btn: "✕ Афиша",
      fb_btn: "Facebook ↗",
      play_hd: "HD видео ▶",
      watch_hint: "Нажмите, чтобы смотреть прямо здесь",
    },
  };

  const PROGRAMS = [
    {
      key: "english",
      modifier: "tp-card--english",
      ribbon_az: "🇬🇧 100% ÖDƏNİŞSİZ",
      ribbon_en: "🇬🇧 100% FREE",
      ribbon_ru: "🇬🇧 100% БЕСПЛАТНО",
      title_az: "Ödənişsiz İngilis Dili Təlimləri",
      title_en: "Free English Language Trainings",
      title_ru: "Бесплатные тренинги по английскому",
      host_az: "👩‍🏫 Günel Məmmədova · BDRNK İngilis dili müəllimi",
      host_en: "👩‍🏫 Gunel Mammadova · BDRNK English Instructor",
      host_ru: "👩‍🏫 Гюнель Мамедова · Преподаватель английского БГКСТ",
      desc_az: "Tələbə və müəllimlər üçün interaktiv danışıq, praktik tapşırıqlar və sərbəst ünsiyyət mühiti ilə tam ödənişsiz ingilis dili məşğələləri.",
      desc_en: "Interactive speaking, practical exercises, and a friendly communication environment — completely free for BDRNK students and faculty.",
      desc_ru: "Интерактивная разговорная практика и творческие занятия — полностью бесплатно для студентов и преподавателей БГКСТ.",
      chips_az: ["✨ Ödənişsiz", "🗣️ Canlı Danışıq", "🎓 Tələbə & Müəllim"],
      chips_en: ["✨ Free", "🗣️ Live Speaking", "🎓 Students & Staff"],
      chips_ru: ["✨ Бесплатно", "🗣️ Живая речь", "🎓 Студенты и педагоги"],
      cta_az: "✍️ Təlimə qoşul →",
      cta_en: "✍️ Join Training →",
      cta_ru: "✍️ Записаться →",
      apply_role: "Tələbə",
      apply_dept_idx: 2,
      apply_msg_az: "Salam! Günel Məmmədovanın təşkil etdiyi ödənişsiz ingilis dili təlimlərinə qoşulmaq və cədvəl barədə ətraflı məlumat almaq istərdim.",
      apply_msg_en: "Hello! I would like to join the free English language trainings organized by Gunel Mammadova and receive schedule details.",
      apply_msg_ru: "Здравствуйте! Хотел(а) бы присоединиться к бесплатным тренингам по английскому языку преподавателя Гюнель Мамедовой и узнать расписание.",
      episodes: [
        {
          id: "eng-15dec",
          pill_az: "15 Dek",
          pill_en: "15 Dec",
          pill_ru: "15 Дек",
          date_az: "15 Dekabr 2026",
          date_en: "15 December 2026",
          date_ru: "15 Декабря 2026",
          type: "fb_reel",
          poster: "ingilis_dili_qapaq_2026.jpg",
          posterFit: "contain",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1159266713570467&show_text=0",
          externalUrl: "https://www.facebook.com/share/v/1CpxJhummE/",
        },
        {
          id: "eng-10dec",
          pill_az: "10 Dek",
          pill_en: "10 Dec",
          pill_ru: "10 Дек",
          date_az: "10 Dekabr 2026",
          date_en: "10 December 2026",
          date_ru: "10 Декабря 2026",
          type: "fb_reel",
          poster: "ingilis_dili_qapaq_2026.jpg",
          posterFit: "contain",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1144072661588190&show_text=0",
          externalUrl: "https://www.facebook.com/share/r/1AL2a2CwcH/?mibextid=wwXIfr",
        },
      ],
    },
    {
      key: "ai",
      modifier: "tp-card--ai",
      ribbon_az: "🤖 AI LAB · MÜƏLLİMLƏR ÜÇÜN",
      ribbon_en: "🤖 AI LAB · FOR TEACHERS",
      ribbon_ru: "🤖 AI LAB · ДЛЯ ПЕДАГОГОВ",
      title_az: "Süni İntellekt və Rəqəmsal İnnovasiyalar",
      title_en: "AI & Digital Innovations for Teachers",
      title_ru: "ИИ и цифровые инновации для педагогов",
      host_az: "🏛️ BDRNK Pedaqoji Heyət üçün Praktiki Təlimlər",
      host_en: "🏛️ BDRNK Practical Workshops for Faculty",
      host_ru: "🏛️ Практические тренинги для педагогов БГКСТ",
      desc_az: "Müasir süni intellekt alətləri ilə kreativ təqdimatların hazırlanması, dərslərin interaktiv qurulması və pedaqoji fəaliyyətin yenilənməsi.",
      desc_en: "Hands-on workshops using modern AI tools to craft creative presentations, boost classroom interactivity, and transform teaching.",
      desc_ru: "Практические занятия по применению ИИ-инструментов для создания креативных презентаций и инновационной организации уроков.",
      chips_az: ["🤖 Sİ Alətləri", "📊 Kreativ Təqdimat", "🚀 İnnovativ Tədris"],
      chips_en: ["🤖 AI Tools", "📊 Creative Slides", "🚀 Smart Teaching"],
      chips_ru: ["🤖 Инструменты ИИ", "📊 Слайды", "🚀 Инновации"],
      cta_az: "✍️ Təlimə qoşul →",
      cta_en: "✍️ Join Training →",
      cta_ru: "✍️ Записаться →",
      apply_role: "Müəllim / Əməkdaş",
      apply_dept_idx: 2,
      apply_msg_az: "Salam! Müəllimlər üçün keçirilən «Süni intellekt və rəqəmsal innovasiyalar» təlimlərində iştirak etmək və ətraflı məlumat almaq istərdim.",
      apply_msg_en: "Hello! I would like to participate in the “Artificial Intelligence and Digital Innovations” trainings for teachers and receive further details.",
      apply_msg_ru: "Здравствуйте! Хотел(а) бы принять участие в тренингах «Искусственный интеллект и цифровые инновации» для преподавателей и получить подробности.",
      episodes: [
        {
          id: "ai-10dec-hd",
          pill_az: "10 Dek · HD",
          pill_en: "10 Dec · HD",
          pill_ru: "10 Дек · HD",
          date_az: "10 Dekabr 2026 · II Gün",
          date_en: "10 December 2026 · Day II",
          date_ru: "10 Декабря 2026 · День II",
          type: "mp4",
          poster: "suni_intellekt_qapaq_2026.jpg",
          posterFit: "contain",
          src: "suni_intellekt_telim_gun2_2026.mp4",
        },
        {
          id: "ai-17dec-reel",
          pill_az: "17 Dek",
          pill_en: "17 Dec",
          pill_ru: "17 Дек",
          date_az: "17 Dekabr 2026",
          date_en: "17 December 2026",
          date_ru: "17 Декабря 2026",
          type: "fb_reel",
          poster: "suni_intellekt_qapaq_2026.jpg",
          posterFit: "contain",
          embedUrl: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F28731555596519257&show_text=0",
          externalUrl: "https://www.facebook.com/share/r/1DTBPa24Yw/",
        },
      ],
    },
  ];

  // State per mount+program key: { epIdx: 0, playing: false }
  const cardState = Object.create(null);

  function stateKey(mountId, progKey) {
    return `${mountId}::${progKey}`;
  }

  function getState(mountId, progKey) {
    const k = stateKey(mountId, progKey);
    if (!cardState[k]) {
      cardState[k] = { epIdx: 0, playing: false };
    }
    return cardState[k];
  }

  function getLang() {
    if (typeof window.currentLang === "string" && UI_TEXT[window.currentLang]) {
      return window.currentLang;
    }
    const htmlLang = document.documentElement.getAttribute("lang");
    if (htmlLang && UI_TEXT[htmlLang]) return htmlLang;
    try {
      const saved = window.localStorage.getItem("bdrnk_lang");
      if (saved && UI_TEXT[saved]) return saved;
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

  function stopAllPlaying(exceptKey) {
    Object.keys(cardState).forEach((k) => {
      if (k === exceptKey) return;
      if (cardState[k].playing) {
        cardState[k].playing = false;
        const [mId, pKey] = k.split("::");
        const mount = document.querySelector(`.bdrnk-training-posters-mount[data-mount-id="${mId}"]`);
        const card = mount?.querySelector(`.tp-card[data-prog="${pKey}"]`);
        if (card) renderSingleCard(card, mId, PROGRAMS.find((p) => p.key === pKey));
      }
    });
  }

  function renderSingleCard(cardEl, mountId, prog) {
    if (!cardEl || !prog) return;
    const l = getLang();
    const ui = UI_TEXT[l];
    const st = getState(mountId, prog.key);
    const ep = prog.episodes[st.epIdx] || prog.episodes[0];

    const pillsHtml = prog.episodes.map((item, idx) => `
      <button type="button" class="tp-ep-pill ${idx === st.epIdx ? "is-active" : ""}" data-ep-idx="${idx}">
        ${escapeHtml(item["pill_" + l])}
      </button>
    `).join("");

    const stageHtml = st.playing
      ? `
        <button type="button" class="tp-reset-btn" data-action="reset">${escapeHtml(ui.reset_btn)}</button>
        ${ep.type === "mp4"
          ? `<video controls playsinline autoplay poster="${escapeHtml(ep.poster)}"><source src="${escapeHtml(ep.src)}" type="video/mp4"></video>`
          : `<iframe src="${escapeHtml(ep.embedUrl)}&autoplay=true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen title="${escapeHtml(prog["title_" + l])}"></iframe>`}
      `
      : `
        <button type="button" class="tp-poster-btn ${ep.posterFit === "contain" ? "tp-poster-btn--contain" : ""}" data-action="play" aria-label="${escapeHtml(prog["title_" + l])}">
          <img src="${escapeHtml(ep.poster)}" alt="${escapeHtml(prog["title_" + l])}" class="tp-poster-img ${ep.posterFit === "contain" ? "tp-poster-img--contain" : ""}" loading="lazy" />
          <span class="tp-stage-scrim" aria-hidden="true"></span>
          <span class="tp-stage-top">
            <span class="tp-ribbon">${escapeHtml(prog["ribbon_" + l])}</span>
          </span>
          <span class="tp-play-circle" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px;">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </span>
          <span class="tp-stage-overlay-bottom">
            <h4 class="tp-stage-title">${escapeHtml(prog["title_" + l])}</h4>
            <p class="tp-stage-sub">📅 ${escapeHtml(ep["date_" + l])} · ${escapeHtml(ui.watch_hint)}</p>
          </span>
        </button>
      `;

    const chipsHtml = prog["chips_" + l].map((c) => `<span class="tp-chip">${escapeHtml(c)}</span>`).join("");

    const secBtnHtml = ep.externalUrl
      ? `<a href="${escapeHtml(ep.externalUrl)}" target="_blank" rel="noopener noreferrer" class="tp-sec-btn">${escapeHtml(ui.fb_btn)}</a>`
      : `<button type="button" class="tp-sec-btn" data-action="play">${escapeHtml(ui.play_hd)}</button>`;

    cardEl.innerHTML = `
      <div class="tp-accent-bar" aria-hidden="true"></div>
      <div class="tp-stage">
        ${stageHtml}
        <div class="tp-ep-pills" role="group">${pillsHtml}</div>
      </div>
      <div class="tp-body">
        <div class="tp-host">${escapeHtml(prog["host_" + l])}</div>
        <p class="tp-desc">${escapeHtml(prog["desc_" + l])}</p>
        <div class="tp-chips">${chipsHtml}</div>
        <div class="tp-actions">
          <button type="button" class="tp-cta-btn" data-action="apply">${escapeHtml(prog["cta_" + l])}</button>
          ${secBtnHtml}
        </div>
      </div>
    `;

    cardEl.querySelectorAll('[data-action="play"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = stateKey(mountId, prog.key);
        stopAllPlaying(key);
        st.playing = true;
        renderSingleCard(cardEl, mountId, prog);
      });
    });

    cardEl.querySelector('[data-action="reset"]')?.addEventListener("click", () => {
      st.playing = false;
      renderSingleCard(cardEl, mountId, prog);
    });

    cardEl.querySelectorAll(".tp-ep-pill").forEach((pill) => {
      pill.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = parseInt(pill.getAttribute("data-ep-idx"), 10);
        if (Number.isNaN(idx)) return;
        st.epIdx = idx;
        if (st.playing) {
          stopAllPlaying(stateKey(mountId, prog.key));
        }
        renderSingleCard(cardEl, mountId, prog);
      });
    });

    cardEl.querySelector('[data-action="apply"]')?.addEventListener("click", () => {
      stopAllPlaying(null);
      const lang = getLang();
      if (typeof window.openContactWithPreset === "function") {
        window.openContactWithPreset({
          deptIdx: prog.apply_dept_idx,
          role: prog.apply_role,
          message: prog["apply_msg_" + lang] || prog.apply_msg_az,
        });
      } else if (typeof window.switchWorkspaceTab === "function") {
        window.switchWorkspaceTab("contact", { scrollToTop: false, updateUrl: true, focusAnchor: "contact-form" });
      }
    });
  }

  function renderAllMounts() {
    const l = getLang();
    const ui = UI_TEXT[l];
    document.querySelectorAll(".bdrnk-training-posters-mount").forEach((mount) => {
      const mountId = mount.getAttribute("data-mount-id") || "default";
      mount.innerHTML = `
        <section class="training-posters-section" aria-label="${escapeHtml(ui.heading)}">
          <div class="tp-inner">
            <div class="tp-header">
              <div class="tp-header-left">
                <span class="tp-eyebrow">${escapeHtml(ui.eyebrow)}</span>
                <h3 class="tp-heading">${escapeHtml(ui.heading)}</h3>
              </div>
              <span class="tp-live-pill">
                <span class="tp-live-dot" aria-hidden="true"></span>
                <span>${escapeHtml(ui.live_pill)}</span>
              </span>
            </div>
            <div class="tp-grid">
              ${PROGRAMS.map((p) => `<article class="tp-card ${p.modifier}" data-prog="${p.key}"></article>`).join("")}
            </div>
          </div>
        </section>
      `;

      PROGRAMS.forEach((prog) => {
        const cardEl = mount.querySelector(`.tp-card[data-prog="${prog.key}"]`);
        renderSingleCard(cardEl, mountId, prog);
      });
    });
  }

  function init() {
    renderAllMounts();
    document.addEventListener("languageChanged", () => {
      renderAllMounts();
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-workspace-tab]")) {
        stopAllPlaying(null);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
