const app = document.getElementById("app");
const state = { cfg: null, lastPage: null };
const NAV = ["reseller", "bimbingan", "cerita", "belajar"];

async function load() {
  try {
    const r = await fetch("/api/config");
    state.cfg = await r.json();
  } catch (e) {
    app.innerHTML = `<p class="empty">Gagal memuat data. Coba muat ulang.</p>`;
    return;
  }
  render();
}

function route() {
  const h = (location.hash || "#/").replace(/^#\/?/, "");
  return NAV.includes(h) && state.cfg.pages[h].visible !== false ? h : "home";
}

function avatar(c, small) {
  const src = imgTag(c.profile.photo, c.profile.name, "");
  return `<div class="avatar ${small ? "sm" : ""}"><div class="ring">${src || `<span class="ph">${esc((c.profile.name || "?")[0])}</span>`}</div></div>`;
}

function profileBlock(c) {
  const p = c.profile;
  return `<header class="profile">
    ${avatar(c)}
    <h1 class="name">${esc(p.name)}</h1>
    <p class="user">${esc(p.username)}</p>
    <p class="tag">${esc(p.tagline)}</p>
    ${p.subtitle ? `<p class="sub">${esc(p.subtitle)}</p>` : ""}
  </header>`;
}

const SH = '<ellipse cx="24" cy="43.5" rx="13" ry="2.6" fill="#7a1230" opacity=".2"/>';
const ICON3D = {
  star: `<defs><linearGradient id="gs1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#f0a81c"/></linearGradient></defs>${SH}
    <path d="M24 5l5.6 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 33.6l-11.3 6.1 2.3-12.6-9.3-8.8 12.7-1.7L24 5z" fill="#c98310" transform="translate(0 2)"/>
    <path d="M24 5l5.6 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 33.6l-11.3 6.1 2.3-12.6-9.3-8.8 12.7-1.7L24 5z" fill="url(#gs1)"/>
    <path d="M24 9l3.6 7.6" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  reseller: `<defs>
    <linearGradient id="gr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9cc8"/><stop offset="1" stop-color="#d11a7c"/></linearGradient>
    <linearGradient id="gr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#e59a12"/></linearGradient></defs>${SH}
    <path d="M17 19v-4a7 7 0 0 1 14 0v4" fill="none" stroke="url(#gr2)" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="9" y="17" width="30" height="25" rx="6.5" fill="#a5135f"/>
    <rect x="9" y="16" width="30" height="24" rx="6.5" fill="url(#gr1)"/>
    <path d="M13 21c0-2 1.5-3 3.5-3H27" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M24 24.2l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5 1.6-3.3z" fill="#fff"/>`,
  bimbingan: `<defs>
    <linearGradient id="gb1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9cc8"/><stop offset="1" stop-color="#d11a7c"/></linearGradient>
    <linearGradient id="gb2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#ec9f14"/></linearGradient></defs>${SH}
    <path d="M20 21h16a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-1.5l-.5 4.5-5-4.5H26a6 6 0 0 1-6-6v-6a6 6 0 0 1 0-6z" fill="url(#gb2)" opacity=".98"/>
    <path d="M14 6h16a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7H21l-7 6v-6a7 7 0 0 1-7-7v-7a7 7 0 0 1 7-7z" fill="#a5135f" transform="translate(0 1.6)"/>
    <path d="M14 6h16a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7H21l-7 6v-6a7 7 0 0 1-7-7v-7a7 7 0 0 1 7-7z" fill="url(#gb1)"/>
    <path d="M10 11c.6-2 2.2-3 4.2-3H22" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <circle cx="15" cy="16.5" r="2.1" fill="#fff"/><circle cx="22" cy="16.5" r="2.1" fill="#fff"/><circle cx="29" cy="16.5" r="2.1" fill="#fff"/>`,
  cerita: `<defs>
    <linearGradient id="gc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#f2a914"/></linearGradient></defs>${SH}
    <path d="M9 31v5c0 3 6.7 5.2 15 5.2s15-2.2 15-5.2v-5z" fill="#c07a0a"/>
    <ellipse cx="24" cy="31" rx="15" ry="5.2" fill="url(#gc1)"/>
    <path d="M9 24v5c0 3 6.7 5.2 15 5.2s15-2.2 15-5.2v-5z" fill="#c07a0a"/>
    <ellipse cx="24" cy="24" rx="15" ry="5.2" fill="url(#gc1)"/>
    <path d="M9 17v5c0 3 6.7 5.2 15 5.2s15-2.2 15-5.2v-5z" fill="#c07a0a"/>
    <ellipse cx="24" cy="17" rx="15" ry="5.2" fill="url(#gc1)"/>
    <ellipse cx="24" cy="17" rx="10.5" ry="3.3" fill="none" stroke="#d9910f" stroke-width="1.4"/>
    <text x="24" y="19.6" text-anchor="middle" font-size="7.5" font-weight="800" fill="#b7710a" font-family="Plus Jakarta Sans, Arial, sans-serif">$</text>
    <path d="M38 6l1.2 2.8 2.8 1.2-2.8 1.2L38 14l-1.2-2.8L34 10l2.8-1.2L38 6z" fill="#fff"/>`,
  belajar: `<defs>
    <linearGradient id="gl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9cc8"/><stop offset="1" stop-color="#e0297f"/></linearGradient>
    <linearGradient id="gl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8186f"/><stop offset="1" stop-color="#7a1230"/></linearGradient>
    <linearGradient id="gl3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#ec9f14"/></linearGradient></defs>${SH}
    <path d="M13 24v8c0 3.6 5 6.2 11 6.2s11-2.6 11-6.2v-8l-11 5.4z" fill="url(#gl2)"/>
    <path d="M4 20l20-9.6L44 20l-20 9.6z" fill="#a5135f" transform="translate(0 2.6)"/>
    <path d="M4 20l20-9.6L44 20l-20 9.6z" fill="url(#gl1)"/>
    <path d="M10 19.4L24 12.7" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
    <path d="M40 21.5v10" stroke="url(#gl3)" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="40" cy="34" r="3" fill="url(#gl3)"/>`,
};
const svg = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ICON3D[k] || ICON3D.star}</svg>`;
const CHEV = `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;

function navCard({ href, icon, title, desc, badge, top, ext }) {
  return `<a class="navcard ${top ? "top" : ""} ${badge ? "hasb" : ""}" href="${esc(href)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ""}>
    <span class="ico">${icon}</span>
    <span class="tx"><b>${esc(title)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</span>
    ${badge ? `<span class="badge">${esc(badge)}</span>` : ""}
    ${CHEV}</a>`;
}

function navBlock(c) {
  const t = c.topButton || {};
  const top = t.visible && t.label && t.url
    ? navCard({ href: safeUrl(t.url), icon: t.emoji ? `<span class="emo">${esc(t.emoji)}</span>` : svg("star"), title: t.label, desc: t.sub, badge: t.badge, top: true, ext: true })
    : "";
  const cards = NAV.filter((k) => c.pages[k].visible !== false)
    .map((k) => {
      const pg = c.pages[k];
      return navCard({ href: `#/${k}`, icon: svg(k), title: pg.label, desc: pg.desc, badge: pg.badge });
    })
    .join("");
  return top || cards ? `<nav class="items navlist">${top}${cards}</nav>` : "";
}

function pageHeader(c, page) {
  const chips = ["home", ...NAV]
    .filter((k) => c.pages[k].visible !== false)
    .map((k) => `<a class="chip ${k === page ? "on" : ""}" href="#/${k === "home" ? "" : k}">${esc(c.pages[k].label)}</a>`)
    .join("");
  return `<header class="mini">
    <a class="back" href="#/" aria-label="Kembali ke Home">←</a>
    ${avatar(c, true)}
    <div><b>${esc(c.profile.name)}</b><small>${esc(c.profile.username)}</small></div>
  </header>
  <div class="chips">${chips}</div>`;
}

function renderItem(i, pageView) {
  if (i.type === "html") return `<div class="htmlblock">${i.html || ""}</div>`;
  if (i.type === "button") {
    return `<a class="btn st-${esc(i.style || "pink")}" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">
      ${i.emoji ? `<span class="em">${esc(i.emoji)}</span>` : ""}
      <span class="tx"><b>${esc(i.label)}</b>${i.sub ? `<small>${esc(i.sub)}</small>` : ""}</span><i>↗</i></a>`;
  }
  const title = i.ovTitle || i.title;
  const cover = i.ovCover || i.cover;
  const price = i.ovPrice || i.price;
  const old = i.ovPrice ? "" : i.oldPrice;
  const view = ["list", "grid", "large"].includes(i.view) ? i.view : pageView;
  return `<a class="card v-${view}" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">
    <div class="cover">${imgTag(cover, title) || `<span class="ph">🛍️</span>`}</div>
    <div class="meta"><h3>${esc(title)}</h3>
      ${price || old ? `<div class="price">${price ? `<b>${esc(price)}</b>` : ""}${old ? `<s>${esc(old)}</s>` : ""}</div>` : ""}
    </div><span class="arrow">↗</span></a>`;
}

function itemsBlock(c, page) {
  const view = c.pages[page].view || "list";
  const items = c.items
    .map((x, idx) => ({ x, idx }))
    .filter((o) => o.x.page === page && !o.x.hidden)
    .sort((a, b) => (Number(a.x.row) || 0) - (Number(b.x.row) || 0) || a.idx - b.idx)
    .map((o) => o.x);
  if (!items.length) return page === "home" ? "" : `<p class="empty">Belum ada item di halaman ini.</p>`;
  return `<section class="items mix">${items.map((x) => renderItem(x, view)).join("")}</section>`;
}

function render() {
  const c = state.cfg;
  const page = route();
  document.title = page === "home" ? c.profile.name : `${c.pages[page].label} · ${c.profile.name}`;
  let h = "";
  if (c._warn) h += `<p class="warn">${esc(c._warn)}</p>`;
  if (page === "home") {
    h += profileBlock(c);
    if (c.landingHtml) h += `<section class="landing">${c.landingHtml}</section>`;
    h += navBlock(c);
  } else {
    h += pageHeader(c, page);
  }
  h += itemsBlock(c, page);
  h += `<footer class="foot">♡ ${esc(c.profile.name)}</footer>`;
  app.innerHTML = h;
  if (state.lastPage !== page) window.scrollTo(0, 0);
  state.lastPage = page;
}

window.addEventListener("hashchange", () => state.cfg && render());
load();
