const whatsappNumber = "201024165262";

// badge: small label on the image. was: combined price of the pieces (shows the saving).
const pdfs = [
  {
    img: "imgs/pdf1.avif",
    name: "خطة تنشيط الحضانة",
    desc: "الحضانة هادية؟ الملف ده فيه أنشطة للأطفال وجدول تعليمي وترفيهي جاهز تطبّقيه.",
    price: 200,
  },
  {
    img: "imgs/pdf2.avif",
    name: "الباقة الإدارية",
    desc: "ملفات الأطفال والمعلمات، والعقود، والحضور والانصراف، واللوائح، والمصروفات والمخزون. ورق الحضانة كله في مكان واحد.",
    price: 300,
    badge: "للإدارة",
  },
  {
    img: "imgs/pdf4.avif",
    name: "الباقة التعليمية السنوية",
    desc: "خطط شهرية وأسبوعية ويومية، وتحضيرات عربي وإنجليزي وماث، وأنشطة STEM وFun Day، ودليل المعلمة وتقييمات الأطفال. السنة كلها متحضرة.",
    price: 800,
    badge: "للمعلمات",
  },
  {
    img: "imgs/pdf5.avif",
    name: "الباقة الشاملة",
    desc: "التعليمية والإدارية مع بعض. اشتري مرة، وخلّصي السنة.",
    price: 1000,
    was: 1100,
    badge: "الأوفر",
    featured: true,
  },
];

const courses = [
  {
    img: "imgs/course1.avif",
    name: "تأسيس اللغة العربية: نور البيان",
    desc: "تعلّمي الأطفال القراءة والكتابة خطوة بخطوة، مع تطبيقات عملية وشهادة معتمدة.",
    price: 500,
    badge: "بشهادة معتمدة",
  },
  {
    img: "imgs/course2.avif",
    name: "تأسيس الإنجليزية: Jolly Phonics",
    desc: "الأصوات الـ42 والحركات والقراءة المبكرة، بطريقة الأطفال بيحبوها.",
    price: 600,
  },
  {
    img: "imgs/course5.avif",
    name: "إدارة وتنظيم الحضانات",
    desc: "من التخطيط للتشغيل: الجودة والجداول والتسويق. بشهادة معتمدة.",
    price: 900,
    badge: "بشهادة معتمدة",
  },
];

const formatPrice = new Intl.NumberFormat("ar-EG");

function renderCards(itemsArray, containerId, itemTypeLabel, buttonLabel) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = itemsArray
    .map((item) => {
      const message = `السلام عليكم، حابة أشتري ${itemTypeLabel}: ${item.name}`;
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      const saving = item.was ? item.was - item.price : 0;
      return `
        <article class="pcard${item.featured ? " pcard--featured" : ""}">
          <div class="pcard-media">
            <img width="400" height="300" loading="lazy" src="${item.img}" alt="${item.name}">
            ${item.badge ? `<span class="pcard-badge">${item.badge}</span>` : ""}
          </div>
          <div class="pcard-body">
            <h3 class="pcard-title">${item.name}</h3>
            <p class="pcard-desc">${item.desc}</p>
            ${saving > 0 ? `<p class="pcard-save">وفّري ${formatPrice.format(saving)} ج.م عن شراء الباقتين لوحدهم</p>` : ""}
            <div class="pcard-footer">
              <p class="pcard-price">
                <span class="amount">${formatPrice.format(item.price)}</span>
                <span class="currency">ج.م</span>
                ${item.was ? `<s class="pcard-was">${formatPrice.format(item.was)}</s>` : ""}
              </p>
              <a href="${whatsappUrl}" target="_blank" rel="noopener" class="pcard-btn">${buttonLabel}</a>
            </div>
          </div>
        </article>`;
    })
    .join("");
}

renderCards(pdfs, "pdf-grid", "ملف", "اشتري الآن");
renderCards(courses, "courses-grid", "دورة", "سجّلي الآن");

function initGrid(grid) {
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

document.querySelectorAll(".product-grid").forEach(initGrid);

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

  function tick(t) {
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    if (!isPaused() && !reduceMotion) {
      pos += SPEED * dt;
      viewport.scrollLeft = pos;
      wrap();
    }
    requestAnimationFrame(tick);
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
  requestAnimationFrame(tick);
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
// Products come from js/common.js: the database when accounts are set up,
// otherwise the built-in list in js/catalog.js.
async function renderProducts() {
  const J = window.Jadwaly;
  const pdfGrid = document.getElementById("pdf-grid");
  const courseGrid = document.getElementById("courses-grid");
  if (!J || !pdfGrid || !courseGrid) return;

  if (J.configured) {
    const skeleton =
      '<article class="pcard is-skeleton" aria-hidden="true"></article>'.repeat(
        3,
      );
    pdfGrid.innerHTML = skeleton;
    courseGrid.innerHTML = skeleton;
  }

  const { products } = await J.loadProducts();
  const fill = (grid, type) => {
    const list = products.filter((p) => p.type === type);
    grid.innerHTML = list.length
      ? list.map(J.cardHTML).join("")
      : '<p class="grid-empty">المنتجات هتتضاف هنا قريب.</p>';
  };
  fill(pdfGrid, "pdf");
  fill(courseGrid, "course");
}

const productsReady = renderProducts();

function initGrid(grid) {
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

productsReady.then(() =>
  document.querySelectorAll(".product-grid").forEach(initGrid),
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

  function tick(t) {
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    if (!isPaused() && !reduceMotion) {
      pos += SPEED * dt;
      viewport.scrollLeft = pos;
      wrap();
    }
    requestAnimationFrame(tick);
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
  requestAnimationFrame(tick);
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
