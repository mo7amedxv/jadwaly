(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (cls, on) => root.classList.toggle(cls, on);

  /* ================= cursor: dot + lagging ring ================= */
  const dot = document.createElement("div"); dot.className = "jc-dot";
  const ring = document.createElement("div"); ring.className = "jc-ring";
  const label = document.createElement("span"); ring.appendChild(label);
  [dot, ring].forEach((el) => { el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); });
  root.classList.add("jc-on");

  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  const LINK = '.jc-sb, a, button, label, select, summary, [role="button"], [role="tab"], [data-open], .row, input[type="checkbox"], input[type="radio"], input[type="file"]';
  const CARD = ".pcard, .pd-rcard";
  const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="button"]):not([type="submit"]), textarea';

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    set("jc-show", true);
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    const t = e.target.closest ? e.target : null;
    const card = t && t.closest(CARD), link = t && t.closest(LINK), text = t && t.closest(TEXT);
    set("jc-text", !!text);
    set("jc-label", !!card && !text);
    set("jc-link", !!link && !card);
    if (card) {
      const buy = t.closest(".pcard-btn:not(:disabled):not([aria-disabled='true'])");
      label.textContent = (buy && buy.dataset.cursor) || (buy ? "شراء" : card.dataset.cursor || "شوفي");
    }
  }, { passive: true });
  addEventListener("pointerdown", () => set("jc-down", true));
  addEventListener("pointerup", () => set("jc-down", false));
  document.addEventListener("mouseleave", () => set("jc-show", false));
  document.addEventListener("mouseenter", () => set("jc-show", true));

  let running = false;
  function loop() {
    rx += (x - rx) * (reduce ? 1 : 0.18);
    ry += (y - ry) * (reduce ? 1 : 0.18);
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    running = !reduce && (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1);
    if (running) requestAnimationFrame(loop);
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && !running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });

  /* small screens: use the browser's native scrollbars */
  if (matchMedia("(max-width: 859px)").matches) return;

  /* ================= unified custom scrollbars ================= */
  const SKIP = ".curricula-marquee, .product-grid, .tips-grid, [data-no-sb], .jc-sb, .jc-dot, .jc-ring";
  const all = new Set();
  const byEl = new Map(); // element -> { x, y }
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; all.forEach((b) => b.update()); }); };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  function createBar(el, axis, page) {
    const v = axis === "y";
    const bar = document.createElement("div");
    bar.className = "jc-sb jc-sb-" + axis + (page ? " jc-sb-page" : "");
    bar.setAttribute("aria-hidden", "true");
    const ARR = '<svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5 5 3.5l3 3"/></svg>';
    bar.innerHTML = page ? `<span class="jc-arr jc-up">${ARR}</span><i></i><span class="jc-arr jc-dn">${ARR}</span>` : "<i></i>";
    const thumb = bar.querySelector("i");
    const upA = bar.querySelector(".jc-up"), dnA = bar.querySelector(".jc-dn");
    document.body.appendChild(bar);

    const scroller = () => (page ? document.scrollingElement || root : el);
    let drag = null, hE = false, hB = false, timer = 0, rtl = false, rtlKnown = null, lastHit = 0, covered = false;
    const hold = () => hE || hB || !!drag;

    function show() {
      if (page) return;
      bar.classList.add("on");
      clearTimeout(timer);
      if (!hold()) timer = setTimeout(() => bar.classList.remove("on"), 900);
    }
    function hide() { bar.style.display = "none"; }

    function update() {
      if (!page && !el.isConnected) return destroy();
      const s = scroller();
      const size = v ? s.clientHeight : s.clientWidth;
      const total = v ? s.scrollHeight : s.scrollWidth;
      if (total <= size + 1) return hide();
      if (page && (getComputedStyle(document.body).overflowY === "hidden" || getComputedStyle(root).overflowY === "hidden")) return hide();

      let r;
      if (page) r = { left: 0, top: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight };
      else {
        r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return hide();
      }
      if (rtlKnown === null) rtlKnown = getComputedStyle(page ? root : el).direction === "rtl";
      rtl = rtlKnown;
      bar.dir = rtl ? "rtl" : "ltr";

      const top = page ? 0 : clamp(r.top, 0, innerHeight);
      const bottom = page ? innerHeight : clamp(r.bottom, 0, innerHeight);
      const left = page ? 0 : clamp(r.left, 0, innerWidth);
      const right = page ? innerWidth : clamp(r.right, 0, innerWidth);
      const pad = page ? 0 : 4;
      // product sliders: sit the bar below the cards instead of over their bottom edge
      const gap = !page && el.matches && el.matches(".product-grid") ? 18 : 0;

      if (v) {
        bar.style.cssText = `display:block;top:${top + pad}px;height:${Math.max(0, bottom - top - pad * 2)}px;width:${page ? 16 : 8}px;left:${page ? innerWidth - 16 : rtl ? left + 1 : right - 9}px`;
      } else {
        bar.style.cssText = `display:block;left:${left + 4}px;width:${Math.max(0, right - left - 8)}px;height:8px;top:${Math.min(bottom - 9 + gap, innerHeight - 9)}px`;
      }

      // keep the bar hidden when something else (modal/overlay) covers the scroller
      if (!page) {
        // hit-testing is expensive: re-check at most every 300ms and reuse the answer in between
        const now = performance.now();
        if (now - lastHit > 300) {
          lastHit = now;
          const px = v ? (rtl ? left + 24 : right - 24) : clamp((left + right) / 2, 0, innerWidth - 1);
          const py = v ? clamp((top + bottom) / 2, 0, innerHeight - 1) : bottom - 24;
          const hit = document.elementFromPoint(px, py);
          covered = !!(hit && !el.contains(hit) && !hit.closest(".jc-sb"));
        }
        if (covered) { bar.style.display = "none"; return; }
      }

      const trackLen = (v ? bar.clientHeight : bar.clientWidth) - (page ? 40 : 0);
      const th = Math.max(28, (trackLen * size) / total);
      const max = total - size;
      const frac = clamp((v ? s.scrollTop : Math.abs(s.scrollLeft)) / max, 0, 1);
      if (page) { upA.classList.toggle("off", s.scrollTop <= 0); dnA.classList.toggle("off", s.scrollTop >= max - 1); }
      tgt.off = frac * (trackLen - th); tgt.th = th; tgt.rtl = rtl;
      if (!cur.init) { cur.off = tgt.off; cur.th = tgt.th; cur.init = true; }
      animate();
    }

    // smooth thumb: ease toward the target instead of jumping
    const cur = { off: 0, th: 0, init: false }, tgt = { off: 0, th: 0, rtl: false };
    let anim = 0;
    function paint() {
      if (v) { thumb.style.height = cur.th + "px"; thumb.style.transform = `translateY(${cur.off}px)`; }
      else { thumb.style.width = cur.th + "px"; thumb.style.transform = `translateX(${tgt.rtl ? -cur.off : cur.off}px)`; }
    }
    function animate() {
      if (anim) return;
      const k = reduce ? 1 : 0.22;
      const step = () => {
        cur.off += (tgt.off - cur.off) * k; cur.th += (tgt.th - cur.th) * k;
        const done = Math.abs(tgt.off - cur.off) < 0.2 && Math.abs(tgt.th - cur.th) < 0.2;
        if (done) { cur.off = tgt.off; cur.th = tgt.th; }
        paint();
        anim = done ? 0 : requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }

    function destroy() {
      bar.remove(); all.delete(api);
      const m = byEl.get(el); if (m) { delete m[axis]; if (!m.x && !m.y) byEl.delete(el); }
    }

    bar.addEventListener("pointerdown", (e) => {
      const arr = e.target.closest && e.target.closest(".jc-arr");
      if (arr) {
        const dir = arr.classList.contains("jc-up") ? -1 : 1, d = scroller();
        d.scrollBy({ top: dir * 120, behavior: "smooth" });
        const t0 = setTimeout(() => { rep_ = setInterval(() => d.scrollBy({ top: dir * 28, behavior: "instant" }), 16); }, 380);
        let rep_ = 0;
        const stopRep = () => { clearTimeout(t0); clearInterval(rep_); removeEventListener("pointerup", stopRep); removeEventListener("pointercancel", stopRep); };
        addEventListener("pointerup", stopRep); addEventListener("pointercancel", stopRep);
        e.preventDefault();
        return;
      }
      const s = scroller();
      const size = v ? s.clientHeight : s.clientWidth, total = v ? s.scrollHeight : s.scrollWidth;
      if (e.target === thumb) {
        drag = { p: v ? e.clientY : e.clientX, s: v ? s.scrollTop : Math.abs(s.scrollLeft), size, total };
        bar.setPointerCapture(e.pointerId); bar.classList.add("is-drag"); show();
      } else {
        const r = thumb.getBoundingClientRect();
        const dir = (v ? e.clientY < r.top : e.clientX < r.left) ? -1 : 1;
        s.scrollBy({ [v ? "top" : "left"]: dir * size * 0.9, behavior: "smooth" });
      }
      e.preventDefault();
    });
    bar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const s = scroller();
      const trackLen = (v ? bar.clientHeight : bar.clientWidth) - (page ? 40 : 0);
      const th = v ? thumb.offsetHeight : thumb.offsetWidth;
      let d = (((v ? e.clientY : e.clientX) - drag.p) * (drag.total - drag.size)) / Math.max(1, trackLen - th);
      if (!v && rtl) d = -d;
      const n = clamp(drag.s + d, 0, drag.total - drag.size);
      s.scrollTo(v ? { top: n, behavior: "instant" } : { left: rtl ? -n : n, behavior: "instant" });
    });
    const end = () => { drag = null; bar.classList.remove("is-drag"); show(); };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
    bar.addEventListener("pointerenter", () => { hB = true; show(); });
    bar.addEventListener("pointerleave", () => { hB = false; show(); });
    if (!page) {
      el.addEventListener("pointerenter", () => { hE = true; show(); });
      el.addEventListener("pointerleave", () => { hE = false; show(); });
    }

    const api = { update, show, destroy };
    all.add(api);
    return api;
  }

  function ensure(el, axis, page) {
    let m = byEl.get(el);
    if (!m) byEl.set(el, (m = {}));
    if (!m[axis]) m[axis] = createBar(el, axis, page);
  }

  const SCROLLY = /(auto|scroll|overlay)/;
  function scan() {
    document.body.querySelectorAll("*").forEach((el) => {
      if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) return;
      if (el.closest(SKIP)) return;
      const cs = getComputedStyle(el);
      if (SCROLLY.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) ensure(el, "y", false);
      if (SCROLLY.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) ensure(el, "x", false);
    });
    schedule();
  }

  // page scrollbar: the native one is browser chrome (cursor can't be styled over it), so it is replaced by the custom bar
  ensure(root, "y", true);
  addEventListener("scroll", (e) => {
    const t = e.target === document ? root : e.target;
    const m = byEl.get(t);
    // ignore scrolls that no custom bar cares about (e.g. the auto-scrolling marquee, every frame)
    if (!m && t !== root) return;
    if (m) { if (m.x) m.x.show(); if (m.y) m.y.show(); }
    schedule();
  }, { passive: true, capture: true });
  let rsT = 0;
  addEventListener("resize", () => { schedule(); clearTimeout(rsT); rsT = setTimeout(() => idle(scan), 300); }, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);

  const own = (n) => n.nodeType === 1 && n.closest && n.closest(".jc-sb,.jc-dot,.jc-ring");
  let scanT = 0;
  new MutationObserver((muts) => {
    if (!muts.some((m) => !own(m.target) && (m.type === "attributes" || [...m.addedNodes, ...m.removedNodes].some((n) => !own(n))))) return;
    clearTimeout(scanT); scanT = setTimeout(() => idle(scan), 600);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

  // the full-DOM scan is heavy: run it when the browser is idle, not during page load
  function idle(f) { "requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200); }
  if (document.readyState === "complete") idle(scan);
  else addEventListener("load", () => idle(scan));
  setTimeout(() => idle(scan), 1500);
})();
