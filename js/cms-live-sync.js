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
    document.dispatchEvent(new CustomEvent("bdrnk:cms-updated"));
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
    document.dispatchEvent(new CustomEvent("bdrnk:cms-updated"));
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
      if (typeof window.__bdrnkSyncLocalRequestStatuses === "function") {
        void window.__bdrnkSyncLocalRequestStatuses();
      }
    } finally {
      isSyncing = false;
    }
  }

  function getCurrentUiLang() {
    return (typeof window.currentLang === "string" && window.currentLang) ||
      document.documentElement.getAttribute("lang") ||
      "az";
  }

  window.__bdrnkFormatContactStatus = function (status, lang) {
    const l = lang || getCurrentUiLang();
    const st = String(status || "pending").toLowerCase();
    const map = {
      accepted: {
        az: "Müraciətiniz qəbul edildi",
        en: "Your request has been accepted",
        ru: "Ваше обращение принято",
        color: "#2563eb",
      },
      replied: {
        az: "Müraciətiniz cavablandırıldı",
        en: "Your request has been answered",
        ru: "Получен ответ на ваше обращение",
        color: "#10b981",
      },
      rejected: {
        az: "Müraciətiniz rədd edildi",
        en: "Your request was declined",
        ru: "Ваше обращение отклонено",
        color: "#e11d48",
      },
      pending: {
        az: "Qeydiyyata alındı · Baxılma mərhələsində",
        en: "Registered · Under departmental review",
        ru: "Зарегистрировано · На рассмотрении",
        color: "#d97706",
      },
    };
    const entry = map[st] || map.pending;
    return {
      status: st,
      label: entry[l] || entry.az,
      color: entry.color,
    };
  };

  window.__bdrnkCheckContactStatus = async function (code) {
    const normalized = String(code || "").trim().toUpperCase();
    if (!normalized) return null;
    try {
      const res = await fetch(`${REST_BASE}/rpc/get_contact_status`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({ p_tracking_code: normalized }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;
      if (data.length === 0) return { found: false };
      return { found: true, ...data[0] };
    } catch {
      return null;
    }
  };

  function showStatusNotificationToast(rec) {
    const lang = getCurrentUiLang();
    const fmt = window.__bdrnkFormatContactStatus(rec.status, lang);
    const existing = document.getElementById("bdrnk-status-toast");
    if (existing) existing.remove();

    const titleText =
      lang === "en"
        ? "Request Status Updated"
        : lang === "ru"
          ? "Статус обращения обновлён"
          : "Müraciətiniz üzrə yenilik";
    const viewBtnText =
      lang === "en" ? "View Status" : lang === "ru" ? "Открыть статус" : "Statusa bax";

    const toast = document.createElement("div");
    toast.id = "bdrnk-status-toast";
    toast.setAttribute("role", "status");
    toast.style.cssText =
      "position:fixed;bottom:22px;right:22px;z-index:99999;max-width:360px;width:calc(100vw - 32px);background:#0a1d37;color:#ffffff;border:1px solid rgba(207,169,94,0.45);border-radius:16px;padding:14px 16px;box-shadow:0 18px 40px rgba(4,12,24,0.45);font-family:inherit;font-size:13px;line-height:1.45;";

    const replyPreview = rec.admin_reply
      ? `<div style="margin-top:6px;padding:7px 9px;border-radius:8px;background:rgba(255,255,255,0.07);color:#e2e8f0;font-size:12px;max-height:72px;overflow:hidden;">${escapeHtml(
          String(rec.admin_reply).slice(0, 140)
        )}${String(rec.admin_reply).length > 140 ? "..." : ""}</div>`
      : "";

    toast.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
        <div>
          <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#f3d284;">🔔 ${escapeHtml(titleText)}</div>
          <div style="font-weight:700;margin-top:2px;">${escapeHtml(rec.id)}</div>
          <div style="margin-top:4px;font-weight:700;color:${fmt.color};">● ${escapeHtml(fmt.label)}</div>
        </div>
        <button type="button" data-toast-close style="background:transparent;border:none;color:#94a3b8;font-size:18px;line-height:1;cursor:pointer;padding:2px 4px;" aria-label="Bağla">×</button>
      </div>
      ${replyPreview}
      <div style="margin-top:10px;display:flex;justify-content:flex-end;">
        <button type="button" data-toast-view style="background:#cfa95e;color:#08182e;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;">${escapeHtml(viewBtnText)} →</button>
      </div>
    `;

    toast.querySelector("[data-toast-close]")?.addEventListener("click", () => toast.remove());
    toast.querySelector("[data-toast-view]")?.addEventListener("click", () => {
      toast.remove();
      if (typeof window.switchWorkspaceTab === "function") {
        window.switchWorkspaceTab("contact", { scrollToTop: false, updateUrl: true, focusAnchor: "request-tracker-form" });
      }
      setTimeout(() => {
        const inp = document.getElementById("request-tracker-input");
        const frm = document.getElementById("request-tracker-form");
        if (inp) inp.value = rec.id;
        if (frm) frm.dispatchEvent(new Event("submit", { cancelable: true }));
      }, 220);
    });

    document.body.appendChild(toast);
  }

  window.__bdrnkSyncLocalRequestStatuses = async function () {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("bdrnk_requests_v1") || "[]");
    } catch {
      return;
    }
    if (!Array.isArray(list) || list.length === 0) return;

    let changed = false;
    let notifyTarget = null;
    const checkCount = Math.min(list.length, 5);

    for (let i = 0; i < checkCount; i++) {
      const rec = list[i];
      if (!rec || !rec.id) continue;
      const remote = await window.__bdrnkCheckContactStatus(rec.id);
      if (!remote || !remote.found) continue;

      const nextStatus = remote.status || "pending";
      const nextReply = remote.admin_reply || "";
      const nextKey = `${nextStatus}|${nextReply}`;
      const prevKey = rec.__lastNotifiedKey || "pending|";

      if (rec.status !== nextStatus || (rec.admin_reply || "") !== nextReply || rec.__lastNotifiedKey !== nextKey) {
        changed = true;
      }

      rec.status = nextStatus;
      rec.admin_reply = nextReply;
      rec.replied_at = remote.replied_at || rec.replied_at || null;
      if (remote.department) rec.dept = remote.department;
      rec.status_az = window.__bdrnkFormatContactStatus(nextStatus, "az").label;
      rec.status_en = window.__bdrnkFormatContactStatus(nextStatus, "en").label;
      rec.status_ru = window.__bdrnkFormatContactStatus(nextStatus, "ru").label;

      if (nextKey !== prevKey && (nextStatus !== "pending" || Boolean(nextReply))) {
        notifyTarget = rec;
      }
      rec.__lastNotifiedKey = nextKey;
    }

    if (changed) {
      try {
        localStorage.setItem("bdrnk_requests_v1", JSON.stringify(list.slice(0, 20)));
      } catch {}
      if (typeof window.__bdrnkRenderEcabinetRequests === "function") {
        window.__bdrnkRenderEcabinetRequests();
      }
    }
    if (notifyTarget) {
      showStatusNotificationToast(notifyTarget);
    }
  };

  window.__bdrnkSendContactToCms = async function (payload) {
    const fullBody = {
      sender_name: payload.sender_name,
      email: payload.email,
      phone: payload.phone || null,
      message: payload.message,
      tracking_code: payload.tracking_code || null,
      department: payload.department || null,
      is_read: false,
    };
    try {
      const res = await fetch(`${REST_BASE}/contact_messages`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(fullBody),
      });
      if (!res.ok) {
        // Fallback if migration 003 columns are not applied yet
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
      }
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
