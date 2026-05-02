/** 木羽集 MUYO — 商品目录与展示 */
const QUIZ_URL = "https://secai-dru.pages.dev/";

function getCatalog() {
  return window.PRODUCTS || {};
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

/** 编码路径中的中文、空格与 &，保证资源 URL 正确 */
function encodePath(relPath) {
  return relPath
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

/** 商品图相对路径：首页为 product/...，系列页为 ../product/... */
function imageUrl(imgPath) {
  if (!imgPath) return "";
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  const clean = imgPath.replace(/^\/+/, "");
  const encoded = encodePath(clean);
  const loc = window.location.pathname.replace(/\\/g, "/");
  const inCategories =
    /\/categories\//i.test(loc) ||
    /\/categories\/[^/]+\.html$/i.test(loc);
  return (inCategories ? "../" : "") + encoded;
}

/** 与 muyoT 一致：优先 MUYO_CURRENT_LANG（切换语言时已同步），再读存储 */
function muyoActiveLang() {
  const cur = window.MUYO_CURRENT_LANG;
  if (cur === "zh" || cur === "en" || cur === "de") return cur;
  if (typeof window.muyoGetLang === "function") return window.muyoGetLang();
  return "zh";
}

function pickProductCopy(p, catKey, idx) {
  const lang = muyoActiveLang();
  if (lang === "zh") {
    return { name: p.name, tag: p.tag, desc: p.desc, foot: p.foot };
  }
  const ov = window.PRODUCT_LANG?.[lang]?.[catKey]?.[idx];
  if (ov && ov.name) return ov;
  return { name: p.name, tag: p.tag, desc: p.desc, foot: p.foot };
}

function renderProducts() {
  let notice = "能量水晶与定制款请联系顾问确认工期与库存";
  if (typeof window.muyoT === "function") {
    notice = window.muyoT("energy_notice");
  } else {
    const L = muyoActiveLang();
    if (L === "en") notice = "Energy crystals & bespoke pieces—contact us for timing & availability";
    else if (L === "de")
      notice = "Energie-Kristalle & Maßanfertigung—bitte Lieferzeit & Verfügbarkeit erfragen";
  }

  document.querySelectorAll(".product-grid[data-category]").forEach((grid) => {
    const catKey = grid.getAttribute("data-category");
    const list = getCatalog()[catKey] || [];
    grid.innerHTML = list
      .map((p, idx) => {
        const c = pickProductCopy(p, catKey, idx);
        return `
      <article class="product-card">
        <figure>
          <img src="${escapeHtml(imageUrl(p.img))}" alt="" width="600" height="600" loading="lazy" />
        </figure>
        <p class="product-energy-banner">${escapeHtml(notice)}</p>
        <div class="product-body">
          <span class="product-meta">${escapeHtml(c.tag)}</span>
          <h3>${escapeHtml(c.name)}</h3>
          <p class="product-desc">${escapeHtml(c.desc)}</p>
          <p class="product-foot">${escapeHtml(c.foot)}</p>
        </div>
      </article>`;
      })
      .join("");
  });
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initQuizLink() {
  const a = document.getElementById("quiz-link");
  if (a && QUIZ_URL) {
    a.href = QUIZ_URL;
  }
}

function renderProductCounts() {
  document.querySelectorAll(".js-product-count").forEach((el) => {
    const key = el.getAttribute("data-category");
    if (!key) return;
    const n = (getCatalog()[key] || []).length;
    el.textContent = String(n);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderProductCounts();
  initNav();
  initQuizLink();
});

document.addEventListener("muyo-lang-change", () => {
  renderProducts();
});

window.muyoRerenderProducts = renderProducts;
