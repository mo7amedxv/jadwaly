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
})();
