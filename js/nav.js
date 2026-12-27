/* قائمة الموبايل: فتح/إغلاق + إمكانية الوصول */
(function () {
  "use strict";

  var html = document.documentElement;
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  var overlay = document.querySelector(".nav-overlay");
  var closeBtn = nav.querySelector(".nav-close");
  var desktop = window.matchMedia("(min-width: 769px)");

  function isOpen() {
    return html.classList.contains("nav-open");
  }

  function setOpen(open, returnFocus) {
    if (open === isOpen()) return;
    html.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (open) {
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    } else if (returnFocus !== false) {
      btn.focus({ preventScroll: true });
    }
  }

  btn.addEventListener("click", function () {
    setOpen(!isOpen());
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });
  }

  if (overlay) {
    overlay.addEventListener("click", function () {
      setOpen(false);
    });
  }

  // أي ضغطة على لينك داخل القائمة تقفلها
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false, false);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen()) return;

    if (e.key === "Escape") {
      setOpen(false);
      return;
    }

    // نخلّي التاب يلف جوّه القائمة
    if (e.key === "Tab") {
      var items = nav.querySelectorAll("a[href], button");
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // لو الشاشة كبرت (مثلاً لفّ الموبايل) نقفل القائمة
  function onResize(e) {
    if (e.matches) setOpen(false, false);
  }
  if (desktop.addEventListener) desktop.addEventListener("change", onResize);
  else desktop.addListener(onResize);

  // الرجوع بزرار Back (bfcache)
  window.addEventListener("pageshow", function () {
    html.classList.remove("nav-open");
    btn.setAttribute("aria-expanded", "false");
  });
})();

/* marks the nav link of the section being read */
(function () {
  "use strict";
  var links = [].slice.call(document.querySelectorAll('#site-nav ul a[href^="#"]'));
  if (!links.length) return;
  function update() {
    var line = window.innerHeight * 0.35;
    var current = window.scrollY < line ? links[0] : null;
    links.forEach(function (a) {
      var el = a.hash && document.querySelector(a.hash);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) current = a;
    });
    links.forEach(function (a) {
      if (a === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("load", update);
  update();
})();
