(function () {
  "use strict";

  const data = typeof PORTFOLIO_DATA !== "undefined" ? PORTFOLIO_DATA : null;
  if (!data) return;

  document.body.classList.add("js-enabled");

  const SVG_NS = "http://www.w3.org/2000/svg";
  const hasValue = (s) => typeof s === "string" && s.trim().length > 0;
  const reducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const finePointer = () =>
    Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  const isLocal = () => {
    const h = window.location.hostname;
    return h === "" || h === "localhost" || h === "127.0.0.1";
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === "string") n.textContent = text;
    return n;
  }

  function svgEl(tag, attrs) {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, String(attrs[k])));
    return n;
  }

  function icon(type) {
    const s = svgEl("svg", {
      viewBox: "0 0 20 20",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    const p = (d) => s.appendChild(svgEl("path", { d }));
    if (type === "sun") {
      s.appendChild(svgEl("circle", { cx: 10, cy: 10, r: 3.4 }));
      p("M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M15.3 4.7l-1 1M5.7 14.3l-1 1");
    } else if (type === "moon") {
      p("M16.2 12.1A6.8 6.8 0 0 1 7.9 3.8a6.9 6.9 0 1 0 8.3 8.3z");
    } else if (type === "download") {
      p("M10 3v9.5M6 9l4 4 4-4M3.5 16h13");
    } else if (type === "copy") {
      s.appendChild(svgEl("rect", { x: 7, y: 7, width: 9, height: 9, rx: 1.5 }));
      p("M4 13V4.5A1.5 1.5 0 0 1 5.5 3H14");
    } else if (type === "code") {
      p("M7 6L3 10l4 4M13 6l4 4-4 4");
    } else if (type === "database") {
      s.appendChild(svgEl("ellipse", { cx: 10, cy: 5, rx: 6, ry: 2.5 }));
      p("M4 5v5c0 1.38 2.69 2.5 6 2.5s6-1.12 6-2.5V5M4 10v5c0 1.38 2.69 2.5 6 2.5s6-1.12 6-2.5v-5");
    } else if (type === "wrench") {
      p("M12.2 3.8a4 4 0 0 0-4.9 4.9L3.5 12.5a1.6 1.6 0 0 0 2.3 2.3l3.8-3.8a4 4 0 0 0 4.9-4.9l-2.3 2.3-2-2 2.3-2.3z");
    } else if (type === "layers") {
      p("M10 3l7 4-7 4-7-4 7-4zM3 10.5l7 4 7-4M3 14l7 4 7-4");
    } else if (type === "shield") {
      p("M10 2.5l6 2.5v4.8c0 3.7-2.5 6.8-6 7.7-3.5-.9-6-4-6-7.7V5l6-2.5zM7.5 10l1.8 1.8 3.5-3.6");
    } else if (type === "trophy") {
      p("M6 3h8v4a4 4 0 0 1-8 0V3zM6 5H3.5v1.5A2.5 2.5 0 0 0 6 9M14 5h2.5v1.5A2.5 2.5 0 0 1 14 9M10 11v4M7 17h6");
    } else if (type === "medal") {
      s.appendChild(svgEl("circle", { cx: 10, cy: 11.5, r: 4.5 }));
      p("M7.5 7.5L5.5 3h9l-2 4.5");
    } else if (type === "star") {
      p("M10 3l2.1 4.3 4.7.7-3.4 3.3.8 4.7L10 13.8 5.8 16l.8-4.7-3.4-3.3 4.7-.7L10 3z");
    }
    return s;
  }

  function highlightText(text, terms) {
    const frag = document.createDocumentFragment();
    let remaining = text;
    if (!terms || !terms.length) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }
    const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
    const parts = remaining.split(pattern);
    parts.forEach((part) => {
      if (terms.includes(part)) frag.appendChild(el("span", "hl", part));
      else frag.appendChild(document.createTextNode(part));
    });
    return frag;
  }

  function actionLink(label, href, cls, opts) {
    const o = opts || {};
    const a = el("a", cls);
    a.href = href;
    if (o.download) a.setAttribute("download", o.downloadName || "");
    if (o.external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    if (o.icon) a.appendChild(icon(o.icon));
    a.appendChild(document.createTextNode(label));
    if (o.external) a.appendChild(document.createTextNode(" ↗"));
    return a;
  }

  function slideHeader(eyebrow, heading, id, hint) {
    const h = el("div", "slide-header");
    h.append(el("span", "slide-eyebrow", eyebrow));
    const title = el("h2", "slide-title", heading);
    if (id) title.id = id;
    h.appendChild(title);
    if (hint) h.appendChild(el("p", "slide-subhint", hint));
    return h;
  }

  /* ------------------------------------------------------------------------
     Toast & Clipboard
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => t.classList.remove("is-visible"), 2000);
  }

  function copyText(text, msg) {
    const fallback = () =>
      new Promise((res, rej) => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          const ok = document.execCommand("copy");
          ta.remove();
          ok ? res() : rej();
        } catch (e) {
          ta.remove();
          rej(e);
        }
      });
    const p =
      navigator.clipboard && window.isSecureContext
        ? navigator.clipboard.writeText(text).catch(fallback)
        : fallback();
    p.then(() => showToast(msg)).catch(() => showToast("Select text to copy"));
  }

  /* ------------------------------------------------------------------------
     Precision Cursor-Origin Constellation Engine (v18, 60/120fps, no blur)
     ------------------------------------------------------------------------ */
  function setupCanvas() {
    if (window.__bgCanvasInit) return () => {};
    window.__bgCanvasInit = true;

    try {
      const canvas = document.getElementById("bg-canvas");
      if (!canvas || !canvas.getContext) return () => {};
      const ctx = canvas.getContext("2d");

      const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      let reduced = mq ? mq.matches : false;
      let vw = 0;
      let vh = 0;
      let nodes = [];
      let trail = [];
      let waves = [];
      let raf = null;
      let hidden = document.hidden;
      let resizeTimer = null;
      let lastTime = performance.now();
      let touchFadeTimer = null;

      const cursor = {
        x: -9999,
        y: -9999,
        active: false,
        alpha: 0,
        lastTrailX: -9999,
        lastTrailY: -9999,
        isTouch: false
      };

      function getPalette() {
        const dark = document.documentElement.dataset.theme === "dark";
        const accent = document.documentElement.dataset.accent || "oxford";
        if (dark) {
          const accentMap = {
            oxford: "143, 180, 232",
            forest: "110, 231, 183",
            graphite: "228, 228, 231"
          };
          return {
            neutralRgb: "235, 235, 230",
            accentRgb: accentMap[accent] || accentMap.oxford,
            ambientDotMin: 0.3,
            ambientDotMax: 0.42,
            ambientLinkMax: 0.15,
            beamOriginAlpha: 0.62,
            beamEndAlpha: 0.14,
            anchorAlpha: 0.78,
            ringAlpha: 0.34,
            pocketBoost: 0.18
          };
        }
        const accentMap = {
          oxford: "27, 59, 111",
          forest: "27, 77, 62",
          graphite: "39, 39, 42"
        };
        return {
          neutralRgb: "24, 24, 22",
          accentRgb: accentMap[accent] || accentMap.oxford,
          ambientDotMin: 0.26,
          ambientDotMax: 0.36,
          ambientLinkMax: 0.12,
          beamOriginAlpha: 0.48,
          beamEndAlpha: 0.1,
          anchorAlpha: 0.68,
          ringAlpha: 0.28,
          pocketBoost: 0.14
        };
      }

      function makeNode(isAccent) {
        const pal = getPalette();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.1 + Math.random() * 0.22;
        const baseAlpha = pal.ambientDotMin + Math.random() * (pal.ambientDotMax - pal.ambientDotMin);
        return {
          x: Math.random() * vw,
          y: Math.random() * vh,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.4 + Math.random() * 0.9,
          isAccent,
          baseAlpha,
          energy: 0
        };
      }

      function targetCount() {
        return vw >= 768
          ? Math.max(60, Math.min(115, Math.round((vw * vh) / 13500)))
          : Math.max(30, Math.min(50, Math.round((vw * vh) / 14500)));
      }

      function syncSize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        vw = window.innerWidth;
        vh = window.innerHeight;
        canvas.width = Math.floor(vw * dpr);
        canvas.height = Math.floor(vh * dpr);
        canvas.style.width = `${vw}px`;
        canvas.style.height = `${vh}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const desired = targetCount();
        if (!nodes.length) {
          nodes = Array.from({ length: desired }, (_, i) => makeNode(i % 10 < 3));
        } else {
          for (let i = 0; i < nodes.length; i += 1) {
            nodes[i].x = Math.max(0, Math.min(vw, nodes[i].x));
            nodes[i].y = Math.max(0, Math.min(vh, nodes[i].y));
          }
          while (nodes.length < desired) nodes.push(makeNode(nodes.length % 10 < 3));
          if (nodes.length > desired) nodes.length = desired;
        }
        if (reduced) drawFrame(false, 16.67);
      }

      function drawFrame(step, dt) {
        const now = performance.now();
        const scale = dt / 16.67;
        const pal = getPalette();
        const ambientDist = vw >= 768 ? 150 : 105;
        const ambientDistSq = ambientDist * ambientDist;
        const cursorDist = cursor.isTouch ? 145 : 230;
        const cursorDistSq = cursorDist * cursorDist;
        const pocketDistSq = 225 * 225;

        ctx.clearRect(0, 0, vw, vh);

        // Smooth cursor fade alpha
        if (step) {
          const targetAlpha = cursor.active ? 1 : 0;
          cursor.alpha += (targetAlpha - cursor.alpha) * Math.min(1, 0.16 * scale);
          if (!cursor.active && cursor.alpha < 0.01) cursor.alpha = 0;
        }

        // Move nodes & relax energy
        if (step) {
          for (let i = 0; i < nodes.length; i += 1) {
            const n = nodes[i];
            n.x += n.vx * scale;
            n.y += n.vy * scale;
            if (n.x < -28) n.x = vw + 28;
            else if (n.x > vw + 28) n.x = -28;
            if (n.y < -28) n.y = vh + 28;
            else if (n.y > vh + 28) n.y = -28;
            n.energy = Math.max(0, n.energy - 0.05 * scale);
          }
        }

        // Update click waves and energize brushed nodes
        if (waves.length && step) {
          waves = waves.filter((w) => now - w.start < w.duration);
          for (let wi = 0; wi < waves.length; wi += 1) {
            const w = waves[wi];
            const prog = Math.min(1, (now - w.start) / w.duration);
            const eased = 1 - Math.pow(1 - prog, 3);
            const curR = w.maxR * eased;
            const boost = 0.9 * (1 - prog);
            for (let i = 0; i < nodes.length; i += 1) {
              const n = nodes[i];
              const d = Math.hypot(n.x - w.x, n.y - w.y);
              if (Math.abs(d - curR) <= 18) {
                n.energy = Math.max(n.energy, boost);
              }
            }
          }
        }

        // Find closest 8 nodes to cursor and energize them
        let nearest = [];
        if (cursor.alpha > 0.02 && step) {
          const candidates = [];
          for (let i = 0; i < nodes.length; i += 1) {
            const n = nodes[i];
            const dx = n.x - cursor.x;
            const dy = n.y - cursor.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < cursorDistSq) {
              candidates.push({ node: n, dSq });
            }
          }
          candidates.sort((a, b) => a.dSq - b.dSq);
          nearest = candidates.slice(0, 8);
          for (let i = 0; i < nearest.length; i += 1) {
            const item = nearest[i];
            const d = Math.sqrt(item.dSq);
            const targetE = 1 - (d / cursorDist) * 0.45;
            item.node.energy = Math.max(item.node.energy, item.node.energy + (targetE - item.node.energy) * 0.25);
          }
        }

        // Ambient hairline mesh + cursor pocket illumination
        ctx.lineWidth = 0.7;
        for (let i = 0; i < nodes.length; i += 1) {
          const a = nodes[i];
          const aInPocket = cursor.alpha > 0.02 && (a.x - cursor.x) ** 2 + (a.y - cursor.y) ** 2 < pocketDistSq;
          for (let j = i + 1; j < nodes.length; j += 1) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < ambientDistSq) {
              const d = Math.sqrt(dSq);
              const baseA = (1 - d / ambientDist) * pal.ambientLinkMax;
              let alpha = baseA;
              let rgb = pal.neutralRgb;
              if (aInPocket && (b.x - cursor.x) ** 2 + (b.y - cursor.y) ** 2 < pocketDistSq) {
                const avgE = (a.energy + b.energy) * 0.5;
                alpha = Math.min(0.42, baseA + pal.pocketBoost * avgE * cursor.alpha);
                rgb = avgE > 0.2 ? pal.accentRgb : pal.neutralRgb;
              }
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
              ctx.stroke();
            }
          }
        }

        // Kinetic cursor origin trail
        if (trail.length && step) {
          trail = trail.filter((tp) => now - tp.created < tp.life);
          if (trail.length && cursor.alpha > 0.02) {
            // Link newest trail point to live cursor
            const newest = trail[trail.length - 1];
            const nt = Math.max(0, 1 - (now - newest.created) / newest.life);
            const ne = nt * nt;
            ctx.beginPath();
            ctx.moveTo(newest.x, newest.y);
            ctx.lineTo(cursor.x, cursor.y);
            ctx.lineWidth = Math.max(0.4, 0.85 * ne);
            ctx.strokeStyle = `rgba(${pal.accentRgb}, ${(0.38 * ne * cursor.alpha).toFixed(3)})`;
            ctx.stroke();

            // Chain sequential trail points
            for (let i = trail.length - 1; i > 0; i -= 1) {
              const cur = trail[i];
              const prev = trail[i - 1];
              const t = Math.max(0, 1 - (now - prev.created) / prev.life);
              const e = t * t;
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(cur.x, cur.y);
              ctx.lineWidth = Math.max(0.35, 0.85 * e);
              ctx.strokeStyle = `rgba(${pal.accentRgb}, ${(0.38 * e * cursor.alpha).toFixed(3)})`;
              ctx.stroke();
            }

            // Converging links from live cursor to 2 closest trail nodes within 110px
            const closeTrail = trail
              .map((tp) => ({ tp, dSq: (tp.x - cursor.x) ** 2 + (tp.y - cursor.y) ** 2 }))
              .filter((o) => o.dSq > 16 && o.dSq <= 110 * 110)
              .sort((a, b) => a.dSq - b.dSq)
              .slice(0, 2);
            for (let i = 0; i < closeTrail.length; i += 1) {
              const tp = closeTrail[i].tp;
              const t = Math.max(0, 1 - (now - tp.created) / tp.life);
              ctx.beginPath();
              ctx.moveTo(cursor.x, cursor.y);
              ctx.lineTo(tp.x, tp.y);
              ctx.lineWidth = 0.65;
              ctx.strokeStyle = `rgba(${pal.accentRgb}, ${(0.22 * t * cursor.alpha).toFixed(3)})`;
              ctx.stroke();
            }
          }

          // Fading tick dots at trail vertices
          for (let i = 0; i < trail.length; i += 1) {
            const tp = trail[i];
            const t = Math.max(0, 1 - (now - tp.created) / tp.life);
            const e = t * t;
            ctx.beginPath();
            ctx.arc(tp.x, tp.y, Math.max(0.4, 1.6 * e), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${pal.accentRgb}, ${(0.42 * e * Math.max(0.25, cursor.alpha)).toFixed(3)})`;
            ctx.fill();
          }
        }

        // Radiating tapered beams from cursor origin to closest 8 nodes
        if (nearest.length) {
          for (let i = 0; i < nearest.length; i += 1) {
            const { node, dSq } = nearest[i];
            const d = Math.sqrt(dSq);
            const falloff = 1 - d / cursorDist;
            const grad = ctx.createLinearGradient(cursor.x, cursor.y, node.x, node.y);
            const startA = pal.beamOriginAlpha * falloff * cursor.alpha;
            const endA = pal.beamEndAlpha * falloff * cursor.alpha;
            grad.addColorStop(0, `rgba(${pal.accentRgb}, ${startA.toFixed(3)})`);
            grad.addColorStop(1, `rgba(${node.isAccent ? pal.accentRgb : pal.neutralRgb}, ${endA.toFixed(3)})`);
            ctx.beginPath();
            ctx.moveTo(cursor.x, cursor.y);
            ctx.lineTo(node.x, node.y);
            ctx.lineWidth = 0.75 + 0.45 * falloff;
            ctx.strokeStyle = grad;
            ctx.stroke();
          }
        }

        // Draw ambient nodes & illuminated rings
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          const rgb = n.isAccent ? pal.accentRgb : pal.neutralRgb;
          const a = Math.min(0.95, n.baseAlpha + n.energy * 0.25);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
          ctx.fill();

          if (n.energy > 0.08 && step) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r + 3.2 * n.energy, 0, Math.PI * 2);
            ctx.lineWidth = 0.75;
            ctx.strokeStyle = `rgba(${pal.accentRgb}, ${(pal.ringAlpha * n.energy).toFixed(3)})`;
            ctx.stroke();
          }
        }

        // Exact cursor origin anchor (core dot + hairline concentric ring)
        if (cursor.alpha > 0.02 && step) {
          ctx.beginPath();
          ctx.arc(cursor.x, cursor.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${pal.accentRgb}, ${(pal.anchorAlpha * cursor.alpha).toFixed(3)})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cursor.x, cursor.y, 7.5, 0, Math.PI * 2);
          ctx.lineWidth = 0.85;
          ctx.strokeStyle = `rgba(${pal.accentRgb}, ${(0.26 * cursor.alpha).toFixed(3)})`;
          ctx.stroke();
        }

        // Expanding click origin pulse waves
        if (waves.length && step) {
          for (let i = 0; i < waves.length; i += 1) {
            const w = waves[i];
            const prog = Math.min(1, (now - w.start) / w.duration);
            const eased = 1 - Math.pow(1 - prog, 3);
            const curR = w.maxR * eased;
            const ringA = 0.38 * (1 - eased);
            ctx.beginPath();
            ctx.arc(w.x, w.y, curR, 0, Math.PI * 2);
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(${pal.accentRgb}, ${ringA.toFixed(3)})`;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(w.x, w.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${pal.accentRgb}, ${ringA.toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      function loop(now) {
        if (hidden || reduced) {
          raf = null;
          return;
        }
        const rawDt = now - lastTime;
        lastTime = now;
        const dt = Math.min(Math.max(rawDt, 4), 50);
        drawFrame(true, dt);
        raf = window.requestAnimationFrame(loop);
      }

      syncSize();
      if (!reduced) {
        lastTime = performance.now();
        raf = window.requestAnimationFrame(loop);
      }

      window.addEventListener("resize", () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(syncSize, 150);
      }, { passive: true });

      const onPointerMove = (e) => {
        cursor.x = e.clientX;
        cursor.y = e.clientY;
        cursor.isTouch = e.pointerType === "touch";
        cursor.active = true;

        if (!reduced && Math.hypot(e.clientX - cursor.lastTrailX, e.clientY - cursor.lastTrailY) > 34) {
          cursor.lastTrailX = e.clientX;
          cursor.lastTrailY = e.clientY;
          if (trail.length >= 18) trail.shift();
          trail.push({ x: e.clientX, y: e.clientY, created: performance.now(), life: 740 });
        }

        if (cursor.isTouch) {
          if (touchFadeTimer) window.clearTimeout(touchFadeTimer);
          touchFadeTimer = window.setTimeout(() => { cursor.active = false; }, 900);
        }
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerMove, { passive: true });

      const deactivateCursor = () => { cursor.active = false; };
      window.addEventListener("pointerleave", deactivateCursor);
      window.addEventListener("blur", deactivateCursor);

      document.addEventListener("click", (e) => {
        if (reduced) return;
        if (
          e.target.closest(
            "button, a, input, textarea, select, label, #sql-drawer, #project-drawer, #cmd-palette, #kbd-modal, #studio-popover, #notif-stack"
          )
        ) {
          return;
        }
        if (waves.length >= 4) waves.shift();
        waves.push({ x: e.clientX, y: e.clientY, start: performance.now(), duration: 720, maxR: 155 });
      });

      document.addEventListener("visibilitychange", () => {
        hidden = document.hidden;
        if (hidden && raf) {
          window.cancelAnimationFrame(raf);
          raf = null;
        } else if (!hidden && !reduced && !raf) {
          lastTime = performance.now();
          raf = window.requestAnimationFrame(loop);
        }
      });

      if ("MutationObserver" in window) {
        const obs = new MutationObserver(() => {
          if (reduced) drawFrame(false, 16.67);
        });
        obs.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme", "data-accent"]
        });
      }

      if (mq && typeof mq.addEventListener === "function") {
        mq.addEventListener("change", (ev) => {
          reduced = ev.matches;
          if (reduced) {
            if (raf) { window.cancelAnimationFrame(raf); raf = null; }
            trail.length = 0;
            waves.length = 0;
            drawFrame(false, 16.67);
          } else if (!hidden && !raf) {
            lastTime = performance.now();
            raf = window.requestAnimationFrame(loop);
          }
        });
      }

      return () => { if (reduced) drawFrame(false, 16.67); };
    } catch (_err) {
      return () => {};
    }
  }

  /* ------------------------------------------------------------------------
     Studio Appearance Controller (Theme, Accent, Font Mode)
     ------------------------------------------------------------------------ */
  function setupStudio(onThemeChange) {
    const html = document.documentElement;
    const toggleBtn = document.getElementById("theme-toggle");
    const metaTheme = document.getElementById("meta-theme-color");
    const studioBtn = document.getElementById("studio-trigger");
    const popover = document.getElementById("studio-popover");

    function sync() {
      const theme = html.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const accent = html.getAttribute("data-accent") || "oxford";
      const font = html.getAttribute("data-font") || "editorial";

      if (toggleBtn) {
        toggleBtn.textContent = "";
        toggleBtn.appendChild(icon(theme === "dark" ? "sun" : "moon"));
        toggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      }
      if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0D0D0F" : "#F6F5F1");

      document.querySelectorAll("[data-set-theme]").forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-set-theme") === theme)
      );
      document.querySelectorAll("[data-set-accent]").forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-set-accent") === accent)
      );
      document.querySelectorAll("[data-set-font]").forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-set-font") === font)
      );
      if (onThemeChange) onThemeChange();
    }

    function setTheme(theme) {
      if (theme === "dark") html.setAttribute("data-theme", "dark");
      else html.removeAttribute("data-theme");
      try { window.localStorage.setItem("theme", theme); } catch (_e) {}
      sync();
    }

    function setAccent(accent) {
      html.setAttribute("data-accent", accent);
      try { window.localStorage.setItem("accent", accent); } catch (_e) {}
      sync();
    }

    function setFont(font) {
      html.setAttribute("data-font", font);
      try { window.localStorage.setItem("fontMode", font); } catch (_e) {}
      sync();
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        setTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
    }

    if (studioBtn && popover) {
      studioBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = popover.hidden;
        popover.hidden = !open;
        studioBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (e) => {
        if (!popover.hidden && !popover.contains(e.target) && e.target !== studioBtn) {
          popover.hidden = true;
          studioBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    document.querySelectorAll("[data-set-theme]").forEach((b) =>
      b.addEventListener("click", () => setTheme(b.getAttribute("data-set-theme")))
    );
    document.querySelectorAll("[data-set-accent]").forEach((b) =>
      b.addEventListener("click", () => setAccent(b.getAttribute("data-set-accent")))
    );
    document.querySelectorAll("[data-set-font]").forEach((b) =>
      b.addEventListener("click", () => setFont(b.getAttribute("data-set-font")))
    );

    sync();
    return {
      toggleTheme: () => setTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark"),
      setAccent,
      setFont
    };
  }

  /* ------------------------------------------------------------------------
     Signature Skill Click Notification Stack (Max 2, 6.5s auto-drain)
     ------------------------------------------------------------------------ */
  const activeNotifs = [];
  const notifChipMap = new Map();

  function clearChipSelection(skillName) {
    const btn = notifChipMap.get(skillName);
    if (btn) btn.setAttribute("aria-pressed", "false");
  }

  function removeNotif(entry, immediate) {
    const idx = activeNotifs.indexOf(entry);
    if (idx === -1) return;
    activeNotifs.splice(idx, 1);
    clearChipSelection(entry.skill);
    if (entry.timer) window.clearTimeout(entry.timer);
    if (immediate) {
      entry.node.remove();
    } else {
      entry.node.classList.add("is-leaving");
      window.setTimeout(() => entry.node.remove(), 260);
    }
    activeNotifs.forEach((n, i) => n.node.classList.toggle("is-older", i < activeNotifs.length - 1));
  }

  function showSkillNotif(skillName, chipBtn) {
    const stack = document.getElementById("notif-stack");
    const info = data.skillUsage && data.skillUsage[skillName];
    if (!stack || !info) return;

    // Chip concentric ripple impulse
    if (chipBtn && !reducedMotion()) {
      const ripple = el("span", "chip-ripple");
      ripple.setAttribute("aria-hidden", "true");
      chipBtn.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 520);
    }

    // Refresh existing if already visible
    const existing = activeNotifs.find((n) => n.skill === skillName);
    if (existing) {
      removeNotif(existing, true);
    }
    // Keep max 2 visible
    while (activeNotifs.length >= 2) {
      removeNotif(activeNotifs[0], false);
    }

    const card = el("div", "notif-card");
    card.setAttribute("role", "status");

    const top = el("div", "notif-top");
    const id = el("div", "notif-id");
    id.append(
      el("span", "notif-mono", info.monogram),
      el("span", "notif-name", skillName),
      el("span", "badge", info.category)
    );
    const rightTop = el("div", "");
    rightTop.style.display = "inline-flex";
    rightTop.style.alignItems = "center";
    rightTop.style.gap = "6px";
    const closeBtn = el("button", "notif-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", `Dismiss ${skillName} notification`);
    rightTop.append(el("span", "notif-verified", "VERIFIED"), closeBtn);
    top.append(id, rightTop);

    const desc = el("p", "notif-desc", info.description);
    const acts = el("div", "notif-actions");
    (info.actions || []).forEach((a) => {
      const jump = el("button", "notif-jump", a.label);
      jump.type = "button";
      jump.addEventListener("click", () => {
        const targetSec = document.querySelector(a.href);
        if (targetSec) targetSec.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
        if (a.highlight) {
          const targetCard = document.getElementById(a.highlight);
          if (targetCard) {
            targetCard.classList.remove("is-pulse");
            void targetCard.offsetWidth;
            targetCard.classList.add("is-pulse");
          }
        }
      });
      acts.appendChild(jump);
    });

    const prog = el("div", "notif-progress");
    card.append(top, desc, acts, prog);

    const entry = { skill: skillName, node: card, timer: null, remaining: 6500, startedAt: Date.now() };

    function startTimer() {
      entry.startedAt = Date.now();
      entry.timer = window.setTimeout(() => removeNotif(entry, false), entry.remaining);
    }

    card.addEventListener("mouseenter", () => {
      if (entry.timer) {
        window.clearTimeout(entry.timer);
        entry.timer = null;
        entry.remaining = Math.max(400, entry.remaining - (Date.now() - entry.startedAt));
      }
    });
    card.addEventListener("mouseleave", () => {
      if (!entry.timer) startTimer();
    });
    closeBtn.addEventListener("click", () => removeNotif(entry, false));

    stack.appendChild(card);
    activeNotifs.push(entry);
    activeNotifs.forEach((n, i) => n.node.classList.toggle("is-older", i < activeNotifs.length - 1));
    if (chipBtn) chipBtn.setAttribute("aria-pressed", "true");

    window.requestAnimationFrame(() => card.classList.add("is-in"));
    startTimer();
  }

  /* ------------------------------------------------------------------------
     Architectural Project SVG Banners (Monochrome + Accent)
     ------------------------------------------------------------------------ */
  function bannerOverviewSvg(type) {
    const svg = svgEl("svg", { viewBox: "0 0 480 175", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
    if (type === "risk") {
      [
        { x: 64, y: 108, h: 36, op: 0.28 },
        { x: 110, y: 88, h: 56, op: 0.48 },
        { x: 156, y: 66, h: 78, op: 0.72 },
        { x: 202, y: 46, h: 98, op: 0.95 }
      ].forEach((b) =>
        svg.appendChild(svgEl("rect", { x: b.x, y: b.y, width: 32, height: b.h, rx: 3, fill: "var(--accent)", opacity: b.op }))
      );
      svg.appendChild(svgEl("line", { x1: 52, y1: 144, x2: 248, y2: 144, stroke: "var(--border-strong)", "stroke-width": 1.2 }));
      svg.appendChild(svgEl("path", { d: "M 300 128 A 56 56 0 0 1 412 128", fill: "none", stroke: "var(--border-strong)", "stroke-width": 6, "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M 300 128 A 56 56 0 0 1 384 79", fill: "none", stroke: "var(--accent)", "stroke-width": 6, "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: 356, cy: 128, r: 4.5, fill: "var(--ink)" }));
    } else {
      svg.appendChild(svgEl("line", { x1: 150, y1: 88, x2: 330, y2: 88, stroke: "var(--accent)", "stroke-width": 1.5, "stroke-dasharray": "5 5" }));
      const box = (x, label) => {
        svg.appendChild(svgEl("rect", { x, y: 60, width: 100, height: 56, rx: 6, fill: "var(--surface)", stroke: "var(--border-strong)", "stroke-width": 1.2 }));
        const t = svgEl("text", { x: x + 50, y: 92, "text-anchor": "middle", fill: "var(--ink)", "font-family": "Geist Mono, monospace", "font-size": 10.5, "font-weight": 500 });
        t.textContent = label;
        svg.appendChild(t);
      };
      box(50, "PRODUCT");
      box(190, "STOCK");
      box(330, "WAREHOUSE");
    }
    return svg;
  }

  function bannerFlowSvg(nodes) {
    const svg = svgEl("svg", { viewBox: "0 0 480 175", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
    svg.appendChild(svgEl("line", { x1: 146, y1: 92, x2: 176, y2: 92, stroke: "var(--accent)", "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
    svg.appendChild(svgEl("line", { x1: 304, y1: 92, x2: 334, y2: 92, stroke: "var(--accent)", "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
    nodes.forEach((label, i) => {
      const x = 22 + i * 156;
      svg.appendChild(svgEl("rect", { x, y: 66, width: 124, height: 52, rx: 6, fill: "var(--surface)", stroke: i === 1 ? "var(--accent)" : "var(--border-strong)", "stroke-width": 1.2 }));
      const t = svgEl("text", { x: x + 62, y: 96, "text-anchor": "middle", fill: "var(--ink)", "font-family": "Geist Mono, monospace", "font-size": 10, "font-weight": 500 });
      t.textContent = label;
      svg.appendChild(t);
    });
    return svg;
  }

  /* ------------------------------------------------------------------------
     Drawers: SQL Workbench (with CSV export) & Project Architecture
     ------------------------------------------------------------------------ */
  function openDrawer(id) {
    const d = document.getElementById(id);
    if (!d) return;
    d.hidden = false;
    window.requestAnimationFrame(() => d.classList.add("is-open"));
  }

  function closeDrawer(id) {
    const d = document.getElementById(id);
    if (!d || d.hidden) return;
    d.classList.remove("is-open");
    window.setTimeout(() => { d.hidden = true; }, 280);
  }

  function renderSqlCodeBox(box, sqlStr) {
    box.textContent = "";
    const parts = sqlStr.split(/('[^']*')/g);
    parts.forEach((part) => {
      if (part.startsWith("'") && part.endsWith("'")) {
        box.appendChild(el("span", "sql-str", part));
      } else {
        const tokens = part.split(/\b(SELECT|AS|FROM)\b/g);
        tokens.forEach((tok) => {
          if (tok === "SELECT" || tok === "AS" || tok === "FROM") {
            box.appendChild(el("span", "sql-kw", tok));
          } else {
            box.appendChild(document.createTextNode(tok));
          }
        });
      }
    });
  }

  function setupSqlDrawer() {
    const wrap = document.getElementById("sql-drawer-content");
    if (!wrap) return;

    const header = el("div", "drawer-header");
    const tabsBar = el("div", "sql-tab-bar");
    tabsBar.setAttribute("role", "tablist");
    const closeBtn = el("button", "icon-btn icon-btn--sm", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close SQL drawer");
    closeBtn.addEventListener("click", () => closeDrawer("sql-drawer"));
    header.append(tabsBar, closeBtn);

    const actionBar = el("div", "sql-action-bar");
    const runBtn = el("button", "btn btn-primary btn-sm", "▶ Run Query");
    runBtn.type = "button";
    const rightActs = el("div", "");
    rightActs.style.display = "inline-flex";
    rightActs.style.gap = "6px";
    const copyBtn = el("button", "btn btn-secondary btn-sm", "Copy SQL");
    copyBtn.type = "button";
    const csvBtn = el("button", "btn btn-secondary btn-sm", "↓ CSV");
    csvBtn.type = "button";
    rightActs.append(copyBtn, csvBtn);
    actionBar.append(runBtn, rightActs);

    const codeBox = el("pre", "sql-code-box");
    const results = el("div", "sql-results");

    let activeIdx = 0;
    const tabBtns = [];

    function buildSql(tab) {
      const cols = tab.rows.map((r, i) => `  '${r[1]}' AS ${r[0].toLowerCase().replace(/\s+/g, "_")}${i < tab.rows.length - 1 ? "," : ""}`);
      return `SELECT\n${cols.join("\n")}\nFROM ${tab.table};`;
    }

    function renderTable(tab) {
      results.textContent = "";
      results.appendChild(el("p", "sql-count", `${tab.rows.length} rows returned · ${tab.table}`));
      const table = el("table", "sql-table");
      const thead = el("thead");
      const hr = el("tr");
      tab.columns.forEach((c) => hr.appendChild(el("th", "", c)));
      thead.appendChild(hr);
      const tbody = el("tbody");
      tab.rows.forEach((r) => {
        const tr = el("tr");
        r.forEach((cell) => tr.appendChild(el("td", "", cell)));
        tr.addEventListener("click", () => {
          const was = tr.classList.contains("is-row-active");
          tbody.querySelectorAll("tr").forEach((x) => x.classList.remove("is-row-active"));
          if (!was) tr.classList.add("is-row-active");
        });
        tbody.appendChild(tr);
      });
      table.append(thead, tbody);
      results.appendChild(table);
    }

    function select(idx) {
      activeIdx = idx;
      const tab = data.sqlTabs[idx];
      tabBtns.forEach((b, i) => b.setAttribute("aria-selected", String(i === idx)));
      renderSqlCodeBox(codeBox, buildSql(tab));
      renderTable(tab);
    }

    data.sqlTabs.forEach((tab, idx) => {
      const b = el("button", "sql-tab", tab.label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => select(idx));
      tabBtns.push(b);
      tabsBar.appendChild(b);
    });

    runBtn.addEventListener("click", () => {
      renderTable(data.sqlTabs[activeIdx]);
      showToast("Query executed");
    });
    copyBtn.addEventListener("click", () => copyText(buildSql(data.sqlTabs[activeIdx]), "SQL copied"));
    csvBtn.addEventListener("click", () => {
      const tab = data.sqlTabs[activeIdx];
      const csv = [tab.columns.join(","), ...tab.rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${tab.table}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Exported ${tab.table}.csv`);
    });

    wrap.append(header, actionBar, codeBox, results);
    select(0);
  }

  function openProjectDrawer(projectId) {
    const project = data.projects.items.find((p) => p.id === projectId);
    const wrap = document.getElementById("project-drawer-content");
    if (!project || !wrap) return;
    wrap.textContent = "";

    const header = el("div", "drawer-header");
    header.append(el("strong", "", project.title));
    const closeBtn = el("button", "icon-btn icon-btn--sm", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close architecture drawer");
    closeBtn.addEventListener("click", () => closeDrawer("project-drawer"));
    header.appendChild(closeBtn);

    const body = el("div", "proj-drawer-body");
    body.append(
      el("p", "project-sub", `${project.subtitle}${project.date ? " · " + project.date : ""}`),
      el("p", "project-summary", project.summary)
    );

    const stepHeading = el("h3", "", "Architecture Stepper");
    stepHeading.style.fontSize = "1.05rem";
    body.appendChild(stepHeading);

    const nodes = el("div", "stepper-nodes");
    const detailBox = el("div", "step-detail-box");
    const btns = [];

    project.architecture.forEach((s, idx) => {
      const b = el("button", idx === 0 ? "step-node is-active" : "step-node");
      b.type = "button";
      b.append(el("span", "step-num", `STEP ${s.step}`), el("span", "step-name", s.title));
      b.addEventListener("click", () => {
        btns.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        detailBox.textContent = s.detail;
      });
      btns.push(b);
      nodes.appendChild(b);
    });
    detailBox.textContent = project.architecture[0].detail;

    const tags = el("div", "tag-list");
    project.tags.forEach((t) => tags.appendChild(el("span", "tag", t)));

    body.append(nodes, detailBox, tags);
    wrap.append(header, body);
    openDrawer("project-drawer");
  }

  /* ------------------------------------------------------------------------
     Render 7 Slides
     ------------------------------------------------------------------------ */
  function renderIntro() {
    const sec = document.getElementById("intro");
    if (!sec) return () => {};
    const container = el("div", "slide-inner cover-wrap hero-settle");

    // A) Top Meta Row + 2-Line Masthead
    const topZone = el("div", "cover-masthead");
    const metaRow = el("div", "cover-meta");
    const metaLeft = el("span", "");
    metaLeft.append(
      el("strong", "cover-meta-name", data.profile.fullName),
      document.createTextNode(" · B.E. CSE · Coimbatore")
    );
    metaRow.append(metaLeft, el("span", "cover-meta-status", "OPEN TO INTERNSHIPS"));

    const h1 = el("h1", "cover-h1");
    h1.id = "hero-title";
    const line1 = el("span", "masthead-line");
    line1.append(document.createTextNode("Building practical "), el("em", "serif-accent", "data workflows"));
    const line2 = el("span", "masthead-line", "& database-driven applications.");
    h1.append(line1, line2);
    topZone.append(metaRow, h1);

    // B) Open 2-Column Main Row
    const mainRow = el("div", "cover-main");

    // Left Column
    const left = el("div", "cover-left");
    const pitch = el("p", "cover-pitch");
    pitch.appendChild(
      highlightText(
        "Computer Science Engineering student focused on reliable SQL querying, relational schema design, and Python data applications.",
        ["SQL", "Python"]
      )
    );

    const btns = el("div", "btn-row");
    btns.appendChild(
      actionLink("Download Resume", data.profile.resumeUrl, "btn btn-primary", {
        download: true,
        downloadName: data.profile.resumeUrl,
        icon: "download"
      })
    );
    btns.appendChild(
      actionLink("GitHub", data.profile.githubUrl, "btn btn-secondary", { external: true })
    );
    const copyBtn = el("button", "btn btn-quiet");
    copyBtn.type = "button";
    const copyLbl = document.createTextNode("Copy Email");
    copyBtn.append(icon("copy"), copyLbl);
    copyBtn.addEventListener("click", () => {
      copyText(data.profile.email, "Email copied");
      copyLbl.textContent = "Copied ✓";
      window.setTimeout(() => { copyLbl.textContent = "Copy Email"; }, 1800);
    });
    btns.appendChild(copyBtn);

    // Interactive Snapshot Switcher (Focus | Latest Work | Query)
    const switcher = el("div", "snapshot-switcher");
    const tablist = el("div", "snap-tablist");
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "Portfolio snapshot");

    const panel = el("div", "snap-panel");
    panel.setAttribute("role", "tabpanel");
    panel.id = "snap-panel";

    const tabs = [
      { id: "focus", label: "Focus" },
      { id: "work", label: "Latest Work" },
      { id: "query", label: "Query" }
    ];
    const tabBtns = [];
    let activeSnap = 0;

    function renderSnapPanel(id) {
      panel.textContent = "";
      panel.classList.remove("is-fade");
      void panel.offsetWidth;

      if (id === "focus") {
        const line = el("p", "snap-focus-line");
        line.append(
          document.createTextNode("Data Science Intern @ "),
          el("strong", "", "BizLogix"),
          document.createTextNode(" · SQL & MySQL @ "),
          el("strong", "", "ASVAM Infotech"),
          document.createTextNode(" · KPR Institute (2024–2028)")
        );
        panel.appendChild(line);
      } else if (id === "work") {
        [
          { id: "credit-card-risk", label: "Credit Card Risk Prediction →" },
          { id: "inventory-management", label: "Inventory Management →" }
        ].forEach((p) => {
          const btn = el("button", "snap-work-btn", p.label);
          btn.type = "button";
          btn.addEventListener("click", () => {
            if (typeof openProjectDrawer === "function") openProjectDrawer(p.id);
            else {
              const target = document.getElementById("projects");
              if (target) target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
            }
          });
          panel.appendChild(btn);
        });
      } else {
        const row = el("div", "snap-query-row");
        const launcher = el("button", "sql-launcher snap-sql-launcher");
        launcher.type = "button";
        launcher.append(
          el("span", "sql-launcher-cmd", "> SELECT * FROM sriram;"),
          el("span", "sql-launcher-btn", "Run SQL")
        );
        launcher.addEventListener("click", () => openDrawer("sql-drawer"));
        const hint = el("span", "snap-key-hint", "S / Ctrl K");
        row.append(launcher, hint);
        panel.appendChild(row);
      }
      panel.classList.add("is-fade");
    }

    function selectSnap(idx) {
      activeSnap = idx;
      tabBtns.forEach((b, i) => {
        b.setAttribute("aria-selected", String(i === idx));
        b.setAttribute("tabindex", i === idx ? "0" : "-1");
      });
      renderSnapPanel(tabs[idx].id);
    }

    tabs.forEach((t, i) => {
      const b = el("button", "snap-tab", t.label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "snap-panel");
      b.setAttribute("aria-selected", String(i === 0));
      b.setAttribute("tabindex", i === 0 ? "0" : "-1");
      b.addEventListener("click", () => selectSnap(i));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const n = (activeSnap + 1) % tabs.length;
          selectSnap(n);
          tabBtns[n].focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const n = (activeSnap - 1 + tabs.length) % tabs.length;
          selectSnap(n);
          tabBtns[n].focus();
        }
      });
      tabBtns.push(b);
      tablist.appendChild(b);
    });

    selectSnap(0);
    switcher.append(tablist, panel);
    left.append(pitch, btns, switcher);

    // Right Column — Clean Full-Color Portrait with Architectural Curtain Reveal
    const right = el("div", "cover-right");
    const frame = el("div", "cover-portrait-frame");
    const img = document.createElement("img");
    img.src = data.profile.photoFile;
    img.alt = data.profile.fullName;
    img.className = "cover-portrait-img";
    img.loading = "eager";
    img.setAttribute("fetchpriority", "high");
    img.decoding = "async";
    img.width = 295;
    img.height = 370;
    const curtain = el("div", "portrait-curtain");
    curtain.setAttribute("aria-hidden", "true");
    frame.append(img, curtain);

    const cap = el("div", "cover-portrait-cap");
    cap.append(el("span", "cover-cap-name", data.profile.fullName), el("span", "", "Coimbatore"));
    right.append(frame, cap);

    mainRow.append(left, right);

    // C) Clean Clickable Bottom Proof Strip
    const strip = el("div", "cover-proof-strip");
    const countNodes = [];
    const stripItems = [
      { value: "8.1", count: 8.1, decimals: 1, label: "CGPA (Sem IV)", href: "#credentials" },
      { value: "2", count: 2, decimals: 0, label: "Internships", href: "#experience" },
      { value: "Top 15", label: "Hackathon", href: "#credentials" },
      { value: "4", count: 4, decimals: 0, label: "Certifications", href: "#credentials" }
    ];
    stripItems.forEach((item) => {
      const a = el("a", "proof-strip-item");
      a.href = item.href;
      const val = el("span", "proof-strip-val", item.value);
      if (typeof item.count === "number") {
        val.setAttribute("data-count", String(item.count));
        countNodes.push({ node: val, target: item.count, decimals: item.decimals || 0 });
      }
      a.append(val, el("span", "proof-strip-lbl", item.label));
      strip.appendChild(a);
    });

    container.append(topZone, mainRow, strip);
    sec.appendChild(container);

    return () => {
      if (reducedMotion()) return;
      const start = performance.now();
      const dur = 650;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        countNodes.forEach(({ node, target, decimals }) => {
          const v = target * eased;
          node.textContent = decimals ? v.toFixed(decimals) : String(Math.round(v));
        });
        if (t < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
  }

  function renderExperience() {
    const sec = document.getElementById("experience");
    if (!sec) return;
    const container = el("div", "slide-inner");
    container.appendChild(slideHeader(data.experience.index, data.experience.heading, "experience-heading"));

    const toolbar = el("div", "exp-toolbar");
    const filterSeg = el("div", "seg-group");
    const viewSeg = el("div", "seg-group");
    const host = el("div", "");

    let activeTrack = "all";
    let activeView = "cards";

    const renderView = () => {
      host.textContent = "";
      if (activeView === "cards") {
        const grid = el("div", "exp-cards-grid");
        data.experience.items.forEach((item) => {
          const card = el("article", `card exp-card ${item.tone === "neutral" ? "exp-card--neutral" : ""}`);
          card.id = `exp-${item.id}`;
          if (activeTrack !== "all") {
            card.classList.add(item.track === activeTrack ? "is-spotlight" : "is-dimmed");
          }
          const head = el("div", "exp-head");
          const row = el("div", "exp-company-row");
          row.append(el("h3", "exp-company", item.company), el("span", "badge", item.badge));
          head.append(row, el("p", "exp-meta", `${item.period} · ${item.location}`));

          const ul = el("ul", "bullet-list");
          item.bullets.forEach((b) => {
            const li = el("li", "");
            li.appendChild(highlightText(b, ["Data Science", "MySQL", "MySQL Workbench", "SQL", "BizLogix"]));
            ul.appendChild(li);
          });

          const foot = el("div", "exp-footer");
          const tags = el("div", "tag-list");
          item.chips.forEach((c) => tags.appendChild(el("span", "tag", c)));
          foot.appendChild(tags);
          if (hasValue(item.letterUrl)) {
            foot.appendChild(actionLink("View Letter", item.letterUrl, "btn btn-secondary btn-sm", { external: true }));
          }
          card.append(head, ul, foot);
          grid.appendChild(card);
        });
        host.appendChild(grid);
      } else {
        const tl = el("div", "exp-timeline");
        data.experience.items.forEach((item) => {
          const row = el("article", "card tl-item");
          row.id = `exp-${item.id}`;
          if (activeTrack !== "all" && item.track !== activeTrack) row.classList.add("is-dimmed");
          const dateCol = el("div", "tl-date-col");
          dateCol.append(el("span", "", item.period), el("span", "", item.location));
          const body = el("div", "tl-body");
          const head = el("div", "exp-company-row");
          head.append(el("h3", "exp-company", item.company), el("span", "badge", item.badge));
          const ul = el("ul", "bullet-list");
          item.bullets.forEach((b) => ul.appendChild(el("li", "", b)));
          body.append(head, ul);
          row.append(dateCol, body);
          tl.appendChild(row);
        });
        host.appendChild(tl);
      }
    };

    [
      { id: "all", label: "All Tracks" },
      { id: "data-science", label: "Data Science" },
      { id: "sql-db", label: "SQL & Databases" }
    ].forEach((f) => {
      const b = el("button", f.id === "all" ? "seg-btn is-active" : "seg-btn", f.label);
      b.type = "button";
      b.addEventListener("click", () => {
        activeTrack = f.id;
        filterSeg.querySelectorAll(".seg-btn").forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        renderView();
      });
      filterSeg.appendChild(b);
    });

    [
      { id: "cards", label: "Cards" },
      { id: "timeline", label: "Timeline" }
    ].forEach((v) => {
      const b = el("button", v.id === "cards" ? "seg-btn is-active" : "seg-btn", v.label);
      b.type = "button";
      b.addEventListener("click", () => {
        activeView = v.id;
        viewSeg.querySelectorAll(".seg-btn").forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        renderView();
      });
      viewSeg.appendChild(b);
    });

    toolbar.append(filterSeg, viewSeg);
    renderView();

    const strip = el("div", "exp-summary-strip");
    data.experience.summaryStrip.forEach((s) => {
      const c = el("div", "exp-sum-cell");
      c.append(el("span", "exp-sum-val", s.value), el("span", "exp-sum-lbl", s.label));
      strip.appendChild(c);
    });

    container.append(toolbar, host, strip);
    sec.appendChild(container);
  }

  function renderProjects() {
    const sec = document.getElementById("projects");
    if (!sec) return;
    const container = el("div", "slide-inner");
    container.appendChild(slideHeader(data.projects.index, data.projects.heading, "projects-heading"));

    const grid = el("div", "projects-grid");
    data.projects.items.forEach((p) => {
      const card = el("article", "card project-card");
      card.id = `proj-${p.id}`;

      const banner = el("div", "project-banner");
      const seg = el("div", "banner-seg");
      const oBtn = el("button", "banner-seg-btn", "Overview");
      oBtn.type = "button";
      oBtn.setAttribute("aria-pressed", "true");
      const fBtn = el("button", "banner-seg-btn", "Flow");
      fBtn.type = "button";
      fBtn.setAttribute("aria-pressed", "false");
      seg.append(oBtn, fBtn);

      const svgOverview = bannerOverviewSvg(p.bannerType);
      const svgFlow = bannerFlowSvg(p.flowNodes);
      banner.append(seg, svgOverview);

      oBtn.addEventListener("click", () => {
        oBtn.setAttribute("aria-pressed", "true");
        fBtn.setAttribute("aria-pressed", "false");
        banner.replaceChild(svgOverview, banner.lastChild);
      });
      fBtn.addEventListener("click", () => {
        oBtn.setAttribute("aria-pressed", "false");
        fBtn.setAttribute("aria-pressed", "true");
        banner.replaceChild(svgFlow, banner.lastChild);
      });

      const body = el("div", "project-body");
      const top = el("div", "project-top");
      top.append(el("span", "", `PROJECT ${p.number}`), el("span", "", p.date || ""));

      const summary = el("p", "project-summary");
      summary.appendChild(highlightText(p.summary, ["Python", "Streamlit", "MySQL", "SQL"]));

      const modTags = el("div", "tag-list");
      p.modules.forEach((m) => modTags.appendChild(el("span", "tag", m)));

      const foot = el("div", "project-footer");
      const techTags = el("div", "tag-list");
      p.tags.forEach((t) => techTags.appendChild(el("span", "badge", t)));

      const acts = el("div", "project-actions");
      const inspectBtn = el("button", "link-action", "Inspect Architecture →");
      inspectBtn.type = "button";
      inspectBtn.addEventListener("click", () => openProjectDrawer(p.id));
      acts.appendChild(inspectBtn);

      if (hasValue(p.codeUrl) || hasValue(p.demoUrl)) {
        const ext = el("div", "btn-row");
        if (hasValue(p.codeUrl)) ext.appendChild(actionLink("Code", p.codeUrl, "btn btn-secondary btn-sm", { external: true }));
        if (hasValue(p.demoUrl)) ext.appendChild(actionLink("Live", p.demoUrl, "btn btn-primary btn-sm", { external: true }));
        acts.appendChild(ext);
      }

      foot.append(techTags, acts);
      body.append(top, el("h3", "project-title", p.title), el("p", "project-sub", p.subtitle), summary, modTags, foot);
      card.append(banner, body);
      grid.appendChild(card);
    });

    container.appendChild(grid);
    sec.appendChild(container);
  }

  function renderSkills() {
    const sec = document.getElementById("skills");
    if (!sec) return;
    const container = el("div", "slide-inner");
    container.appendChild(slideHeader(data.skills.index, data.skills.heading, "skills-heading", data.skills.hint));

    const grid = el("div", "skills-grid");
    data.skills.groups.forEach((g) => {
      const card = el("article", "card skill-card");
      const head = el("div", "skill-card-head");
      const tg = el("div", "skill-title-group");
      const ic = el("span", "skill-icon");
      ic.appendChild(icon(g.icon));
      tg.append(ic, el("h3", "skill-title", g.category));
      head.append(tg, el("span", "skill-count", String(g.items.length).padStart(2, "0")));

      const chips = el("div", "skill-chips");
      g.items.forEach((name) => {
        const btn = el("button", "skill-chip");
        btn.type = "button";
        btn.setAttribute("data-skill", name);
        btn.setAttribute("aria-pressed", "false");
        btn.append(el("span", "skill-chip-dot"), document.createTextNode(name));
        btn.addEventListener("click", () => showSkillNotif(name, btn));
        notifChipMap.set(name, btn);
        chips.appendChild(btn);
      });

      card.append(head, el("p", "skill-context", g.context), chips);
      grid.appendChild(card);
    });

    container.appendChild(grid);
    sec.appendChild(container);
  }

  function renderCredentials() {
    const sec = document.getElementById("credentials");
    if (!sec) return;
    const container = el("div", "slide-inner");
    container.appendChild(slideHeader(data.credentials.index, data.credentials.heading, "credentials-heading"));

    const grid = el("div", "credentials-grid");

    const achCol = el("div", "cred-col");
    achCol.appendChild(el("h3", "cred-col-title", data.credentials.achievementsHeading));
    const achList = el("div", "cred-list");
    data.credentials.achievements.forEach((a) => {
      const c = el("article", "card cred-card");
      const ic = el("span", "cred-icon");
      ic.appendChild(icon(a.icon));
      const b = el("div", "cred-body");
      b.append(el("span", "badge", a.badge), el("p", "cred-title", a.title), el("p", "cred-meta", a.meta));
      c.append(ic, b);
      achList.appendChild(c);
    });
    achCol.appendChild(achList);

    const certCol = el("div", "cred-col");
    certCol.appendChild(el("h3", "cred-col-title", data.credentials.certificationsHeading));
    const certList = el("div", "cred-list");
    data.credentials.certifications.forEach((cert) => {
      const c = el("article", "card cred-card");
      const ic = el("span", "cred-icon");
      ic.appendChild(icon("shield"));
      const b = el("div", "cred-body");
      const top = el("div", "cred-top");
      top.append(el("p", "cred-title", cert.title), el("span", "tag", cert.tag));
      b.append(top, el("p", "cred-meta", cert.issuer));
      if (hasValue(cert.verifyUrl)) {
        b.appendChild(actionLink("Verify", cert.verifyUrl, "link-action", { external: true }));
      }
      c.append(ic, b);
      certList.appendChild(c);
    });
    certCol.appendChild(certList);

    grid.append(achCol, certCol);

    // Balanced 2-Column Academic Band aligned 1:1 with Achievements | Certifications
    const acadWrap = el("div", "acad-section");
    acadWrap.appendChild(el("p", "acad-eyebrow", "ACADEMIC BACKGROUND"));
    const acadGrid = el("div", "acad-grid acad-grid--two");

    const kprCol = el("div", "acad-block acad-block--college");
    const kprLeft = el("div", "acad-left");
    kprLeft.append(
      el("p", "acad-inst", "KPR Institute of Engineering and Technology"),
      el("p", "acad-meta", `B.E. CSE · Coimbatore · ${data.education.degree.period}`)
    );
    const kprRight = el("div", "acad-right");
    kprRight.append(
      el("p", "acad-score-val", `${data.education.degree.score} CGPA`),
      el("p", "acad-meta", "till SEM IV")
    );
    kprCol.append(kprLeft, kprRight);

    const schCol = el("div", "acad-block acad-block--school");
    schCol.appendChild(el("p", "acad-inst", data.education.school.institution));
    const schScores = el("div", "acad-school-scores");
    data.education.school.rows.forEach((r) => {
      const pair = el("div", "acad-school-pair");
      pair.append(
        el("span", "acad-meta", r.label),
        el("span", "acad-score-val acad-score-val--sm", r.score)
      );
      schScores.appendChild(pair);
    });
    schCol.appendChild(schScores);

    acadGrid.append(kprCol, schCol);
    acadWrap.appendChild(acadGrid);

    container.append(grid, acadWrap);
    sec.appendChild(container);
  }

  function renderEducation() {
    const sec = document.getElementById("education");
    if (!sec) return;
    const container = el("div", "slide-inner");
    container.appendChild(slideHeader(data.education.index, data.education.heading, "education-heading"));

    const grid = el("div", "edu-grid");

    const kpr = el("article", "card edu-card");
    kpr.append(
      el("h3", "edu-inst", data.education.degree.institution),
      el("p", "edu-prog", data.education.degree.program),
      el("p", "edu-period", data.education.degree.period)
    );
    const m = el("div", "edu-metric");
    const mr = el("div", "edu-metric-row");
    const vw = el("div", "");
    vw.append(el("span", "edu-val", data.education.degree.score), document.createTextNode(" "), el("span", "edu-suffix", data.education.degree.suffix));
    mr.appendChild(vw);
    const tr = el("div", "edu-bar-track");
    const fl = el("div", "edu-bar-fill");
    fl.style.width = data.education.degree.pct;
    tr.appendChild(fl);
    m.append(mr, tr);
    kpr.appendChild(m);

    const sch = el("article", "card edu-card edu-card--neutral");
    sch.appendChild(el("h3", "edu-inst", data.education.school.institution));
    data.education.school.rows.forEach((r) => {
      const bm = el("div", "edu-metric");
      const bmr = el("div", "edu-metric-row");
      bmr.append(el("span", "edu-suffix", r.label), el("span", "edu-val", r.score));
      const btr = el("div", "edu-bar-track");
      const bfl = el("div", "edu-bar-fill");
      bfl.style.width = r.pct;
      btr.appendChild(bfl);
      bm.append(bmr, btr);
      sch.appendChild(bm);
    });

    grid.append(kpr, sch);
    container.appendChild(grid);
    sec.appendChild(container);
  }

  function renderContact(onReplay) {
    const sec = document.getElementById("contact");
    if (!sec) return;
    const container = el("div", "slide-inner contact-layout");

    const card = el("div", "contact-card");
    const h2 = el("h2", "contact-h2");
    h2.id = "contact-heading";
    h2.append(document.createTextNode("Let's "), el("em", "serif-accent", "Connect."));

    const st = el("p", "contact-status", data.contact.status);

    const emailBox = el("div", "contact-email-box");
    const mail = el("a", "contact-email", data.profile.email);
    mail.href = `mailto:${data.profile.email}`;
    const cBtn = el("button", "btn btn-secondary btn-sm", "Copy Email");
    cBtn.type = "button";
    cBtn.addEventListener("click", () => copyText(data.profile.email, "Email copied"));
    emailBox.append(mail, cBtn);

    const row = el("div", "btn-row");
    row.appendChild(actionLink("GitHub", data.profile.githubUrl, "btn btn-secondary", { external: true }));
    if (hasValue(data.profile.linkedinUrl)) {
      row.appendChild(actionLink("LinkedIn", data.profile.linkedinUrl, "btn btn-secondary", { external: true }));
    }
    row.appendChild(actionLink("Download Resume", data.profile.resumeUrl, "btn btn-primary", { download: true, downloadName: data.profile.resumeUrl, icon: "download" }));
    const msgToggle = el("button", "btn btn-secondary", "Quick Message");
    msgToggle.type = "button";
    msgToggle.setAttribute("aria-expanded", "false");
    row.appendChild(msgToggle);

    // Inline client-side mailto composer
    const composer = el("div", "composer");
    composer.hidden = true;
    let selectedSubject = data.contact.subjects[0];
    const chipWrap = el("div", "composer-chips");
    data.contact.subjects.forEach((subj, i) => {
      const cb = el("button", i === 0 ? "composer-chip is-active" : "composer-chip", subj);
      cb.type = "button";
      cb.addEventListener("click", () => {
        selectedSubject = subj;
        chipWrap.querySelectorAll(".composer-chip").forEach((x) => x.classList.remove("is-active"));
        cb.classList.add("is-active");
      });
      chipWrap.appendChild(cb);
    });
    const ta = el("textarea", "composer-input");
    ta.placeholder = "Write a short message...";
    ta.setAttribute("aria-label", "Message text");
    const sendBtn = el("button", "btn btn-primary btn-sm", "Open Mail App ↗");
    sendBtn.type = "button";
    sendBtn.style.alignSelf = "flex-start";
    sendBtn.addEventListener("click", () => {
      const url = `mailto:${data.profile.email}?subject=${encodeURIComponent(selectedSubject)}&body=${encodeURIComponent(ta.value.trim())}`;
      window.location.href = url;
    });
    composer.append(chipWrap, ta, sendBtn);
    msgToggle.addEventListener("click", () => {
      composer.hidden = !composer.hidden;
      msgToggle.setAttribute("aria-expanded", String(!composer.hidden));
    });

    card.append(el("span", "slide-eyebrow", data.contact.index), h2, st, emailBox, row, composer);

    const footer = el("footer", "site-footer");
    const fl = el("div", "footer-left");
    const clock = el("span", "ist-clock", "--:-- IST");
    const updateClock = () => {
      try {
        const str = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).format(new Date());
        clock.textContent = `${str} IST`;
      } catch (_e) {}
    };
    updateClock();
    window.setInterval(updateClock, 30000);
    const copySpan = el("span", "");
    copySpan.append(
      document.createTextNode("© "),
      el("span", "", String(new Date().getFullYear())),
      document.createTextNode(` ${data.profile.fullName} · ${data.profile.locationShort}`)
    );
    fl.append(copySpan, clock);

    const fr = el("div", "footer-right");
    const kbdBtn = el("button", "footer-link", "Shortcuts (?)");
    kbdBtn.type = "button";
    kbdBtn.addEventListener("click", () => openModal("kbd-modal"));
    const printBtn = el("button", "footer-link", "Print View");
    printBtn.type = "button";
    printBtn.addEventListener("click", () => window.print());
    const replayBtn = el("button", "footer-link", "Replay Intro");
    replayBtn.type = "button";
    replayBtn.addEventListener("click", onReplay);
    const topBtn = el("a", "footer-link", "Back to top");
    topBtn.href = "#intro";
    fr.append(kbdBtn, printBtn, replayBtn, topBtn);

    footer.append(fl, fr);
    container.append(card, footer);
    sec.appendChild(container);
  }

  function renderPrintResume() {
    const pr = document.getElementById("print-resume");
    if (!pr) return;
    pr.append(
      el("div", "pr-name", data.profile.fullName),
      el("div", "pr-contact", `${data.profile.location} | ${data.profile.email} | ${data.profile.githubUrl}`)
    );
    const addSec = (title, build) => {
      const s = el("section", "pr-sec");
      s.appendChild(el("h2", "pr-h", title));
      build(s);
      pr.appendChild(s);
    };
    addSec("Experience", (s) => {
      data.experience.items.forEach((e) => {
        const it = el("div", "pr-item");
        const row = el("div", "pr-row");
        row.append(el("span", "", `${e.company} — ${e.badge}`), el("span", "", e.period));
        const ul = el("ul", "pr-ul");
        e.bullets.forEach((b) => ul.appendChild(el("li", "", b)));
        it.append(row, el("div", "pr-sub", e.location), ul);
        s.appendChild(it);
      });
    });
    addSec("Projects", (s) => {
      data.projects.items.forEach((p) => {
        const it = el("div", "pr-item");
        const row = el("div", "pr-row");
        row.append(el("span", "", p.title), el("span", "", p.date || p.subtitle));
        it.append(row, el("p", "", p.summary));
        s.appendChild(it);
      });
    });
    addSec("Skills", (s) => {
      data.skills.groups.forEach((g) => {
        s.appendChild(el("p", "", `${g.category}: ${g.items.join(", ")}`));
      });
    });
    addSec("Credentials", (s) => {
      data.credentials.achievements.forEach((a) => s.appendChild(el("p", "", `${a.badge} — ${a.title} (${a.meta})`)));
      data.credentials.certifications.forEach((c) => s.appendChild(el("p", "", `${c.title} — ${c.issuer}`)));
    });
    addSec("Education", (s) => {
      s.appendChild(el("p", "", `${data.education.degree.institution} — ${data.education.degree.program} (${data.education.degree.period}) · CGPA: ${data.education.degree.score}`));
      data.education.school.rows.forEach((r) => s.appendChild(el("p", "", `${data.education.school.institution} — ${r.label}: ${r.score}`)));
    });
  }

  /* ------------------------------------------------------------------------
     Modals, Command Palette & Shortcuts
     ------------------------------------------------------------------------ */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = true;
  }

  function anyOverlayOpen() {
    const ids = ["cmd-palette", "kbd-modal", "sql-drawer", "project-drawer", "studio-popover"];
    return ids.some((id) => {
      const node = document.getElementById(id);
      return node && !node.hidden;
    });
  }

  function setupCommandPalette(studio, onReplay) {
    const input = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");
    const trigger = document.getElementById("cmd-trigger");
    if (!input || !list) return;

    const jump = (id) => {
      const s = document.getElementById(id);
      if (s) s.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    };

    const actions = [
      { label: "Intro", group: "01", run: () => jump("intro") },
      { label: "Experience", group: "02", run: () => jump("experience") },
      { label: "Projects", group: "03", run: () => jump("projects") },
      { label: "Skills", group: "04", run: () => jump("skills") },
      { label: "Credentials", group: "05", run: () => jump("credentials") },
      { label: "Education / Academics", group: "05", run: () => jump("credentials") },
      { label: "Contact", group: "06", run: () => jump("contact") },
      { label: "Open SQL Workbench", group: "Drawer", run: () => openDrawer("sql-drawer") },
      { label: "Inspect: Credit Card Risk Prediction", group: "Project", run: () => openProjectDrawer("credit-card-risk") },
      { label: "Inspect: Inventory Management", group: "Project", run: () => openProjectDrawer("inventory-management") },
      { label: "Toggle Light / Dark Theme", group: "Studio", run: studio.toggleTheme },
      { label: "Accent: Oxford", group: "Studio", run: () => studio.setAccent("oxford") },
      { label: "Accent: Forest", group: "Studio", run: () => studio.setAccent("forest") },
      { label: "Accent: Graphite", group: "Studio", run: () => studio.setAccent("graphite") },
      { label: "Font: Editorial (Serif)", group: "Studio", run: () => studio.setFont("editorial") },
      { label: "Font: Engineer (Sans)", group: "Studio", run: () => studio.setFont("engineer") },
      { label: "Copy Email", group: "Action", run: () => copyText(data.profile.email, "Email copied") },
      { label: "Open GitHub", group: "Link", run: () => window.open(data.profile.githubUrl, "_blank", "noopener,noreferrer") },
      { label: "Print B&W ATS Resume", group: "Action", run: () => window.print() },
      { label: "Keyboard Shortcuts (?)", group: "Help", run: () => openModal("kbd-modal") },
      { label: "Replay Opening Cover", group: "Action", run: onReplay }
    ];

    let filtered = actions.slice();
    let idx = 0;

    const render = () => {
      list.textContent = "";
      if (!filtered.length) {
        const li = el("li", "");
        li.style.padding = "14px";
        li.style.textAlign = "center";
        li.style.color = "var(--muted)";
        li.textContent = "No matching commands.";
        list.appendChild(li);
        return;
      }
      filtered.forEach((a, i) => {
        const li = document.createElement("li");
        const b = el("button", i === idx ? "cmd-item is-selected" : "cmd-item");
        b.type = "button";
        b.append(el("span", "", a.label), el("span", "cmd-group", a.group));
        b.addEventListener("click", () => {
          closeModal("cmd-palette");
          a.run();
        });
        li.appendChild(b);
        list.appendChild(li);
      });
    };

    const open = () => {
      openModal("cmd-palette");
      input.value = "";
      filtered = actions.slice();
      idx = 0;
      render();
      window.requestAnimationFrame(() => input.focus());
    };

    if (trigger) trigger.addEventListener("click", open);
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      filtered = actions.filter((a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q));
      idx = 0;
      render();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length) { idx = (idx + 1) % filtered.length; render(); }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length) { idx = (idx - 1 + filtered.length) % filtered.length; render(); }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[idx]) {
          const run = filtered[idx].run;
          closeModal("cmd-palette");
          run();
        }
      }
    });

    return { open };
  }

  /* ------------------------------------------------------------------------
     Delegated 1px Spotlight Hover Border
     ------------------------------------------------------------------------ */
  function setupSpotlight() {
    if (!finePointer()) return;
    document.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Navigation, Dot Rail & Scroll-Spy
     ------------------------------------------------------------------------ */
  function setupNav(studio, cmd, onReplay) {
    const slides = Array.from(document.querySelectorAll(".slide"));
    const railDots = document.getElementById("rail-dots");
    const railReadout = document.getElementById("rail-readout");
    const nav = document.getElementById("primary-nav");
    const toggle = document.getElementById("nav-toggle");
    const prog = document.getElementById("reading-progress");

    const dots = slides.map((s) => {
      const a = el("a", "rail-dot");
      a.href = `#${s.id}`;
      a.setAttribute("data-label", s.getAttribute("data-slide-label") || s.id);
      a.setAttribute("aria-label", `Jump to ${s.getAttribute("data-slide-label")}`);
      if (railDots) railDots.appendChild(a);
      return a;
    });

    const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
    let current = 0;

    function setActive(i) {
      current = i;
      const id = slides[i].id;
      slides[i].classList.add("is-active");
      if (railReadout) railReadout.textContent = `${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
      navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
    }

    if ("IntersectionObserver" in window && slides.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const i = slides.indexOf(entry.target);
              if (i !== -1) setActive(i);
            }
          });
        },
        { threshold: 0.35 }
      );
      slides.forEach((s) => io.observe(s));
    }

    window.addEventListener("scroll", () => {
      if (!prog) return;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)).toFixed(4) : 0})`;
    }, { passive: true });

    if (toggle && nav) {
      const close = () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      };
      toggle.addEventListener("click", () => {
        const open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
      });
      navLinks.forEach((l) => l.addEventListener("click", close));
      window.addEventListener("resize", () => { if (window.innerWidth > 860) close(); });
    }

    document.querySelectorAll("[data-close-drawer]").forEach((n) =>
      n.addEventListener("click", () => closeDrawer(n.getAttribute("data-close-drawer")))
    );
    document.querySelectorAll("[data-close-modal]").forEach((n) =>
      n.addEventListener("click", () => closeModal(n.getAttribute("data-close-modal")))
    );

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const cp = document.getElementById("cmd-palette");
        if (cp && !cp.hidden) closeModal("cmd-palette");
        else cmd.open();
        return;
      }

      if (e.key === "Escape") {
        const pop = document.getElementById("studio-popover");
        const cp = document.getElementById("cmd-palette");
        const km = document.getElementById("kbd-modal");
        const sd = document.getElementById("sql-drawer");
        const pd = document.getElementById("project-drawer");
        const navOpen = nav && nav.classList.contains("is-open");

        if (pop && !pop.hidden) {
          pop.hidden = true;
          const sb = document.getElementById("studio-trigger");
          if (sb) { sb.setAttribute("aria-expanded", "false"); sb.focus(); }
        } else if (cp && !cp.hidden) {
          closeModal("cmd-palette");
        } else if (km && !km.hidden) {
          closeModal("kbd-modal");
        } else if (sd && !sd.hidden) {
          closeDrawer("sql-drawer");
        } else if (pd && !pd.hidden) {
          closeDrawer("project-drawer");
        } else if (navOpen) {
          nav.classList.remove("is-open");
          if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
        } else if (activeNotifs.length) {
          removeNotif(activeNotifs[activeNotifs.length - 1], false);
        }
        return;
      }

      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

      const introOverlay = document.getElementById("intro-overlay");
      if (introOverlay && !introOverlay.classList.contains("is-hidden")) return;

      if (e.key === "/" || (e.key === "?" && !anyOverlayOpen())) {
        e.preventDefault();
        if (e.key === "/") cmd.open();
        else openModal("kbd-modal");
        return;
      }

      if (anyOverlayOpen()) return;

      const low = e.key.toLowerCase();
      if (low === "s") { openDrawer("sql-drawer"); return; }
      if (low === "t") { studio.toggleTheme(); return; }
      if (low === "r") { onReplay(); return; }
      if (low === "p") { window.print(); return; }

      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && tag !== "BUTTON") {
        e.preventDefault();
        const next = e.key === "ArrowDown" ? Math.min(slides.length - 1, current + 1) : Math.max(0, current - 1);
        slides[next].scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Opening Animation: "Editorial Name Press & Sheet Lift" (~1.55s)
     ------------------------------------------------------------------------ */
  function createIntro(onRevealed) {
    const overlay = document.getElementById("intro-overlay");
    const rule = overlay ? overlay.querySelector(".sheet-rule") : null;
    const counter = document.getElementById("sheet-counter");
    let timers = [];
    let raf = null;
    let running = false;
    let bound = false;

    const clear = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    };

    const finish = () => {
      clear();
      running = false;
      if (overlay) {
        overlay.classList.remove("is-playing", "is-lifting");
        overlay.classList.add("is-hidden");
        overlay.setAttribute("aria-hidden", "true");
      }
      document.body.style.overflow = "";
      if (!document.body.classList.contains("site-revealed")) {
        document.body.classList.add("site-revealed");
        if (onRevealed) onRevealed();
      }
      if (bound && overlay) {
        bound = false;
        overlay.removeEventListener("click", finish);
        document.removeEventListener("keydown", onKey);
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };

    function play(force) {
      if (!overlay) { finish(); return; }
      clear();
      running = true;
      if (force) {
        window.scrollTo({ top: 0, behavior: "auto" });
        document.body.classList.remove("site-revealed");
      }
      overlay.classList.remove("is-hidden", "is-lifting", "is-playing");
      overlay.setAttribute("aria-hidden", "false");
      if (rule) rule.style.transform = "scaleX(0)";
      if (counter) counter.textContent = "00";
      document.body.style.overflow = "hidden";

      void overlay.offsetWidth;
      if (!bound) {
        bound = true;
        overlay.addEventListener("click", finish);
        document.addEventListener("keydown", onKey);
      }
      overlay.classList.add("is-playing");

      const start = performance.now();
      const dur = 820;
      const tick = (now) => {
        if (!running) return;
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        if (rule) rule.style.transform = `scaleX(${eased.toFixed(4)})`;
        if (counter) counter.textContent = String(Math.round(eased * 100)).padStart(2, "0");
        if (t < 1) raf = window.requestAnimationFrame(tick);
      };
      timers.push(window.setTimeout(() => { raf = window.requestAnimationFrame(tick); }, 220));

      timers.push(window.setTimeout(finish, 2400));
      timers.push(
        window.setTimeout(() => {
          if (!running) return;
          overlay.classList.add("is-lifting");
          document.body.classList.add("site-revealed");
          if (onRevealed) onRevealed();
        }, 1050)
      );
      timers.push(window.setTimeout(finish, 1650));
    }

    return {
      start() {
        if (reducedMotion()) { finish(); return; }
        if (isLocal()) { play(false); return; }
        try {
          if (window.sessionStorage.getItem("introSeen") === "1") { finish(); return; }
          window.sessionStorage.setItem("introSeen", "1");
        } catch (_e) {}
        play(false);
      },
      replay: () => play(true)
    };
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  const redrawCanvas = setupCanvas();
  const studio = setupStudio(redrawCanvas);
  const triggerStats = renderIntro();
  const intro = createIntro(triggerStats);

  setupSqlDrawer();
  renderExperience();
  renderProjects();
  renderSkills();
  renderCredentials();
  renderContact(intro.replay);
  renderPrintResume();
  setupSpotlight();

  // Dynamic Year Hooks
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((n) => { n.textContent = currentYear; });

  // 404-Proof Resume Download Handler (http/https HEAD check -> B&W print fallback)
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href$="resume.pdf"]');
    if (!link) return;
    const proto = window.location.protocol;
    if (proto !== "http:" && proto !== "https:") return;
    e.preventDefault();
    const href = link.getAttribute("href");
    fetch(href, { method: "HEAD" })
      .then((res) => {
        if (res.ok) {
          const a = document.createElement("a");
          a.href = href;
          a.setAttribute("download", "Sriram_prasath_VS_Resume.pdf");
          document.body.appendChild(a);
          a.click();
          a.remove();
        } else {
          showToast("resume.pdf not uploaded yet — opening print-ready B&W resume (Save as PDF).");
          window.setTimeout(() => window.print(), 380);
        }
      })
      .catch(() => {
        showToast("resume.pdf not uploaded yet — opening print-ready B&W resume (Save as PDF).");
        window.setTimeout(() => window.print(), 380);
      });
  });

  const cmd = setupCommandPalette(studio, intro.replay);
  setupNav(studio, cmd, intro.replay);
  intro.start();
})();
