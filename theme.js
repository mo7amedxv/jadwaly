/* A product image that fails to load gets the matching cover instead of a broken box. */
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!img.matches?.(".pcard-media img, .pd-media img, .pd-rcard img, #plist img") || img.dataset.cover) return;
  img.dataset.cover = "1";
  const course = /كورس|دورة|تأسيس|إدارة وتنظيم/.test(img.alt + img.closest("article, .row, a, main")?.textContent.slice(0, 80));
  img.src = `imgs/cover-${course ? "course" : "pdf"}.svg`;
}, true);
