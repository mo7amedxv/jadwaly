(function () {
  const C = window.JADWALY_CONFIG || {};
  const configured = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  const sb = configured ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
  const fmt = new Intl.NumberFormat("ar-EG");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const normPhone = (p) => String(p || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "");
  const validPhone = (p) => /^01[0125]\d{8}$/.test(p);
  const emailOf = (p) => `${p}@${C.EMAIL_DOMAIN || "jadwaly.app"}`;
  const wa = (msg) => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const errMsg = (e) => {
    const m = (e && e.message) || "";
    if (/already registered/i.test(m)) return "الرقم ده مسجل قبل كده، يمكن تسجيل الدخول به.";
    if (/invalid login/i.test(m)) return "الرقم أو كلمة السر غلط.";
    if (/at least 6|weak/i.test(m)) return "كلمة السر لازم تكون ٦ حروف على الأقل.";
    return "حصلت مشكلة. حاولوا مرة أخرى.";
  };

  async function loadProducts() {
    const fallback = () => ({ products: window.JADWALY_CATALOG || [], fromDb: false });
    if (!sb) return fallback();
    const { data, error } = await sb.from("products").select("*").eq("active", true).order("sort_order");
    if (error || !data || !data.length) return fallback();
    return {
      fromDb: true,
      products: data.map((r) => ({
        id: r.id, type: r.type, name: r.name, desc: r.description, price: r.price != null ? +r.price : null,
        was: r.was_price ? +r.was_price : 0, badge: r.badge, featured: r.featured, img: r.image_url || `imgs/cover-${r.type === "pdf" ? "pdf" : "course"}.svg`,
        details: r.details, features: r.features,
      })),
    };
  }

  // Shorten card text only; product.html shows the full description
  const DESC_LIMIT = 110;
  const shorten = (t) => {
    const s = String(t || "");
    if (s.length <= DESC_LIMIT) return s;
    const cut = s.slice(0, DESC_LIMIT + 1);
    return cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : DESC_LIMIT).replace(/[\s.،,؛:]+$/, "") + "…";
  };

  function cardHTML(p) {
    const saving = p.was && p.price ? p.was - p.price : 0;
    const label = p.type === "course" || p.type === "extra" ? "سجّلي الآن" : "اشتري الآن";
    const details = p.id ? `product.html?id=${encodeURIComponent(p.id)}` : `product.html?n=${encodeURIComponent(p.name)}`;
    const href = p.id ? `account.html?buy=${encodeURIComponent(p.id)}` : wa(`السلام عليكم، حابة أشتري: ${p.name}`);
    return `
      <article class="pcard${p.featured ? " pcard--featured" : ""}">
        <div class="pcard-media">
          ${p.img ? `<a href="${esc(details)}" class="pcard-link" tabindex="-1" aria-hidden="true"><img width="400" height="300" loading="lazy" src="${esc(p.img)}" alt=""></a>` : ""}
          ${p.badge ? `<span class="pcard-badge">${esc(p.badge)}</span>` : ""}
        </div>
        <div class="pcard-body">
          <h3 class="pcard-title"><a href="${esc(details)}" class="pcard-link">${esc(p.name)}</a></h3>
          <p class="pcard-desc">${esc(shorten(p.desc))}</p>
          ${saving > 0 ? `<p class="pcard-save">وفّري ${fmt.format(saving)} ج.م عن شراء الباقتين لوحدهم</p>` : ""}
          <div class="pcard-footer">
            <p class="pcard-price">
              ${p.price ? `<span class="amount">${fmt.format(p.price)}</span>
              <span class="currency">ج.م</span>` : ""}
              ${p.price && p.was ? `<s class="pcard-was">${fmt.format(p.was)}</s>` : ""}
            </p>
            <a href="${esc(href)}" class="pcard-btn${label === "اشتري الآن" ? " pcard-btn--buy" : ""}">${label}</a>
          </div>
        </div>
      </article>`;
  }

  async function getUser() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session ? data.session.user : null;
  }
  async function getProfile() {
    const u = await getUser();
    if (!u) return null;
    const { data } = await sb.from("profiles").select("*").eq("id", u.id).maybeSingle();
    return data;
  }
  const signUp = (name, phone, pw) =>
    sb.auth.signUp({ email: emailOf(phone), password: pw, options: { data: { full_name: name, phone } } });
  const signIn = (phone, pw) => sb.auth.signInWithPassword({ email: emailOf(phone), password: pw });
  const signOut = () => sb.auth.signOut();

  window.Jadwaly = { configured, sb, C, fmt, esc, normPhone, validPhone, wa, errMsg, loadProducts, cardHTML, getUser, getProfile, signUp, signIn, signOut };

  getUser().then((u) =>
    document.querySelectorAll("[data-account-link]").forEach((a) => (a.href = u ? "account.html" : "login.html")),
  );
})();
