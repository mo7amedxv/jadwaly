(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  // scroll reveal for cards only (cheap: one observer, each element observed once then released)
  const REVEAL = ".step, .tcard, .tips-card, .pcard:not(.is-skeleton), .pd-rcard";
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--mo-d", Math.min(i * 50, 200) + "ms");
      e.target.classList.add("mo-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

  function tag(el) {
    if (el.dataset.moTagged) return;
    el.dataset.moTagged = "1";
    if (getComputedStyle(el).animationName !== "none") return;
    el.dataset.mo = "";
    io.observe(el);
  }
  $$(REVEAL).forEach(tag);
  // products render async from the database: pick up new cards only
  const grids = $$(".product-grid");
  grids.forEach((g) => new MutationObserver(() => $$(REVEAL, g).forEach(tag)).observe(g, { childList: true }));
  document.documentElement.classList.add("mo-on");
})();
