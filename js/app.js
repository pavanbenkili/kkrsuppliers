(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  // =====================================================
  //  LANGUAGE (English / Telugu)
  // =====================================================
  let lang = store.get("lang") || SITE_CONFIG.defaultLanguage || "en";
  const t = (key) => (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;

  function applyLanguage(newLang) {
    lang = TRANSLATIONS[newLang] ? newLang : "en";
    store.set("lang", lang);
    document.documentElement.lang = lang;
    document.body.classList.toggle("lang-te", lang === "te");
    document.title = t("brand");
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
    renderGallery();
  }
  $$(".lang-btn").forEach((btn) => btn.addEventListener("click", () => applyLanguage(btn.dataset.lang)));

  // =====================================================
  //  MOBILE MENU
  // =====================================================
  const nav = $("#nav");
  $("#menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

  // =====================================================
  //  GALLERY — drop photos into the category folders:
  //    images/gallery/tents/       image_1.jpg, image_2.jpg ...
  //    images/gallery/decoration/  image_1.jpg, image_2.jpg ...
  //    images/gallery/catering/    image_1.jpg, image_2.jpg ...
  //    images/gallery/events/      image_1.jpg, image_2.jpg ...
  //  (jpg / jpeg / png / webp) — found automatically, in number order.
  // =====================================================
  const GALLERY_DIR = "images/gallery/";
  const CATEGORIES = ["tents", "decoration", "catering", "events"];
  const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];
  const MAX_GAP = 3; // stop looking after this many missing numbers in a row

  const grid = $("#galleryGrid");
  const emptyMsg = $("#galleryEmpty");
  const photosByCat = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
  let visible = [];
  let currentFilter = "all";

  // Resolves with the URL of the first extension that loads, or null.
  function findImage(category, n) {
    return new Promise((resolve) => {
      let i = 0;
      const tryNext = () => {
        if (i >= EXTENSIONS.length) return resolve(null);
        const src = `${GALLERY_DIR}${category}/image_${n}.${EXTENSIONS[i++]}`;
        const probe = new Image();
        probe.onload = () => resolve(src);
        probe.onerror = tryNext;
        probe.src = src;
      };
      tryNext();
    });
  }

  async function loadCategory(category) {
    let n = 1;
    let misses = 0;
    while (misses < MAX_GAP) {
      const src = await findImage(category, n++);
      if (src) {
        misses = 0;
        photosByCat[category].push({ src, category });
        renderGallery();
      } else {
        misses++;
      }
    }
  }

  async function loadGallery() {
    await Promise.all(CATEGORIES.map(loadCategory));
    renderGallery();
  }

  function renderGallery() {
    if (!grid) return;
    visible = currentFilter === "all"
      ? CATEGORIES.flatMap((c) => photosByCat[c])
      : photosByCat[currentFilter] || [];
    grid.innerHTML = "";

    visible.forEach((photo, index) => {
      const item = document.createElement("div");
      item.className = "gallery-item";
      item.tabIndex = 0;

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = t("cat." + photo.category);
      img.loading = "lazy";
      item.appendChild(img);

      const label = document.createElement("span");
      label.className = "cat-label";
      label.textContent = t("cat." + photo.category);
      item.appendChild(label);

      item.addEventListener("click", () => openLightbox(index));
      item.addEventListener("keydown", (e) => { if (e.key === "Enter") openLightbox(index); });
      grid.appendChild(item);
    });

    emptyMsg.hidden = visible.length > 0;
  }

  $$(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      $$(".filter").forEach((b) => b.classList.toggle("active", b === btn));
      renderGallery();
    })
  );

  // =====================================================
  //  LIGHTBOX
  // =====================================================
  const lightbox = $("#lightbox");
  const lbImage = $("#lbImage");
  let lbIndex = 0;

  function openLightbox(i) {
    lbIndex = i;
    lbImage.src = visible[i].src;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }
  function stepLightbox(d) {
    if (!visible.length) return;
    lbIndex = (lbIndex + d + visible.length) % visible.length;
    lbImage.src = visible[lbIndex].src;
  }
  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => stepLightbox(-1));
  $("#lbNext").addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  // =====================================================
  //  ENQUIRY FORM → WhatsApp (primary number)
  // =====================================================
  const waNumber = SITE_CONFIG.whatsappNumber;
  $("#whatsappFloat").href = `https://wa.me/${waNumber}`;

  $("#enquiryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const lines = [
      t("form.greeting"),
      `${t("form.name")}: ${f.name.value}`,
      `${t("form.phone")}: ${f.phone.value}`,
      f.date.value && `${t("form.date")}: ${f.date.value}`,
      f.guests.value && `${t("form.guests")}: ${f.guests.value}`,
      `${t("form.service")}: ${f.service.options[f.service.selectedIndex].text}`,
      f.message.value && `${t("form.message")}: ${f.message.value}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  // =====================================================
  //  INIT
  // =====================================================
  $("#year").textContent = new Date().getFullYear();
  applyLanguage(lang);
  loadGallery();
})();
