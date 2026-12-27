// Count the stats up once, the first time each enters the viewport. Final text is kept exactly.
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
    }), { threshold: 0.6 });

    document.querySelectorAll(".stat-number").forEach((el) => {
      const text = el.textContent.trim(), end = toNumber(text);
      if (!end) return;
      const view = document.createElement("span"), spoken = document.createElement("span");
      view.setAttribute("aria-hidden", "true");
      view.textContent = text;
      spoken.textContent = text; // screen readers always get the final value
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
