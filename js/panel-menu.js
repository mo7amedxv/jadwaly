(() => {
  const menu = document.querySelector("header .acts, header .foot");
  if (!menu) return;
  const header = menu.closest("header");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "pm-btn";
  btn.innerHTML = "<span></span><span></span>";
  header.classList.add("has-pm");
  menu.classList.add("pm-menu");
  header.append(btn);

  const set = (open) => {
    document.body.classList.toggle("pm-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    document.querySelectorAll("main, .tabs").forEach((el) => (el.inert = open));
  };
  set(false);
  btn.onclick = () => set(!document.body.classList.contains("pm-open"));
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("pm-open")) {
      set(false);
      btn.focus();
    }
  });
  matchMedia("(max-width: 768px)").addEventListener("change", () => set(false));
})();
