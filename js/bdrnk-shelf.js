/**
 * BDRNK Personal PDF Shelf (⭐ Mənim Rəfim) & Automatic Recent Reading History
 * Zero-login browser persistence (localStorage):
 *   - bdrnk_pdf_shelf_v1  : starred textbooks & lectures
 *   - bdrnk_pdf_recent_v1 : last 6 PDFs opened in Oxu Zalı
 * Full AZ / EN / RU support synced to languageChanged.
 */
(function initBdrnkPdfShelf() {
  "use strict";

  const SHELF_KEY = "bdrnk_pdf_shelf_v1";
  const RECENT_KEY = "bdrnk_pdf_recent_v1";
  const MAX_RECENT = 6;

  const UI = {
    az: {
      tab_label: "Mənim Rəfim",
      title: "⭐ Mənim Dərsliklərim və Mühazirələrim",
      subtitle: "Qeydiyyatsız — seçdiyiniz PDF və mühazirələr bu brauzerdə yadda saxlanılır.",
      f_all: "Hamısı",
      f_lectures: "Mühazirələr",
      f_books: "Dərsliklər",
      clear_all: "Hamısını təmizlə",
      kind_lecture: "Mühazirə",
      kind_book: "Dərslik",
      open_reader: "Oxu Zalı",
      star_add_title: "Mənim Rəfimə əlavə et",
      star_rem_title: "Rəfdən çıxar",
      added_toast: "⭐ Mənim Rəfimə əlavə olundu!",
      removed_toast: "Rəfdən çıxarıldı",
      cleared_toast: "Rəf təmizləndi",
      empty_title: "Rəfiniz hələ boşdur",
      empty_desc: "İstənilən mühazirə və ya dərsliyin üzərindəki ☆ işarəsinə klikləyin — dərhal burada toplanacaq.",
      go_lectures: "🎓 Mühazirələrə bax →",
      go_books: "📘 Dərs Vəsaitlərinə bax →",
      empty_filter: "Bu kateqoriyada hələ seçilmiş vəsait yoxdur.",
      recent_label: "🕒 Son oxunanlar:",
      recent_empty: "Oxu Zalında açdığınız son PDF-lər burada görünəcək.",
    },
    en: {
      tab_label: "My Shelf",
      title: "⭐ My Saved Textbooks & Lectures",
      subtitle: "No sign-up needed — bookmarked PDFs and lectures stay saved in this browser.",
      f_all: "All",
      f_lectures: "Lectures",
      f_books: "Textbooks",
      clear_all: "Clear all",
      kind_lecture: "Lecture",
      kind_book: "Textbook",
      open_reader: "Reading Room",
      star_add_title: "Add to My Shelf",
      star_rem_title: "Remove from My Shelf",
      added_toast: "⭐ Saved to My Shelf!",
      removed_toast: "Removed from My Shelf",
      cleared_toast: "Shelf cleared",
      empty_title: "Your shelf is empty",
      empty_desc: "Click the ☆ star icon on any lecture or textbook card to keep it handy here.",
      go_lectures: "🎓 Browse Lectures →",
      go_books: "📘 Browse Textbooks →",
      empty_filter: "No saved items in this category yet.",
      recent_label: "🕒 Recently read:",
      recent_empty: "PDFs you open in the Reading Room will appear here.",
    },
    ru: {
      tab_label: "Моя полка",
      title: "⭐ Мои учебники и лекции",
      subtitle: "Без регистрации — сохранённые PDF и лекции остаются в этом браузере.",
      f_all: "Все",
      f_lectures: "Лекции",
      f_books: "Учебники",
      clear_all: "Очистить всё",
      kind_lecture: "Лекция",
      kind_book: "Учебник",
      open_reader: "Читальный зал",
      star_add_title: "Добавить на мою полку",
      star_rem_title: "Убрать с полки",
      added_toast: "⭐ Добавлено на «Мою полку»!",
      removed_toast: "Убрано с полки",
      cleared_toast: "Полка очищена",
      empty_title: "Ваша полка пока пуста",
      empty_desc: "Нажмите ☆ на любой лекции или учебнике — материал сразу сохранится здесь.",
      go_lectures: "🎓 К лекциям →",
      go_books: "📘 К учебникам →",
      empty_filter: "В этой категории пока нет сохранённых материалов.",
      recent_label: "🕒 Недавно открытые:",
      recent_empty: "Открытые в читальном зале PDF будут появляться здесь.",
    },
  };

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

  function loadArray(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveArray(storageKey, arr) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(arr));
    } catch (_) {}
  }

  let shelfItems = loadArray(SHELF_KEY);
  let recentItems = loadArray(RECENT_KEY);
  let activeFilter = "all";
  let toastEl = null;
  let toastTimer = 0;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "bdrnk-shelf-toast";
      toastEl.className = "bshelf-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.classList.remove("is-visible");
    }, 1800);
  }

  function updateTabBadge() {
    const badge = document.getElementById("lib-shelf-count-badge");
    if (badge) badge.textContent = String(shelfItems.length);
    const btn = document.getElementById("lib-switch-shelf-btn");
    if (btn) {
      const txt = btn.querySelector(".lib-switch-text");
      if (txt) txt.textContent = UI[getLang()].tab_label;
    }
  }

  function isStarred(key) {
    return shelfItems.some((it) => it && it.key === key);
  }

  function syncButtons() {
    const ui = UI[getLang()];
    document.querySelectorAll(".bshelf-star-btn[data-shelf-key]").forEach((btn) => {
      const key = btn.getAttribute("data-shelf-key");
      const starred = isStarred(key);
      btn.classList.toggle("is-starred", starred);
      btn.setAttribute("aria-pressed", starred ? "true" : "false");
      const label = starred ? ui.star_rem_title : ui.star_add_title;
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
      btn.textContent = starred ? "⭐" : "☆";
    });
    updateTabBadge();
  }

  function toggle(item) {
    if (!item || !item.key) return false;
    const ui = UI[getLang()];
    const idx = shelfItems.findIndex((it) => it && it.key === item.key);
    let added = false;
    if (idx >= 0) {
      shelfItems.splice(idx, 1);
      showToast(ui.removed_toast);
    } else {
      shelfItems.unshift({
        key: String(item.key),
        kind: item.kind === "lectures" ? "lectures" : "books",
        title: String(item.title || "Tədris Vəsaiti"),
        author: String(item.author || ""),
        icon: String(item.icon || "📘"),
        url: String(item.url || ""),
      });
      added = true;
      showToast(ui.added_toast);
    }
    saveArray(SHELF_KEY, shelfItems);
    syncButtons();
    const pane = document.getElementById("library-shelf-pane");
    if (pane && pane.style.display !== "none") {
      renderPane();
    }
    return added;
  }

  function recordRecent(item) {
    if (!item || (!item.url && !item.title)) return;
    const cleanUrl = String(item.url || "").trim();
    const cleanTitle = String(item.title || "").trim();
    if (!cleanTitle || cleanUrl === "#") return;

    const entry = {
      key: String(item.key || cleanUrl || cleanTitle),
      kind: item.kind === "lectures" ? "lectures" : "books",
      title: cleanTitle,
      author: String(item.author || ""),
      icon: String(item.icon || "📘"),
      url: cleanUrl,
    };

    recentItems = [
      entry,
      ...recentItems.filter((r) => r && r.url !== entry.url && r.title !== entry.title),
    ].slice(0, MAX_RECENT);

    saveArray(RECENT_KEY, recentItems);

    const pane = document.getElementById("library-shelf-pane");
    if (pane && pane.style.display !== "none") {
      renderPane();
    }
  }

  function openItem(item) {
    if (!item || !item.url) return;
    if (typeof window.openDocumentReader === "function") {
      window.openDocumentReader(item.url, item.title, item.author || "BDRNK Elektron Kitabxana");
    } else {
      window.open(encodeURI(item.url), "_blank", "noopener,noreferrer");
    }
  }

  function jumpToLibraryView(view) {
    if (typeof window.__bdrnkSetLibraryView === "function") {
      window.__bdrnkSetLibraryView(view);
    }
  }

  function renderPane() {
    const pane = document.getElementById("library-shelf-pane");
    if (!pane) return;
    const ui = UI[getLang()];
    updateTabBadge();

    const filtered = shelfItems.filter((it) => {
      if (activeFilter === "all") return true;
      return it.kind === activeFilter;
    });

    let bodyHtml = "";
    if (shelfItems.length === 0) {
      bodyHtml = `
        <div class="bshelf-empty">
          <div class="bshelf-empty-icon" aria-hidden="true">⭐</div>
          <h4>${escapeHtml(ui.empty_title)}</h4>
          <p>${escapeHtml(ui.empty_desc)}</p>
          <div class="bshelf-empty-actions">
            <button type="button" class="bshelf-read-btn" style="flex:0 0 auto;" data-jump-view="lectures">${escapeHtml(ui.go_lectures)}</button>
            <button type="button" class="bshelf-filter-btn active" style="padding:10px 18px;" data-jump-view="books">${escapeHtml(ui.go_books)}</button>
          </div>
        </div>
      `;
    } else if (filtered.length === 0) {
      bodyHtml = `
        <div class="bshelf-empty">
          <div class="bshelf-empty-icon" aria-hidden="true">📂</div>
          <p>${escapeHtml(ui.empty_filter)}</p>
        </div>
      `;
    } else {
      bodyHtml = `<div class="bshelf-grid">${filtered
        .map((it, idx) => {
          const kindLabel = it.kind === "lectures" ? ui.kind_lecture : ui.kind_book;
          return `
            <article class="bshelf-card" data-shelf-idx="${idx}">
              <div class="bshelf-card-head">
                <div class="bshelf-card-icon" aria-hidden="true">${escapeHtml(it.icon || "📘")}</div>
                <div class="bshelf-card-body">
                  <span class="bshelf-kind-pill">${escapeHtml(kindLabel)}</span>
                  <h5 class="bshelf-card-title">${escapeHtml(it.title)}</h5>
                  ${it.author ? `<p class="bshelf-card-author">${escapeHtml(it.author)}</p>` : ""}
                </div>
              </div>
              <div class="bshelf-card-actions">
                <button type="button" class="bshelf-read-btn" data-shelf-open="${escapeHtml(it.key)}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                  <span>${escapeHtml(ui.open_reader)}</span>
                </button>
                <button type="button" class="bshelf-star-btn is-starred" data-shelf-remove="${escapeHtml(it.key)}" title="${escapeHtml(ui.star_rem_title)}" aria-label="${escapeHtml(ui.star_rem_title)}">⭐</button>
              </div>
            </article>
          `;
        })
        .join("")}</div>`;
    }

    const recentHtml = recentItems.length
      ? recentItems
          .map((r, i) => {
            const shortTitle = r.title.length > 26 ? r.title.slice(0, 24) + "…" : r.title;
            return `<button type="button" class="bshelf-recent-pill" data-recent-idx="${i}" title="${escapeHtml(r.title)}">${escapeHtml(r.icon || "📘")} ${escapeHtml(shortTitle)}</button>`;
          })
          .join("")
      : `<span class="bshelf-recent-empty">${escapeHtml(ui.recent_empty)}</span>`;

    pane.innerHTML = `
      <div class="bshelf-top-bar">
        <div class="bshelf-head-info">
          <h4>${escapeHtml(ui.title)}</h4>
          <p>${escapeHtml(ui.subtitle)}</p>
        </div>
        <div class="bshelf-controls">
          <button type="button" class="bshelf-filter-btn${activeFilter === "all" ? " active" : ""}" data-sf="all">${escapeHtml(ui.f_all)} (${shelfItems.length})</button>
          <button type="button" class="bshelf-filter-btn${activeFilter === "lectures" ? " active" : ""}" data-sf="lectures">${escapeHtml(ui.f_lectures)} (${shelfItems.filter((x) => x.kind === "lectures").length})</button>
          <button type="button" class="bshelf-filter-btn${activeFilter === "books" ? " active" : ""}" data-sf="books">${escapeHtml(ui.f_books)} (${shelfItems.filter((x) => x.kind === "books").length})</button>
          ${shelfItems.length > 0 ? `<button type="button" class="bshelf-clear-btn" id="bshelf-clear-all">${escapeHtml(ui.clear_all)}</button>` : ""}
        </div>
      </div>
      ${bodyHtml}
      <div class="bshelf-recent-box">
        <span class="bshelf-recent-label">${escapeHtml(ui.recent_label)}</span>
        <div class="bshelf-recent-list">${recentHtml}</div>
      </div>
    `;

    pane.querySelectorAll("[data-sf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-sf") || "all";
        renderPane();
      });
    });

    const clearBtn = pane.querySelector("#bshelf-clear-all");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        shelfItems = [];
        saveArray(SHELF_KEY, shelfItems);
        syncButtons();
        showToast(ui.cleared_toast);
        renderPane();
      });
    }

    pane.querySelectorAll("[data-jump-view]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToLibraryView(btn.getAttribute("data-jump-view")));
    });

    pane.querySelectorAll("[data-shelf-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-shelf-open");
        const found = shelfItems.find((x) => x.key === key);
        if (found) openItem(found);
      });
    });

    pane.querySelectorAll("[data-shelf-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-shelf-remove");
        const found = shelfItems.find((x) => x.key === key);
        if (found) toggle(found);
      });
    });

    pane.querySelectorAll("[data-recent-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-recent-idx"));
        if (recentItems[idx]) openItem(recentItems[idx]);
      });
    });
  }

  function init() {
    try {
      syncButtons();
      renderPane();
      document.addEventListener("languageChanged", () => {
        syncButtons();
        renderPane();
      });
    } catch (_) {}
  }

  window.bdrnkPdfShelf = {
    isStarred,
    toggle,
    recordRecent,
    renderPane,
    syncButtons,
    getCount: () => shelfItems.length,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
