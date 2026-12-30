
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

  
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false, false);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen()) return;

    if (e.key === "Escape") {
      setOpen(false);
      return;
    }

    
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

  
  function onResize(e) {
    if (e.matches) setOpen(false, false);
  }
  if (desktop.addEventListener) desktop.addEventListener("change", onResize);
  else desktop.addListener(onResize);

  
  window.addEventListener("pageshow", function () {
    html.classList.remove("nav-open");
    btn.setAttribute("aria-expanded", "false");
  });
})();

// Mark the header link of the section on screen.
(function () {
  var items = Array.prototype.map
    .call(document.querySelectorAll('#site-nav a[href^="#"]'), function (a) {
      var ids = [a.hash.slice(1)];
      // The school courses section belongs to the courses link too.
      if (ids[0] === "courses") ids.push("school");
      return { link: a, sections: ids.map(function (id) { return document.getElementById(id); }).filter(Boolean) };
    })
    .filter(function (x) { return x.sections.length; });
  if (!items.length) return;
  function update() {
    var line = window.innerHeight * 0.35;
    items.forEach(function (x) {
      var on = x.sections.some(function (section) {
        var r = section.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      if (on) x.link.setAttribute("aria-current", "true");
      else x.link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
})();
