/**
 * BDRNK Interactive Crystal Chime Ornaments (Büllur Zənglər)
 * Hangs 6 delicate gold & frosted-ice pendants from the outer margins of #site-header.
 * Damped pendulum physics auto-stops when settled (0% idle CPU).
 * Plays a soft crystalline chime via Web Audio API ONLY on user click.
 * Respects existing #winter-snow-toggle (html.winter-decor-off).
 */
(function initWinterChimes() {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ORNAMENTS = [
    { slot: "l0", len: 28, shape: "bauble", color: "#E4C472", freq: 659.25 },
    { slot: "l1", len: 50, shape: "diamond", color: "#BAE6FD", freq: 783.99 },
    { slot: "l2", len: 34, shape: "star", color: "#FBE6AA", freq: 880.0 },
    { slot: "r2", len: 32, shape: "star", color: "#FBE6AA", freq: 987.77 },
    { slot: "r1", len: 54, shape: "diamond", color: "#7DD3FC", freq: 1046.5 },
    { slot: "r0", len: 26, shape: "bauble", color: "#E4C472", freq: 1174.66 },
  ];

  const SPARK_COLORS = ["#FBE6AA", "#E4C472", "#FFFFFF", "#BAE6FD", "#7DD3FC"];

  let audioCtx = null;

  function playBellChime(freq) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;

      // Fundamental warm crystal tone
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(0.05, now + 0.015);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.96);

      // Delicate harmonic shimmer overtone
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(0.018, now + 0.012);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start(now);
      osc2.stop(now + 0.52);
    } catch (_) {
      // Ignore audio errors if restricted by browser policy
    }
  }

  function spawnStardust(el) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.bottom - rect.height * 0.35;
    for (let i = 0; i < 12; i++) {
      const spark = document.createElement("span");
      spark.className = "bdrnk-chime-spark";
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.45;
      const dist = 22 + Math.random() * 34;
      spark.style.left = `${cx}px`;
      spark.style.top = `${cy}px`;
      spark.style.background = SPARK_COLORS[i % SPARK_COLORS.length];
      spark.style.boxShadow = `0 0 8px ${SPARK_COLORS[i % SPARK_COLORS.length]}`;
      spark.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty("--dy", `${(Math.sin(angle) * dist + 14).toFixed(1)}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 760);
    }
  }

  function buildOrnamentSvg(cfg) {
    if (cfg.shape === "star") {
      return `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l2.1 6.7L21 11l-6.9 2.3L12 20l-2.1-6.7L3 11l6.9-2.3z" fill="${cfg.color}" stroke="#FFFBEB" stroke-width="0.9"/>
      </svg>`;
    }
    if (cfg.shape === "diamond") {
      return `<svg width="20" height="25" viewBox="0 0 24 30" aria-hidden="true">
        <polygon points="12,1 23,15 12,29 1,15" fill="${cfg.color}" fill-opacity="0.34" stroke="${cfg.color}" stroke-width="1.6"/>
        <line x1="12" y1="1" x2="12" y2="29" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="1"/>
        <line x1="6" y1="15" x2="18" y2="15" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="0.8"/>
      </svg>`;
    }
    return `<span class="bdrnk-chime-bauble" style="display:block;width:20px;height:20px;border-radius:9999px;background:radial-gradient(circle at 32% 30%,#FFFFFF 0%,${cfg.color} 55%,#7A5B22 100%);border:1px solid rgba(255,255,255,0.68);box-shadow:0 0 12px rgba(228,196,114,0.45);" aria-hidden="true"></span>`;
  }

  function mountChimes() {
    const header = document.getElementById("site-header");
    if (!header || document.getElementById("bdrnk-chimes-layer")) return;

    const layer = document.createElement("div");
    layer.id = "bdrnk-chimes-layer";
    layer.className = "bdrnk-chimes-layer";
    layer.setAttribute("aria-label", "İnteraktiv büllur zənglər");

    const states = [];
    let rafId = 0;
    let lastTs = 0;

    function tick(ts) {
      if (REDUCED_MOTION) {
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      let moving = false;
      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        const acc = -15.5 * s.angle - 1.45 * s.vel;
        s.vel += acc * dt;
        s.angle += s.vel * dt;
        if (Math.abs(s.angle) > 0.0015 || Math.abs(s.vel) > 0.0015) {
          moving = true;
        } else {
          s.angle = 0;
          s.vel = 0;
        }
        s.el.style.transform = `rotate(${(s.angle * 26).toFixed(2)}deg)`;
      }

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTs = 0;
      }
    }

    function wakeLoop() {
      if (REDUCED_MOTION || rafId) return;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    ORNAMENTS.forEach((cfg, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bdrnk-chime-btn";
      btn.setAttribute("data-slot", cfg.slot);
      btn.setAttribute("aria-label", `Büllur zəng ${idx + 1}`);
      btn.setAttribute("title", "Klikləyin ✨");
      btn.innerHTML = `
        <span class="bdrnk-chime-cap" aria-hidden="true"></span>
        <span class="bdrnk-chime-cord" style="height:${cfg.len}px;" aria-hidden="true"></span>
        <span class="bdrnk-chime-head">${buildOrnamentSvg(cfg)}</span>
      `;
      layer.appendChild(btn);

      const st = {
        el: btn,
        angle: REDUCED_MOTION ? 0 : (idx % 2 === 0 ? 1 : -1) * 0.14,
        vel: 0,
      };
      states.push(st);

      btn.addEventListener("mouseenter", () => {
        if (REDUCED_MOTION) return;
        st.vel += (Math.random() < 0.5 ? -1 : 1) * 1.85;
        wakeLoop();
      });

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        playBellChime(cfg.freq);
        spawnStardust(btn);
        if (!REDUCED_MOTION) {
          st.vel += (st.vel >= 0 ? 1 : -1) * 3.6;
          wakeLoop();
        }
      });
    });

    header.appendChild(layer);
    if (!REDUCED_MOTION) wakeLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountChimes);
  } else {
    mountChimes();
  }
})();
