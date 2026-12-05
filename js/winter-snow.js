/**
 * BDRNK Delicate New Year Snow Effect (js/winter-snow.js)
 * Smooth, adaptive light/dark Canvas snowfall with zero per-frame GC allocation,
 * clamped delta-time for 60-144Hz parity, and top-bar toggle control.
 */
(function initWinterSnow() {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const STORAGE_KEY = "bdrnk_winter_snow";
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getSavedState() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "off") return false;
      if (saved === "on") return true;
    } catch (_) {
      // Ignore storage access restrictions
    }
    return !REDUCED_MOTION;
  }

  function saveState(enabled) {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    } catch (_) {
      // Ignore storage access restrictions
    }
  }

  let isEnabled = getSavedState();
  document.documentElement.classList.toggle("winter-decor-off", !isEnabled);
  let isDarkTheme = false;

  function detectDarkTheme() {
    const html = document.documentElement;
    const body = document.body;
    isDarkTheme =
      html.classList.contains("dark") ||
      html.classList.contains("dark-mode") ||
      (body && body.classList.contains("dark-mode"));
  }
  detectDarkTheme();

  // Create transparent, pointer-safe snow overlay canvas
  const canvas = document.createElement("canvas");
  canvas.id = "bdrnk-winter-snow";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = [
    "position:fixed",
    "inset:0",
    "width:100%",
    "height:100%",
    "pointer-events:none",
    "z-index:45",
    "transition:opacity 0.45s ease",
    "opacity:" + (isEnabled ? "1" : "0"),
  ].join(";");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let vw = window.innerWidth || 1280;
  let vh = window.innerHeight || 800;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function getTargetCount(width) {
    if (width >= 1024) return 64;
    if (width >= 640) return 42;
    return 28;
  }

  function createFlake(startTop) {
    const roll = Math.random();
    let layer = 1;
    let radius = 2.2;
    let speed = 30;
    let alpha = 0.55;
    let isCrystal = false;

    if (roll < 0.46) {
      // Far gentle mist layer
      layer = 0;
      radius = 1.0 + Math.random() * 0.85;
      speed = 16 + Math.random() * 11;
      alpha = 0.28 + Math.random() * 0.24;
    } else if (roll < 0.82) {
      // Mid soft feathered flake layer
      layer = 1;
      radius = 1.85 + Math.random() * 1.4;
      speed = 24 + Math.random() * 16;
      alpha = 0.44 + Math.random() * 0.28;
    } else {
      // Near delicate 6-pointed crystalline snowflakes
      layer = 2;
      isCrystal = true;
      radius = 3.4 + Math.random() * 2.1;
      speed = 32 + Math.random() * 18;
      alpha = 0.54 + Math.random() * 0.30;
    }

    return {
      layer,
      isCrystal,
      x: Math.random() * vw,
      y: startTop ? -12 - Math.random() * 40 : Math.random() * vh,
      radius,
      vy: speed,
      swayAmp: (0.25 + layer * 0.22) * (10 + Math.random() * 14),
      swayFreq: 0.45 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.55,
      alpha,
      goldTint: layer === 2 && Math.random() < 0.22,
    };
  }

  function resetFlake(flake) {
    flake.x = Math.random() * vw;
    flake.y = -14 - Math.random() * 24;
    flake.phase = Math.random() * Math.PI * 2;
  }

  // Pre-allocated pool avoids per-frame GC allocations
  const pool = [];
  function syncPoolSize() {
    const target = getTargetCount(vw);
    while (pool.length < target) {
      pool.push(createFlake(false));
    }
    if (pool.length > target) {
      pool.length = target;
    }
  }

  function resizeCanvas() {
    vw = window.innerWidth || 1280;
    vh = window.innerHeight || 800;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(vw * dpr));
    canvas.height = Math.max(1, Math.floor(vh * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncPoolSize();
  }
  resizeCanvas();

  function drawCrystal(x, y, r, rot, alpha, goldTint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    if (isDarkTheme) {
      ctx.strokeStyle = goldTint
        ? "rgba(232, 204, 142, " + alpha.toFixed(3) + ")"
        : "rgba(238, 247, 255, " + alpha.toFixed(3) + ")";
      ctx.shadowColor = "rgba(186, 222, 255, " + (alpha * 0.45).toFixed(3) + ")";
      ctx.shadowBlur = 4;
    } else {
      ctx.strokeStyle = goldTint
        ? "rgba(184, 147, 74, " + (alpha * 0.85).toFixed(3) + ")"
        : "rgba(116, 166, 218, " + alpha.toFixed(3) + ")";
      ctx.shadowColor = "rgba(255, 255, 255, " + (alpha * 0.9).toFixed(3) + ")";
      ctx.shadowBlur = 3;
    }

    ctx.lineWidth = Math.max(0.85, r * 0.19);
    ctx.lineCap = "round";

    const branchLen = r * 0.42;
    const branchAt = r * 0.56;
    const armStep = Math.PI / 3;

    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const ang = k * armStep;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      ctx.moveTo(0, 0);
      ctx.lineTo(cos * r, sin * r);

      const bx = cos * branchAt;
      const by = sin * branchAt;
      const b1 = ang + 0.55;
      const b2 = ang - 0.55;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(b1) * branchLen, by + Math.sin(b1) * branchLen);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(b2) * branchLen, by + Math.sin(b2) * branchLen);
    }
    ctx.stroke();

    // Crisp center glint
    ctx.fillStyle = isDarkTheme
      ? "rgba(255, 255, 255, " + Math.min(1, alpha + 0.12).toFixed(3) + ")"
      : "rgba(255, 255, 255, " + Math.min(1, alpha + 0.15).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.9, r * 0.18), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSoftFlake(x, y, r, alpha) {
    if (isDarkTheme) {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 1.45);
      grad.addColorStop(0, "rgba(255, 255, 255, " + alpha.toFixed(3) + ")");
      grad.addColorStop(0.5, "rgba(216, 236, 255, " + (alpha * 0.55).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(216, 236, 255, 0)");
      ctx.fillStyle = grad;
    } else {
      // Frosted ice-blue edge + luminous core stays visible over both light and dark bands
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 1.5);
      grad.addColorStop(0, "rgba(255, 255, 255, " + Math.min(0.95, alpha + 0.15).toFixed(3) + ")");
      grad.addColorStop(0.48, "rgba(148, 192, 236, " + (alpha * 0.72).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(148, 192, 236, 0)");
      ctx.fillStyle = grad;
    }

    ctx.beginPath();
    ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  let rafId = 0;
  let lastTs = 0;
  let elapsed = 0;

  function tick(ts) {
    if (!isEnabled || document.hidden) {
      rafId = 0;
      lastTs = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    elapsed += dt;

    ctx.clearRect(0, 0, vw, vh);

    const breeze = Math.sin(elapsed * 0.25) * 6;
    for (let i = 0; i < pool.length; i++) {
      const f = pool[i];
      f.y += f.vy * dt;
      f.phase += f.swayFreq * dt;
      f.x += (Math.sin(f.phase) * f.swayAmp + breeze * (0.4 + f.layer * 0.3)) * dt;
      f.rot += f.rotSpeed * dt;

      if (f.y - f.radius * 2 > vh) {
        resetFlake(f);
      } else if (f.x < -16) {
        f.x = vw + 12;
      } else if (f.x > vw + 16) {
        f.x = -12;
      }

      if (f.isCrystal) {
        drawCrystal(f.x, f.y, f.radius, f.rot, f.alpha, f.goldTint);
      } else {
        drawSoftFlake(f.x, f.y, f.radius, f.alpha);
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!isEnabled || document.hidden || rafId) return;
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    ctx.clearRect(0, 0, vw, vh);
  }

  function syncToggleUI() {
    const btn = document.getElementById("winter-snow-toggle");
    if (!btn) return;
    btn.classList.toggle("is-active", isEnabled);
    btn.setAttribute("aria-pressed", isEnabled ? "true" : "false");
    btn.style.opacity = isEnabled ? "1" : "0.62";
  }

  function setEnabled(nextState) {
    isEnabled = Boolean(nextState);
    saveState(isEnabled);
    document.documentElement.classList.toggle("winter-decor-off", !isEnabled);
    canvas.style.opacity = isEnabled ? "1" : "0";
    syncToggleUI();
    if (isEnabled) {
      startLoop();
    } else {
      window.setTimeout(() => {
        if (!isEnabled) stopLoop();
      }, 460);
    }
  }

  function bindToggleButton() {
    const btn = document.getElementById("winter-snow-toggle");
    if (!btn) return;
    syncToggleUI();
    btn.addEventListener("click", () => setEnabled(!isEnabled));
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (isEnabled) {
      startLoop();
    }
  });

  // Watch dark/light theme toggles cleanly
  if (typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver(detectDarkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (document.body) {
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindToggleButton);
  } else {
    bindToggleButton();
  }

  window.bdrnkWinterSnow = {
    enable: () => setEnabled(true),
    disable: () => setEnabled(false),
    toggle: () => setEnabled(!isEnabled),
    isEnabled: () => isEnabled,
  };

  if (isEnabled) {
    startLoop();
  }
})();
