const whatsappNumber = "201221339731"; // used by js/common.js if needed

// Products come from js/common.js: the database when accounts are set up,
// otherwise the built-in list in js/catalog.js.
async function renderProducts() {
  const J = window.Jadwaly;
  const pdfGrid = document.getElementById("pdf-grid");
  const courseGrid = document.getElementById("courses-grid");
  const schoolGrid = document.getElementById("school-grid");
  const extraGrid = document.getElementById("extra-grid");
  if (!J || !pdfGrid || !courseGrid) return;

  if (J.configured) {
    const skeleton =
      '<article class="pcard is-skeleton" aria-hidden="true"></article>'.repeat(
        3,
      );
    pdfGrid.innerHTML = skeleton;
    courseGrid.innerHTML = skeleton;
    if (schoolGrid) schoolGrid.innerHTML = skeleton;
    if (extraGrid) extraGrid.innerHTML = skeleton;
  }

  try {
    const { products } = await J.loadProducts();
    const fill = (grid, type) => {
      const list = products.filter((p) => p.type === type);
      // منتج واحد: بنشيل السكرول بار والكارت ياخد العرض كله في النص
      grid.classList.toggle("is-single", list.length === 1);
      grid.innerHTML = list.length
        ? list.map(J.cardHTML).join("")
        : '<p class="grid-empty">المنتجات هتتضاف هنا قريب.</p>';
    };
    fill(pdfGrid, "pdf");
    fill(courseGrid, "course");
    if (schoolGrid) fill(schoolGrid, "school");
    if (extraGrid) fill(extraGrid, "extra");
  } catch (err) {
    console.error("Failed to load products:", err);
    document.querySelectorAll(".product-grid").forEach((g) => g.classList.remove("is-single"));
    const msg =
      '<p class="grid-empty">حصلت مشكلة في تحميل المنتجات. جرّبي تحدّثي الصفحة.</p>';
    pdfGrid.innerHTML = msg;
    courseGrid.innerHTML = msg;
    if (schoolGrid) schoolGrid.innerHTML = msg;
    if (extraGrid) extraGrid.innerHTML = msg;
  }
}

const productsReady = renderProducts();

function initGrid(grid) {
  if (grid.dataset.indicator) return;
  grid.dataset.indicator = "1";
  const wrap = document.createElement("div");
  wrap.className = "scroll-indicator-wrap";
  wrap.innerHTML =
    '<div class="scroll-track"><div class="scroll-thumb"></div></div>';
  grid.after(wrap);

  const track = wrap.querySelector(".scroll-track");
  const thumb = wrap.querySelector(".scroll-thumb");

  function updateThumb() {
    const max = grid.scrollWidth - grid.clientWidth;
    const pct = max > 0 ? Math.abs(grid.scrollLeft) / max : 0;
    const tw = (grid.clientWidth / grid.scrollWidth) * 100;
    thumb.style.width = tw.toFixed(1) + "%";
    thumb.style.marginRight = (pct * (100 - tw)).toFixed(2) + "%";
  }

  grid._updateThumb = updateThumb;
  grid.addEventListener("scroll", updateThumb, { passive: true });
  window.addEventListener("resize", updateThumb, { passive: true });
  updateThumb();

  let isDragging = false;
  let startX = 0;
  let startScroll = 0;

  thumb.style.cursor = "grab";

  thumb.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.pageX;
    startScroll = grid.scrollLeft;
    thumb.style.cursor = "grabbing";
    thumb.style.transition = "none";
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const delta = e.pageX - startX;
    const scrollRatio = grid.scrollWidth / track.clientWidth;
    grid.scrollLeft = startScroll + delta * scrollRatio;
  });

  document.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    thumb.style.cursor = "grab";
    thumb.style.transition = "";
  });
}

// indicators are created up-front (no late insertion below the grids); after the
// products render we only refresh the thumb size
document.querySelectorAll(".product-grid").forEach(initGrid);
productsReady.then(() =>
  document
    .querySelectorAll(".product-grid")
    .forEach((g) => g._updateThumb && g._updateThumb()),
);

(function () {
  const root = document.querySelector(".curricula-marquee");
  if (!root) return;

  const viewport = root.querySelector(".viewport");
  const track = root.querySelector(".track");

  const originals = Array.from(track.children);
  for (let i = 0; i < 3; i++) {
    originals.forEach((el) => {
      const clone = el.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  const SPEED = 40;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let loopWidth = 0;
  let pos = 0;
  let last = 0;
  let hovering = false;
  let dragging = false;
  let touching = false;
  let resumeTimer = null;
  let startX = 0;
  let startScroll = 0;

  function measure() {
    loopWidth = track.scrollWidth / 4;
    if (!pos) pos = loopWidth;
    viewport.scrollLeft = pos;
  }

  function wrap() {
    if (!loopWidth) return;
    if (viewport.scrollLeft >= loopWidth * 2) {
      viewport.scrollLeft -= loopWidth;
      pos = viewport.scrollLeft;
    } else if (viewport.scrollLeft <= 1) {
      viewport.scrollLeft += loopWidth;
      pos = viewport.scrollLeft;
    }
  }

  function isPaused() {
    return hovering || dragging || touching;
  }

  let rafId = 0;
  let visible = true;
  function tick(t) {
    rafId = 0;
    if (!visible) { last = 0; return; }
    const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
    last = t;
    if (!isPaused() && !reduceMotion) {
      pos += SPEED * dt;
      viewport.scrollLeft = pos;
      wrap();
    }
    rafId = requestAnimationFrame(tick);
  }

  viewport.addEventListener(
    "scroll",
    () => {
      if (isPaused()) {
        pos = viewport.scrollLeft;
        wrap();
      }
    },
    { passive: true },
  );

  viewport.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") hovering = true;
  });

  viewport.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    hovering = false;
    pos = viewport.scrollLeft;
  });

  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    dragging = true;
    startX = e.clientX;
    startScroll = viewport.scrollLeft;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    viewport.scrollLeft = startScroll - (e.clientX - startX);
    wrap();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    pos = viewport.scrollLeft;
    if (viewport.hasPointerCapture(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId);
    }
  }

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "touchstart",
    () => {
      touching = true;
      clearTimeout(resumeTimer);
    },
    { passive: true },
  );

  viewport.addEventListener(
    "touchend",
    () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        touching = false;
        pos = viewport.scrollLeft;
      }, 1500);
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    const ratio = loopWidth ? viewport.scrollLeft / loopWidth : 1;
    loopWidth = track.scrollWidth / 4;
    pos = ratio * loopWidth;
    viewport.scrollLeft = pos;
  });

  window.addEventListener("load", measure);
  measure();
  if (!reduceMotion) {
    rafId = requestAnimationFrame(tick);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => {
        visible = es[0].isIntersecting;
        if (visible && !rafId) { last = 0; rafId = requestAnimationFrame(tick); }
      }).observe(root);
    }
  }
})();

(function () {
  const items = document.querySelectorAll(".stat-number");
  if (!items.length) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const toNumber = (s) =>
    parseInt(
      s.replace(/[٠-٩]/g, (d) => arabicDigits.indexOf(d)).replace(/[٬,]/g, ""),
      10,
    );
  const format = new Intl.NumberFormat("ar-EG");
  const DURATION = 1600;

  const data = [];
  items.forEach((el) => {
    const match = el.textContent
      .trim()
      .match(/^([^٠-٩0-9٬,]*)([٠-٩0-9٬,]+)([^٠-٩0-9٬,]*)$/);
    if (!match) return;
    const target = toNumber(match[2]);
    if (!target) return;
    const item = { el, prefix: match[1], suffix: match[3], target };
    el.textContent = item.prefix + format.format(0) + item.suffix;
    data.push(item);
  });

  function run(item) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / DURATION, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      item.el.textContent =
        item.prefix +
        format.format(Math.round(item.target * eased)) +
        item.suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const item = data.find((d) => d.el === entry.target);
        if (item) run(item);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );

  data.forEach((d) => observer.observe(d.el));
})();

(function () {
  const el = document.querySelector(".cta-reg");
  if (!el) return;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  el.classList.add("is-armed");
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      el.classList.add("is-in");
      io.disconnect();
    },
    { threshold: 0.2 },
  );
  io.observe(el);
})();

(function () {
  const header = document.querySelector("header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

/* ===================== حياة أكتر ===================== */
const _reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const _clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* 4) ميلة كروت المنتجات مع الماوس */
(function () {
  if (_reduce || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const MAX = 5;
  let cur = null, ev = null, raf = 0;
  const reset = () => {
    if (!cur) return;
    cur.classList.remove("is-tilting");
    cur.style.removeProperty("--rx");
    cur.style.removeProperty("--ry");
    cur = null;
  };
  const apply = () => {
    raf = 0;
    if (!cur || !ev) return;
    const r = cur.getBoundingClientRect();
    const px = (ev.clientX - r.left) / r.width - 0.5;
    const py = (ev.clientY - r.top) / r.height - 0.5;
    cur.style.setProperty("--ry", (px * MAX * 2).toFixed(2) + "deg");
    cur.style.setProperty("--rx", (-py * MAX * 2).toFixed(2) + "deg");
  };
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const card = e.target.closest && e.target.closest(".pcard:not(.is-skeleton)");
    if (!card || card.parentElement.classList.contains("is-single")) return reset();
    if (card !== cur) { reset(); cur = card; card.classList.add("is-tilting"); }
    ev = e;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  document.addEventListener("mouseleave", reset);
  addEventListener("scroll", reset, { passive: true });
})();

/* 5) الخطوات: الخط بيتملي والأرقام بتتفعّل مع السكرول */
(function () {
  const grid = document.querySelector(".steps-grid");
  if (!grid || _reduce) return;
  const steps = Array.from(grid.querySelectorAll(".step"));
  grid.classList.add("steps-js");
  const wide = matchMedia("(min-width: 761px)");
  const marks = [0.05, 0.5, 0.95];
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    if (wide.matches) {
      const p = _clamp((vh * 0.85 - grid.getBoundingClientRect().top) / (vh * 0.45), 0, 1);
      grid.style.setProperty("--sp", p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle("is-on", p >= (marks[i] ?? 1)));
    } else {
      steps.forEach((s) => s.classList.toggle("is-on", s.getBoundingClientRect().top < vh * 0.8));
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req, { passive: true });
  update();
})();

/* 7) زرار واتساب عايم على الموبايل بعد أول سكرول */
(function () {
  const src = document.querySelector(".header-cta");
  if (!src) return;
  const a = document.createElement("a");
  a.className = "wa-float";
  a.href = src.href;
  a.target = "_blank";
  a.rel = "noopener";
  a.setAttribute("aria-label", "كلمينا على واتساب (يفتح في نافذة جديدة)");
  a.innerHTML = '<svg class="icon icon-whatsapp" aria-hidden="true"><use href="#i-whatsapp"/></svg><span>كلمينا</span>';
  document.body.appendChild(a);
  let scrolled = false, atFooter = false;
  const sync = () => a.classList.toggle("is-on", scrolled && !atFooter);
  addEventListener("scroll", () => { const s = scrollY > 400; if (s !== scrolled) { scrolled = s; sync(); } }, { passive: true });
  const footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { atFooter = es.some((e) => e.isIntersecting); sync(); }).observe(footer);
  }
})();
