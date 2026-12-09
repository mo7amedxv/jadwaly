/* Jadwaly custom right-click menu: opens anywhere, adds link / image / selection actions.
   Kept native: form fields (paste, spellcheck), video/audio/iframes, Shift/Ctrl+right-click,
   touch long-press and the keyboard Menu key. Sits BELOW the custom cursor (z-index 99999). */
(function () {
  if (window.__jdCtx) return;
  window.__jdCtx = true;

  // root folder of the site = the folder this script lives in, so links work from any page depth (blogs/, etc.)
  const cs = document.currentScript;
  const BASE = cs && cs.src ? new URL(".", cs.src).href : new URL(".", location.href).href;

  const WA = (window.JADWALY_CONFIG && window.JADWALY_CONFIG.WHATSAPP) || "201221339731";
  const NATIVE = 'input,textarea,select,[contenteditable="true"],video,audio,canvas,iframe,object,embed';
  const ICON = {
    home: "M3 11l9-8 9 8M5 10v10h14V10", file: "M7 3h7l5 5v13H7zM14 3v5h5",
    cap: "M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
    wa: "M21 12a9 9 0 01-13.4 7.8L3 21l1.3-4.4A9 9 0 1121 12z",
    link: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
    reload: "M20 12a8 8 0 11-2.3-5.7M20 4v5h-5", back: "M5 12h14M13 6l6 6-6 6",
    copy: "M9 9h11v12H9zM5 15V3h11", open: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6",
  };
  const accountHref = () => { const a = document.querySelector("[data-account-link]"); return (a && a.getAttribute("href")) || BASE + "account.html"; };
  const safeUrl = (u) => /^(https?:|mailto:|tel:)/i.test(u || "");

  const GENERAL = [
    { t: "الرئيسية", i: "home", href: () => BASE + "index.html" },
    { t: "الملفات", i: "file", href: () => BASE + "index.html#pdfs" },
    { t: "الكورسات", i: "cap", href: () => BASE + "index.html#courses" },
    { t: "حسابي", i: "user", href: accountHref },
    { sep: 1 },
    { t: "كلمينا على واتساب", i: "wa", ext: 1, href: () => "https://wa.me/" + WA + "?text=" + encodeURIComponent("السلام عليكم، كنت حابة أسأل عن ملفات ودورات جدولي") },
    { sep: 1 },
    { t: "نسخ رابط الصفحة", i: "link", act: () => copyText(location.href, "تم نسخ الرابط") },
    { t: "تحديث الصفحة", i: "reload", act: () => location.reload() },
    { t: "رجوع", i: "back", act: () => history.back() },
  ];

  /* menu-specific extras for what was right-clicked */
  function contextual(t) {
    const out = [];
    const sel = window.getSelection && String(window.getSelection()).trim();
    if (sel) out.push({ t: "نسخ النص المحدد", i: "copy", act: () => copyText(sel, "تم نسخ النص") });
    const a = t.closest && t.closest("a[href]");
    if (a && safeUrl(a.href)) {
      out.push({ t: "فتح الرابط", i: "open", href: () => a.href });
      out.push({ t: "فتح في تاب جديد", i: "open", ext: 1, href: () => a.href });
      out.push({ t: "نسخ عنوان الرابط", i: "link", act: () => copyText(a.href, "تم نسخ الرابط") });
    }
    const img = t.closest && t.closest("img");
    const src = img && (img.currentSrc || img.src);
    if (src && safeUrl(src)) {
      out.push({ t: "فتح الصورة في تاب جديد", i: "image", ext: 1, href: () => src });
      out.push({ t: "نسخ رابط الصورة", i: "copy", act: () => copyText(src, "تم نسخ رابط الصورة") });
    }
    if (out.length) out.push({ sep: 1 });
    return out;
  }

  const st = document.createElement("style");
  st.textContent = `
.jd-ctx{position:fixed;z-index:99995;min-width:220px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;padding:6px;border-radius:14px;background:#fff;color:#2d3748;
  border:1px solid rgba(0,0,0,.08);box-shadow:0 12px 32px rgba(17,17,17,.18);font-size:.95rem;font-weight:500;line-height:1.4;font-family:inherit;direction:rtl;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.jd-ctx[hidden]{display:none}
.jd-ctx a,.jd-ctx button{display:flex;align-items:center;gap:.75rem;width:100%;min-height:42px;padding:.4rem .75rem;border:0;border-radius:9px;background:none;
  color:inherit;font:inherit;text-align:start;text-decoration:none;cursor:pointer;transition:background-color .12s,transform .12s}
.jd-ctx a:hover,.jd-ctx button:hover,.jd-ctx a:focus-visible,.jd-ctx button:focus-visible{background:#fce4ee;color:#9d174d;outline:none}
.jd-ctx a:focus-visible,.jd-ctx button:focus-visible{box-shadow:inset 0 0 0 2px #be185d}
.jd-ctx a:active,.jd-ctx button:active{transform:scale(.97)}
.jd-ctx svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.jd-ctx hr{border:0;border-top:1px solid #eee;margin:5px 4px}
.jd-ctx .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
.jd-ctx-toast{position:fixed;z-index:99996;inset-inline:0;bottom:1.5rem;margin-inline:auto;width:max-content;max-width:calc(100vw - 2rem);padding:.6rem 1.1rem;
  border-radius:10px;background:#1f2433;color:#fff;font-size:.95rem;font-weight:500;line-height:1.5;font-family:inherit;direction:rtl;opacity:0;pointer-events:none;transition:opacity .2s}
.jd-ctx-toast.on{opacity:1}
@media(prefers-reduced-motion:no-preference){.jd-ctx:not([hidden]){animation:jd-pop .12s ease-out}@keyframes jd-pop{from{opacity:0;transform:scale(.96)}}}
@media(prefers-reduced-motion:reduce){.jd-ctx *{transition:none!important}.jd-ctx a:active,.jd-ctx button:active{transform:none;opacity:.8}}`;
  document.head.appendChild(st);

  let menu, toastEl, tt, prev;
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

  function build() {
    menu = document.createElement("div");
    menu.className = "jd-ctx"; menu.hidden = true; menu.tabIndex = -1;
    menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "قائمة سريعة");
    menu.addEventListener("keydown", onKey);
    menu.addEventListener("contextmenu", (e) => e.preventDefault());
    document.body.appendChild(menu);
    toastEl = document.createElement("div");
    toastEl.className = "jd-ctx-toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  function render(list) {
    menu.textContent = "";
    list.forEach((it) => {
      if (it.sep) { const h = document.createElement("hr"); h.setAttribute("role", "separator"); return menu.appendChild(h); }
      const el = document.createElement(it.href ? "a" : "button");
      el.setAttribute("role", "menuitem"); el.tabIndex = -1;
      if (it.href) { el.href = it.href(); if (it.ext) { el.target = "_blank"; el.rel = "noopener"; } }
      else el.type = "button";
      el.innerHTML = svg(it.i);
      const sp = document.createElement("span"); sp.textContent = it.t; el.appendChild(sp);
      if (it.ext) { const v = document.createElement("span"); v.className = "vh"; v.textContent = " (يفتح في نافذة جديدة)"; sp.appendChild(v); }
      el.addEventListener("click", (e) => { if (it.act) { e.preventDefault(); it.act(); } close(!it.act ? true : false); });
      menu.appendChild(el);
    });
  }
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];
  function toast(m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("on"), 2000); }
  function copyText(text, ok) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(ok), () => toast("معرفناش ننسخ"));
    else toast("معرفناش ننسخ");
  }
  function open(x, y, list) {
    if (!menu) build();
    render(list);
    prev = document.activeElement;
    menu.hidden = false; menu.style.visibility = "hidden"; menu.style.left = "0"; menu.style.top = "0";
    const w = menu.offsetWidth, h = menu.offsetHeight, m = 8;
    menu.style.left = Math.max(m, Math.min(x, innerWidth - w - m)) + "px";
    menu.style.top = Math.max(m, Math.min(y, innerHeight - h - m)) + "px";
    menu.style.visibility = ""; menu.focus({ preventScroll: true });
  }
  function close(skipRestore) {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    if (!skipRestore && prev && document.contains(prev)) prev.focus({ preventScroll: true });
  }
  function onKey(e) {
    const list = items(), i = list.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(true);
    else if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); list[(i <= 0 ? list.length : i) - 1].focus(); }
    else if (e.key === "Home") { e.preventDefault(); list[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); list[list.length - 1].focus(); }
    else if (e.key === " " && document.activeElement.tagName === "A") { e.preventDefault(); document.activeElement.click(); }
  }

  document.addEventListener("contextmenu", (e) => {
    if (menu && menu.contains(e.target)) return;
    if (e.button !== 2 || e.shiftKey || e.ctrlKey || e.metaKey) return close(true);   // keyboard / touch / opt-out: native menu
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!t || t.closest(NATIVE)) return close(true);
    e.preventDefault();
    open(e.clientX, e.clientY, contextual(t).concat(GENERAL));
  });
  document.addEventListener("pointerdown", (e) => { if (menu && !menu.hidden && !menu.contains(e.target)) close(true); }, true);
  // close only when the PAGE scrolls (inner auto-scrolling marquees fire scroll every frame)
  addEventListener("scroll", (e) => { const t = e.target; if (t === document || t === document.documentElement || t === document.scrollingElement) close(true); }, { passive: true });
  addEventListener("resize", () => close(true));
  addEventListener("blur", () => close(true));
})();
