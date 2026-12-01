/* جدولي — اللودر: جدول أسبوعي بيتملي (بيظهر مرة واحدة في الجلسة) */
(function () {
  var root = document.getElementById("loader");
  var html = document.documentElement;
  if (!root) return;
  if (!html.classList.contains("has-loader")) { root.remove(); return; }

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var grid = root.querySelector(".ld-grid");
  var pct = root.querySelector(".ld-pct");
  var msg = root.querySelector(".ld-msg");
  var bar = root.querySelector(".ld-bar i");
  var nf = new Intl.NumberFormat("ar-EG");

  var MIN = reduce ? 300 : 800;    // أقل وقت يظهر فيه
  var MAX = 4000;                  // أقصى وقت، بعده يدخل غصب

  /* ---------- بناء الجدول: ٥ أيام × ٤ حصص ---------- */
  var DAYS = ["سبت", "أحد", "اتنين", "تلات", "أربع"];
  var COLORS = ["#ff4d86", "#ffd166", "#5b7cff", "#4fcfae", "#b18cff"];
  var COLS = 5, ROWS = 4, N = COLS * ROWS;
  var cells = [];
  var frag = document.createDocumentFragment();
  DAYS.forEach(function (d) {
    var h = document.createElement("div");
    h.className = "ld-day";
    h.textContent = d;
    frag.appendChild(h);
  });
  for (var i = 0; i < N; i++) {
    var c = document.createElement("div");
    c.className = "ld-c";
    c.style.setProperty("--c", COLORS[(i * 3 + Math.floor(i / COLS)) % COLORS.length]);
    c.style.setProperty("--i", i);
    cells.push(c);
    frag.appendChild(c);
  }
  grid.appendChild(frag);

  /* ---------- الجاهزية: الصفحة + الخطوط + المنتجات ---------- */
  var ready = false;
  function markReady() { ready = true; }
  function waitProducts() {
    var p = null;
    try { p = typeof productsReady !== "undefined" ? productsReady : null; } catch (e) {}
    var cap = new Promise(function (r) { setTimeout(r, 1200); });
    return Promise.race([Promise.resolve(p).catch(function () {}), cap]);
  }
  function whenLoaded() {
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.all([fonts, waitProducts()]).then(markReady, markReady);
  }
  if (document.readyState === "complete") whenLoaded();
  else addEventListener("load", whenLoaded);
  setTimeout(markReady, MAX);

  /* ---------- التقدم والنصوص ---------- */
  var STAGES = [
    [0, "بنجهّز جدولك…"],
    [35, "بنرتّب الحصص…"],
    [75, "لحظات ونخلّص…"],
    [100, "أهلاً بيكِ في جدولي"]
  ];
  var stageIdx = -1, filled = 0;
  function render(v) {
    pct.textContent = nf.format(Math.round(v));
    bar.style.transform = "scaleX(" + (v / 100).toFixed(3) + ")";
    var count = Math.floor((v / 100) * N + 0.0001);
    if (count !== filled) {
      for (var i = 0; i < N; i++) {
        cells[i].classList.toggle("on", i < count);
        cells[i].classList.toggle("next", i === count);
      }
      filled = count;
    }
    var idx = 0;
    for (var j = 0; j < STAGES.length; j++) if (v >= STAGES[j][0]) idx = j;
    if (idx !== stageIdx) {
      stageIdx = idx;
      msg.textContent = STAGES[idx][1];
      msg.style.animation = "none"; void msg.offsetWidth; msg.style.animation = "";
    }
  }

  var t0 = performance.now(), shown = 0, target = 0, finishing = false;
  function frame(now) {
    var el = Math.max(0, now - t0);
    if (!ready || el < MIN) target = Math.max(target, Math.min(90, 90 * (1 - Math.exp(-el / 380))));
    else target = 100;
    shown += (target - shown) * 0.24;
    if (target === 100 && shown > 99.4) shown = 100;
    render(shown);
    if (shown >= 100 && !finishing) {
      finishing = true;
      setTimeout(exit, reduce ? 100 : 180);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- الخروج: الخانات بتختفي والستارة بتطلع ---------- */
  function done() {
    try { sessionStorage.setItem("jadwaly-intro", "1"); } catch (e) {}
    html.classList.remove("has-loader");   // هنا أنيميشنات الصفحة بتبدأ
    root.remove();
    window.dispatchEvent(new Event("jadwaly:loaded"));
  }
  function exit() {
    root.setAttribute("aria-busy", "false");
    if (reduce) { root.classList.add("is-fade"); setTimeout(done, 300); return; }
    root.classList.add("is-exit");
    setTimeout(done, 1100);   // 0.34s تأخير + 0.6s ستارة + هامش
  }
})();
