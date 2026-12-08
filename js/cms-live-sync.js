/**
 * BDRNK Real-Time Content Synchronization
 * Fetches published content from Supabase REST and synchronizes active sections cleanly.
 */
(function initBdrnkLiveSync() {
  const SUPABASE_URL = "https://ailnbdsvwttobipfegpz.supabase.co";
  const SUPABASE_KEY = "sb_publishable_5HYCeldIzTC9Txfx55w-PQ_ED6gazpu";
  const REST_BASE = `${SUPABASE_URL}/rest/v1`;

  let isSyncing = false;

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatAzDate(iso) {
    if (!iso) return "";
    const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
    if (Number.isNaN(d.getTime())) return iso;
    const months = [
      "Yanvar", "Fevral", "Mart", "Aprel", "May", "İyun",
      "İyul", "Avqust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr",
    ];
    return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  async function fetchTable(table, query) {
    try {
      const res = await fetch(`${REST_BASE}/${table}?${query}`, {
        headers: {
          apikey: SUPABASE_KEY,
          Accept: "application/json",
        },
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }

  function mergeCmsNews(rows) {
    if (!rows || !Array.isArray(window.__bdrnkNewsData)) return;
    const arr = window.__bdrnkNewsData;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i] && arr[i].__cms) arr.splice(i, 1);
    }

    const mapped = rows.map((r) => {
      const cleanText = String(r.content || "").replace(/[#*_`]/g, "").trim();
      const shortDesc = cleanText.length > 160 ? `${cleanText.slice(0, 157)}...` : cleanText;
      const formattedDate = formatAzDate(r.date || r.created_at);
      return {
        __cms: true,
        id: `cms-news-${r.id}`,
        official_id: `cms_${r.id}`,
        title_az: r.title,
        title_en: r.title,
        title_ru: r.title,
        desc_az: shortDesc,
        desc_en: shortDesc,
        desc_ru: shortDesc,
        full_az: r.content,
        full_en: r.content,
        full_ru: r.content,
        date: formattedDate,
        date_az: formattedDate,
        date_en: formattedDate,
        date_ru: formattedDate,
        image: r.image_url || "news1.webp",
        tag_az: r.category || "Xəbər",
        tag_en: r.category || "News",
        tag_ru: r.category || "Новость",
      };
    });

    if (mapped.length > 0) {
      arr.unshift(...mapped);
    }
    if (typeof window.__bdrnkRefreshNews === "function") {
      window.__bdrnkRefreshNews();
    }
  }

  function mergeCmsLibrary(rows) {
    if (!rows || !Array.isArray(window.__bdrnkLibraryData)) return;
    const arr = window.__bdrnkLibraryData;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i] && arr[i].__cms) arr.splice(i, 1);
    }

    const mapped = rows.map((r) => {
      const subj = String(r.subject || "").toLowerCase();
      let category = "texniki";
      if (subj.includes("fizik")) category = "fizika";
      else if (subj.includes("riyaz")) category = "riyaziyyat";
      else if (subj.includes("informat") || subj.includes("komp") || subj.includes("it")) category = "informatika";
      else if (subj.includes("rabit") || subj.includes("telekom") || subj.includes("poçt")) category = "rabite";
      else if (subj.includes("nəqliy") || subj.includes("avto")) category = "neqliyyat";
      else if (subj.includes("dil") || subj.includes("tarix") || subj.includes("ədəbiyyat")) category = "humanitar";

      return {
        __cms: true,
        id: `cms-lib-${r.id}`,
        title_az: r.title,
        title_en: r.title,
        title_ru: r.title,
        author_az: `Müəllif: ${r.author}`,
        author_en: `Author: ${r.author}`,
        author_ru: `Автор: ${r.author}`,
        category,
        icon: "📘",
        url: r.file_url,
      };
    });

    if (mapped.length > 0) {
      arr.unshift(...mapped);
    }
    if (typeof window.__bdrnkRefreshLibrary === "function") {
      window.__bdrnkRefreshLibrary();
    }
  }

  function extractYoutubeId(url) {
    const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : null;
  }

  function mergeCmsGallery(rows) {
    if (!rows || !window.galleryData) return;
    const validCats = ["events", "exam", "rooms", "study"];
    for (const cat of validCats) {
      const list = window.galleryData[cat];
      if (!Array.isArray(list)) continue;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i] && list[i].__cms) list.splice(i, 1);
      }
    }

    const buckets = { events: [], exam: [], rooms: [], study: [] };
    rows.forEach((r) => {
      const cat = validCats.includes(r.category) ? r.category : "events";
      const label = r.title || "";
      const baseItem = {
        __cms: true,
        label,
        label_az: label,
        label_en: label,
        label_ru: label,
        badge: r.badge || undefined,
      };

      if (r.media_type === "video") {
        const ytId = extractYoutubeId(r.media_url);
        if (ytId) {
          buckets[cat].push({
            ...baseItem,
            type: "youtube",
            id: ytId,
            subject: r.badge || "Video",
          });
        } else if (/facebook\.com/i.test(String(r.media_url))) {
          buckets[cat].push({
            ...baseItem,
            type: "facebook",
            embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(r.media_url)}&show_text=0`,
            url: r.media_url,
          });
        } else {
          buckets[cat].push({
            ...baseItem,
            type: "video",
            src: r.media_url,
            poster: r.poster_url || undefined,
          });
        }
      } else {
        buckets[cat].push({
          ...baseItem,
          type: "image",
          src: r.media_url,
        });
      }
    });

    for (const cat of validCats) {
      if (buckets[cat].length > 0 && Array.isArray(window.galleryData[cat])) {
        window.galleryData[cat].unshift(...buckets[cat]);
      }
    }

    if (typeof window.__bdrnkRefreshGalleryCounts === "function") {
      window.__bdrnkRefreshGalleryCounts();
    }

    const overlay = document.getElementById("gal-panel-overlay");
    if (
      overlay &&
      overlay.classList.contains("active") &&
      window.__bdrnkActiveGalleryCat &&
      typeof window.__bdrnkOpenGalleryPanel === "function"
    ) {
      window.__bdrnkOpenGalleryPanel(window.__bdrnkActiveGalleryCat);
    }
  }

  function renderDynamicPanel(panelId, sectionId, titleText, subtitleText, rows, renderCard) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    let wrap = document.getElementById(sectionId);
    if (!rows || rows.length === 0) {
      if (wrap) wrap.remove();
      return;
    }

    if (!wrap) {
      wrap = document.createElement("section");
      wrap.id = sectionId;
      wrap.className = "section relative py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-900/[0.06] dark:border-white/[0.06]";
      panel.appendChild(wrap);
    }

    wrap.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-5">
        <div class="space-y-1">
          <span class="struct-dept-tag">✨ CANLI YENİLƏNƏN BÖLMƏ</span>
          <h3 class="font-display text-2xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(titleText)}</h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400">${escapeHtml(subtitleText)}</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${rows.map(renderCard).join("")}
        </div>
      </div>
    `;
  }

  function syncMemorandums(rows) {
    renderDynamicPanel(
      "panel-international",
      "cms-live-memorandums",
      "Yeni Tərəfdaşlıq Memorandumları",
      "Kollec tərəfindən imzalanmış cari əməkdaşlıq sazişləri",
      rows,
      (m) => `
        <article class="portal-hub-card">
          <span class="portal-hub-tag">🤝 ${escapeHtml(formatAzDate(m.sign_date))}</span>
          <h4 class="portal-hub-title">${escapeHtml(m.partner_name)}</h4>
          <p class="portal-hub-desc">${escapeHtml(m.description)}</p>
          ${
            m.doc_url
              ? `<a href="${escapeHtml(m.doc_url)}" target="_blank" rel="noopener noreferrer" class="portal-hub-link">📄 Saziş Sənədi (PDF) ↗</a>`
              : ""
          }
        </article>
      `
    );
  }

  function syncInternships(rows) {
    renderDynamicPanel(
      "panel-majors",
      "cms-live-internships",
      "İstehsalat Təcrübəsi Bazaları (Yenilənən)",
      "Müəssisələr, tələbə yerləri və rəsmi təcrübə qaydaları",
      rows,
      (i) => `
        <article class="portal-hub-card">
          <span class="portal-hub-tag">🏭 ${escapeHtml(i.student_count)} Tələbə Yeri</span>
          <h4 class="portal-hub-title">${escapeHtml(i.enterprise_name)}</h4>
          <p class="portal-hub-desc"><strong>${escapeHtml(i.specialty)}</strong> — ${escapeHtml(i.details)}</p>
          ${
            i.doc_url
              ? `<a href="${escapeHtml(i.doc_url)}" target="_blank" rel="noopener noreferrer" class="portal-hub-link">📑 Təcrübə Qaydaları (PDF) ↗</a>`
              : ""
          }
        </article>
      `
    );
  }

  function syncAdmissions(rows) {
    renderDynamicPanel(
      "panel-admission",
      "cms-live-admissions",
      "Cari Qəbul Planı və Rəsmi Kvotalar",
      "Aktiv tədris ili üzrə DİM qəbul şərtləri və plan yerləri",
      rows,
      (a) => {
        const specs = Array.isArray(a.specialty_list) ? a.specialty_list : [];
        const total = specs.reduce((acc, s) => acc + (Number(s.quota) || 0), 0);
        return `
          <article class="portal-hub-card">
            <span class="portal-hub-tag">🎓 ${escapeHtml(a.year)} · ${escapeHtml(a.status)}</span>
            <h4 class="portal-hub-title">${specs.length} İxtisas · ${total} Plan Yeri</h4>
            <p class="portal-hub-desc">${escapeHtml(a.quota_info)}</p>
            ${
              a.admission_rules_pdf
                ? `<a href="${escapeHtml(a.admission_rules_pdf)}" target="_blank" rel="noopener noreferrer" class="portal-hub-link">📄 Qəbul Qaydaları (PDF) ↗</a>`
                : ""
            }
          </article>
        `;
      }
    );
  }

  async function runSync() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const [newsRows, libRows, galRows, memRows, intRows, admRows] = await Promise.all([
        fetchTable("news", "is_published=eq.true&order=date.desc"),
        fetchTable("library", "is_published=eq.true&order=created_at.desc"),
        fetchTable("gallery_items", "is_published=eq.true&order=event_date.desc"),
        fetchTable("memorandums", "is_published=eq.true&order=sign_date.desc"),
        fetchTable("internships", "is_published=eq.true&order=created_at.desc"),
        fetchTable("admissions", "status=eq.Aktiv&order=year.desc"),
      ]);

      if (newsRows) mergeCmsNews(newsRows);
      if (libRows) mergeCmsLibrary(libRows);
      if (galRows) mergeCmsGallery(galRows);
      if (memRows) syncMemorandums(memRows);
      if (intRows) syncInternships(intRows);
      if (admRows) syncAdmissions(admRows);
    } finally {
      isSyncing = false;
    }
  }

  window.__bdrnkSendContactToCms = async function (payload) {
    try {
      await fetch(`${REST_BASE}/contact_messages`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          sender_name: payload.sender_name,
          email: payload.email,
          phone: payload.phone || null,
          message: payload.message,
          is_read: false,
        }),
      });
    } catch {
      // Non-fatal fallback: FormSubmit still delivers email
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void runSync());
  } else {
    void runSync();
  }

  window.setInterval(() => {
    if (!document.hidden) void runSync();
  }, 20000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) void runSync();
  });
})();
