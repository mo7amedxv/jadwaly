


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
      
      grid.classList.toggle("is-single", list.length === 1);
      grid.innerHTML = list.length
        ? list.map(J.cardHTML).join("")
        : `<p class="grid-empty">مفيش كورسات معروضة هنا حاليًا.<a href="https://wa.me/${(window.JADWALY_CONFIG || {}).WHATSAPP}" target="_blank" rel="noopener">اسألوا على واتساب</a></p>`;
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

renderProducts();

const SLIDER_ARROW = (d) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';


function initSlider(grid) {
  if (grid.dataset.slider) return;
  grid.dataset.slider = "1";

  const ctrl = document.createElement("div");
  ctrl.className = "slider-ctrl";
  ctrl.setAttribute("data-off", "");
  ctrl.innerHTML =
    '<button type="button" class="slider-btn" data-dir="-1" aria-label="السابق">' + SLIDER_ARROW("m9 6 6 6-6 6") + "</button>" +
    '<div class="slider-track" aria-hidden="true"><div class="slider-thumb"></div></div>' +
    '<button type="button" class="slider-btn" data-dir="1" aria-label="التالي">' + SLIDER_ARROW("m15 6-6 6 6 6") + "</button>";
  grid.after(ctrl);

  
  const title = grid.closest("section")?.querySelector(".section-title");
  if (title) {
    const wide = matchMedia("(min-width: 860px)");
    const place = () => {
      title.classList.toggle("has-slider", wide.matches);
      wide.matches ? title.append(ctrl) : grid.after(ctrl);
      update();
    };
    wide.addEventListener("change", place);
    queueMicrotask(place);
  }

  const [prev, next] = ctrl.querySelectorAll(".slider-btn");
  const track = ctrl.querySelector(".slider-track");
  const thumb = ctrl.querySelector(".slider-thumb");
  const isRtl = () => getComputedStyle(grid).direction === "rtl";

  function update() {
    const max = grid.scrollWidth - grid.clientWidth;
    const off = max <= 1 || grid.classList.contains("is-single");
    ctrl.toggleAttribute("data-off", off);
    grid.classList.toggle("has-more", !off && Math.abs(grid.scrollLeft) < max - 1);
    if (off) return;
    const pos = Math.abs(grid.scrollLeft);
    const pct = Math.min(1, Math.max(0, pos / max));
    const tw = Math.max(20, (track.clientWidth * grid.clientWidth) / grid.scrollWidth);
    const x = pct * (track.clientWidth - tw);
    thumb.style.width = tw.toFixed(1) + "px";
    thumb.style.transform = "translateX(" + (isRtl() ? -x : x).toFixed(1) + "px)";
    prev.disabled = pos <= 1;
    next.disabled = pos >= max - 1;
  }

  ctrl.addEventListener("click", (e) => {
    const b = e.target.closest(".slider-btn");
    if (!b || b.disabled) return;
    const card = grid.firstElementChild;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 16;
    const step = (card ? card.getBoundingClientRect().width : grid.clientWidth * 0.8) + gap;
    grid.scrollBy({ left: +b.dataset.dir * (isRtl() ? -1 : 1) * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  grid.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("load", update);
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(grid);
  new MutationObserver(update).observe(grid, { childList: true });
  update();
}

document.querySelectorAll(".product-grid, .tips-grid, .testimonials-grid").forEach(initSlider);

(function () {
  const header = document.querySelector("header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", update, { passive: true });
  update();
})();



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

// Stat counters (.stat-number)
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const fmt = new Intl.NumberFormat("ar-EG");
  const toNumber = (t) => +t.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");

  document.fonts.ready.then(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const { view, end, text } = e.target.counter;
      let start;
      const tick = (now) => {
        start ??= now;
        const p = Math.min((now - start) / 1400, 1);
        view.textContent = p < 1 ? "+" + fmt.format(Math.round(end * (1 - (1 - p) ** 3))) : text;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { rootMargin: "0px 0px -10% 0px" });

    document.querySelectorAll(".stat-number").forEach((el) => {
      const text = el.textContent.trim(), end = toNumber(text);
      if (!end) return;
      const view = document.createElement("span"), spoken = document.createElement("span");
      view.setAttribute("aria-hidden", "true");
      view.textContent = text;
      spoken.textContent = text;
      spoken.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
      el.textContent = "";
      el.append(view, spoken);
      view.style.cssText = `display:inline-block;font-variant-numeric:tabular-nums;min-width:${view.offsetWidth}px`;
      view.textContent = "+" + fmt.format(0);
      el.counter = { view, end, text };
      io.observe(el);
    });
  });
})();
