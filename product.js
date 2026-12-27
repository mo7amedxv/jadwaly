(async function () {
  const J = window.Jadwaly;
  const root = document.getElementById("pd-root");
  const esc = J.esc;
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const nameParam = params.get("n");

  const typeLabel = { pdf: "الملفات الرقمية", course: "الكورسات", school: "التقوية المدرسية", extra: "الدورات التدريبية" };
  const typeAnchor = { pdf: "pdfs", course: "courses", school: "school", extra: "extra" };
  const detailsHref = (p) =>
    p.id ? `product.html?id=${encodeURIComponent(p.id)}` : `product.html?n=${encodeURIComponent(p.name)}`;

  // يقبل مصفوفة أو نص كل سطر فيه ميزة
  const toList = (v) => {
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    if (typeof v === "string") return v.split(/\r?\n/).map((s) => s.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
    return [];
  };
  const paragraphs = (t) =>
    String(t || "").split(/\r?\n\s*\r?\n/).map((x) => x.trim()).filter(Boolean)
      .map((x) => `<p>${esc(x).replace(/\r?\n/g, "<br>")}</p>`).join("");

  function notFound() {
    document.title = "المنتج مش موجود — جدولي";
    root.innerHTML = `<div class="pd-empty"><h1>المنتج ده مش موجود</h1><p>ممكن يكون اتشال أو الرابط غلط.</p><a class="pd-btn pd-btn-primary" href="index.html">شوفي كل المنتجات</a></div>`;
  }

  let all = [];
  try { all = (await J.loadProducts()).products || []; } catch (e) { console.error(e); }
  const p = all.find((x) => (id ? x.id === id : x.name === nameParam));
  if (!p) return notFound();

  const isCourse = p.type === "course" || p.type === "extra";
  const label = isCourse ? "سجّلي الآن" : "اشتري الآن";
  const buyHref = p.id ? `account.html?buy=${encodeURIComponent(p.id)}` : J.wa(`السلام عليكم، حابة أشتري: ${p.name}`);
  const askHref = J.wa(`السلام عليكم، عندي سؤال عن: ${p.name}`);
  const hasPrice = !!p.price;
  const saving = p.was && hasPrice ? p.was - p.price : 0;
  const features = toList(p.features);
  const longText = p.details ? paragraphs(p.details) : "";
  const lead = p.desc || "";

  const trust = [
    hasPrice ? ["fa-solid fa-wallet", "الدفع بفودافون كاش"] : null,
    ["fa-solid fa-circle-check", hasPrice ? (isCourse ? "الدخول من صفحتك بعد تأكيد الدفع" : "التحميل من صفحتك بعد تأكيد الدفع") : "طلبك بيتأكد وبيظهر في صفحتك"],
    ["fa-brands fa-whatsapp", "دعم مباشر على واتساب"],
  ].filter(Boolean);

  const others = all.filter((x) => x !== p && x.name !== p.name);
  const related = [...others.filter((x) => x.type === p.type), ...others.filter((x) => x.type !== p.type)].slice(0, 3);

  const priceHTML = hasPrice
    ? `<div class="pd-price"><span class="pd-amount">${J.fmt.format(p.price)}</span><span class="pd-currency">ج.م</span>
        ${p.was ? `<s class="pd-was">${J.fmt.format(p.was)}</s>` : ""}
        ${saving > 0 ? `<span class="pd-save">وفّري ${J.fmt.format(saving)} ج.م</span>` : ""}</div>`
    : "";

  document.title = `${p.name} — جدولي`;
  const meta = document.getElementById("pd-meta-desc");
  if (meta) meta.setAttribute("content", lead.slice(0, 150));

  root.innerHTML = `
    <nav class="pd-crumbs" aria-label="مسار الصفحة">
      <a href="index.html">الرئيسية</a><span aria-hidden="true">/</span>
      <a href="index.html#${typeAnchor[p.type] || "pdfs"}">${esc(typeLabel[p.type] || "المنتجات")}</a><span aria-hidden="true">/</span>
      <span aria-current="page">${esc(p.name)}</span>
    </nav>
    <div class="pd-main">
      <div class="pd-media">
        ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" width="800" height="600" />` : ""}
        ${p.badge ? `<span class="pd-badge">${esc(p.badge)}</span>` : ""}
      </div>
      <div class="pd-info">
        <a class="pd-tag" href="index.html#${typeAnchor[p.type] || "pdfs"}">${esc(typeLabel[p.type] || "منتج")}</a>
        <h1 class="pd-title">${esc(p.name)}</h1>
        <p class="pd-lead">${esc(lead)}</p>
        ${priceHTML}
        <div class="pd-actions">
          <a class="pd-btn pd-btn-primary" href="${esc(buyHref)}">${label}</a>
          <a class="pd-btn pd-btn-ghost" href="${esc(askHref)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> اسألي قبل ما تطلبي</a>
        </div>
        <ul class="pd-trust">${trust.map(([ic, t]) => `<li><i class="${ic}"></i>${esc(t)}</li>`).join("")}</ul>
      </div>
    </div>
    ${longText ? `<section class="pd-section pd-text"><h2>عن المنتج</h2>${longText}</section>` : ""}
    ${features.length ? `<section class="pd-section"><h2>هتاخدي إيه؟</h2><ul class="pd-features">${features.map((f) => `<li><i class="fa-solid fa-check"></i><span>${esc(f)}</span></li>`).join("")}</ul></section>` : ""}
    ${related.length ? `<section class="pd-section"><h2>ممكن يعجبك كمان</h2><div class="pd-related">${related.map((r) => `
      <a class="pd-rcard" href="${esc(detailsHref(r))}">${r.img ? `<img loading="lazy" src="${esc(r.img)}" alt="${esc(r.name)}" />` : ""}
      <div><b>${esc(r.name)}</b>${r.price ? `<span>${J.fmt.format(r.price)} ج.م</span>` : ""}</div></a>`).join("")}</div></section>` : ""}
    <div class="pd-bar">${hasPrice ? `<div class="pd-bar-info"><span>${esc(p.name)}</span><b>${J.fmt.format(p.price)} ج.م</b></div>` : `<span></span>`}<a class="pd-btn pd-btn-primary" href="${esc(buyHref)}">${label}</a></div>
  `;

  // show the mobile buy bar only after the main actions scroll out of view
  const bar = root.querySelector(".pd-bar"), actions = root.querySelector(".pd-actions");
  if (bar && actions) {
    if (!("IntersectionObserver" in window)) bar.classList.add("is-on");
    else new IntersectionObserver(([e]) => bar.classList.toggle("is-on", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(actions);
  }
})();
