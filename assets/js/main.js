/**
 * MUYO static boutique — product data & UI
 * 先择 / 香氛测评（Cloudflare Pages）
 */
const QUIZ_URL = "https://secai-dru.pages.dev/";

function getCatalog() {
  return window.PRODUCTS || {};
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

/** 编码路径中的中文、空格与 &，便于本地与静态服务器正确加载 */
function encodePath(relPath) {
  return relPath
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

/**
 * 本地商品图路径：纯前端、无后端。
 * - 首页（index.html）：用 product/...（相对当前目录）。
 * - 栏目页（categories/*.html）：用 ../product/... 回到站点根下的 product。
 * 这样在 file:// 双击打开，或丢到任意静态空间（OSS / GitHub Pages / CDN）均可，不依赖 Node、不强制本地起 serve。
 */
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
  let notice = "能量饰品，纯手工定制，请联系客服";
  if (typeof window.muyoT === "function") {
    notice = window.muyoT("energy_notice");
  } else {
    const L = muyoActiveLang();
    if (L === "en") notice = "Energy pieces · handmade to order · contact us";
    else if (L === "de") notice = "Energiestücke · handgefertigt auf Anfrage · bitte kontaktieren";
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
