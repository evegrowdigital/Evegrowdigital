const $ = (s) => document.querySelector(s);
const panel = $("#panel");
let pw = sessionStorage.getItem("adm") || "";
let cfg = null;
let filter = "all";
const openIds = new Set();
const openSecs = new Set();
let newIds = []; // item baru yang belum disimpan: tampil paling atas
const PAGE_KEYS = ["home", "reseller", "bimbingan", "cerita", "belajar"];

async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { "x-admin-password": pw, "content-type": "application/json", ...(opts.headers || {}) } });
  let data = {};
  try { data = await r.json(); } catch {}
  if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
  return data;
}

async function login() {
  pw = $("#pw").value || pw;
  $("#login-msg").textContent = "";
  try {
    cfg = await api("/api/admin/config");
    sessionStorage.setItem("adm", pw);
    $("#login").style.display = "none";
    panel.style.display = "block";
    $("#save-bar").style.display = "block";
    renderAll();
  } catch (e) {
    $("#login-msg").textContent = e.message;
  }
}
$("#btn-login").onclick = login;
$("#pw").addEventListener("keydown", (e) => e.key === "Enter" && login());
$("#btn-logout").onclick = () => { sessionStorage.removeItem("adm"); location.reload(); };
if (pw) login();

function setPath(path, val) {
  const parts = path.split(".");
  let o = cfg;
  while (parts.length > 1) o = o[parts.shift()];
  o[parts[0]] = val;
}
function msg(text, kind) {
  const m = $("#msg");
  if (m) { m.textContent = text; m.className = kind || ""; }
}

// ===== Render =====
function renderAll() {
  const p = cfg.profile;
  panel.innerHTML = `
  <h1>Pengaturan</h1>
  <p class="hint">Ubah lalu tekan <b>Simpan perubahan</b> di bawah.</p>
  <div id="msg"></div>

  <section class="sec ${openSecs.has("profil") ? "open" : ""}" data-sec="profil">
    <h2 class="stog"><span class="st">👤 Profil</span><span class="chev">▾</span></h2>
    <div class="sbody">
    <div class="photo"><img id="pv" src="${esc(imgUrl(p.photo))}" alt=""><small class="hint">Foto profil bisa pakai link Google Drive (atur akses "Siapa saja yang memiliki link").</small></div>
    <label>Link foto profil</label>
    <input type="url" data-p="profile.photo" value="${esc(p.photo)}" placeholder="https://drive.google.com/file/d/.../view">
    <label>Nama</label><input type="text" data-p="profile.name" value="${esc(p.name)}">
    <label>Username</label><input type="text" data-p="profile.username" value="${esc(p.username)}" placeholder="@usernamekamu">
    <label>Tagline</label><input type="text" data-p="profile.tagline" value="${esc(p.tagline)}">
    <label>Teks kecil di bawah tagline (opsional)</label><input type="text" data-p="profile.subtitle" value="${esc(p.subtitle)}">
    <label>HTML Landing Page (tampil di Home, di bawah profil)</label>
    <textarea data-p="landingHtml" placeholder="<p>Halo! ...</p>">${esc(cfg.landingHtml)}</textarea>
  </div>
  </section>

  <section class="sec ${openSecs.has("halaman") ? "open" : ""}" data-sec="halaman">
    <h2 class="stog"><span class="st">📄 Halaman & tampilan produk</span><span class="chev">▾</span></h2>
    <div class="sbody">
    <p class="hint">Di sini hanya tampilan <b>bawaan</b> halaman. Tiap produk bisa diatur sendiri (List / Grid 2 kolom / Large) di bagian <b>Produk, tombol &amp; HTML</b>, jadi satu halaman bisa campuran.</p>
    ${PAGE_KEYS.map((k) => {
      const pg = cfg.pages[k];
      return `<div class="item">
        <div class="ihead"><span class="tag">${k === "home" ? "HOME" : "HALAMAN"}</span><b>${esc(pg.label)}</b></div>
        <div class="row2">
          <div><label>Nama halaman</label><input type="text" data-p="pages.${k}.label" value="${esc(pg.label)}"></div>
          <div><label>Tampilan bawaan produk</label>
            <select data-p="pages.${k}.view">
              ${["list", "grid", "large"].map((v) => `<option value="${v}" ${pg.view === v ? "selected" : ""}>${{ list: "List (1 kolom kecil)", grid: "Grid (2 kolom)", large: "Large (1 kolom besar)" }[v]}</option>`).join("")}
            </select></div>
        </div>
        ${k === "home" ? "" : `<div class="row2">
          <div><label>Emoji</label><input type="text" data-p="pages.${k}.emoji" value="${esc(pg.emoji)}"></div>
          <div><label>Deskripsi di tombol Home</label><input type="text" data-p="pages.${k}.desc" value="${esc(pg.desc)}"></div>
        </div>
        <label class="chk"><input type="checkbox" data-p="pages.${k}.visible" ${pg.visible !== false ? "checked" : ""}> Tampilkan halaman ini</label>`}
      </div>`;
    }).join("")}
  </div>
  </section>

  <section class="sec ${openSecs.has("lynk") ? "open" : ""}" data-sec="lynk">
    <h2 class="stog"><span class="st">🔄 Produk dari lynk.id</span><span class="chev">▾</span></h2>
    <div class="sbody">
    <label>Username atau link lynk.id</label>
    <input type="text" data-p="lynk.username" value="${esc(cfg.lynk.username)}" placeholder="mialynna atau https://lynk.id/mialynna">
    <label>Sinkron otomatis tiap (menit, 0 = mati)</label>
    <input type="number" min="0" max="1440" data-p="lynk.autoSyncMinutes" value="${esc(cfg.lynk.autoSyncMinutes)}">
    <p class="hint">Terakhir sinkron: ${cfg.lastSync ? new Date(cfg.lastSync).toLocaleString("id-ID") : "belum pernah"}. Produk baru masuk ke Home di baris paling bawah; pindahkan lewat daftar item di bawah.</p>
    <div class="btns"><button id="btn-sync">Sinkron sekarang</button></div>
    <label style="margin-top:16px">Kalau gagal / diblokir: tempel source HTML halaman lynk.id</label>
    <textarea id="paste" placeholder="Buka lynk.id/usernamekamu di browser → Lihat sumber halaman (view-source) → salin semua → tempel di sini"></textarea>
    <div class="btns"><button class="ghost" id="btn-paste">Impor dari tempelan</button></div>
  </div>
  </section>

  <section class="sec ${openSecs.has("produk") ? "open" : ""}" data-sec="produk">
    <h2 class="stog"><span class="st">🧩 Produk, tombol & HTML</span><span class="chev">▾</span></h2>
    <div class="sbody">
    <p class="hint">Atur <b>Halaman</b> dan <b>Baris</b> tiap item. Baris 1 = paling atas. Angka sama diurutkan sesuai daftar.</p>
    <label>Filter halaman</label>
    <select id="filter">
      <option value="all">Semua halaman</option>
      ${PAGE_KEYS.map((k) => `<option value="${k}" ${filter === k ? "selected" : ""}>${esc(cfg.pages[k].label)}</option>`).join("")}
    </select>
    <div class="btns">
      <button class="ghost" data-add="button">+ Tombol</button>
      <button class="ghost" data-add="html">+ Blok HTML</button>
      <button class="ghost" data-add="product">+ Produk manual</button>
    </div>
    <div id="items"></div>
  </div>
  </section>`;
  $("#filter").value = filter;
  renderItems();
}

function itemCard(i) {
  const pageOpts = PAGE_KEYS.map((k) => `<option value="${k}" ${i.page === k ? "selected" : ""}>${esc(cfg.pages[k].label)}</option>`).join("");
  const name = i.type === "product" ? (i.ovTitle || i.title || "(tanpa judul)") : i.type === "button" ? (i.label || "(tombol)") : "Blok HTML";
  let body = "";
  if (i.type === "product") {
    body = `<div class="thumb">${imgTag(i.ovCover || i.cover, "") || ""}<div>${esc(i.title || "")}<br><b>${esc(i.ovPrice || i.price || "")}</b></div></div>
      <label>Link produk (lynk.id) — judul, cover & harga terbaca otomatis</label><input type="url" data-f="url" data-autofetch="1" value="${esc(i.url)}" placeholder="https://lynk.id/username/nama-produk">
      <div class="btns" style="margin-top:8px"><button class="ghost" data-fetch="${esc(i.id)}">Ambil data otomatis</button></div>
      <small class="hint pstat"></small>
      <label>Judul (kosongkan = otomatis dari lynk.id)</label><input type="text" data-f="ovTitle" value="${esc(i.ovTitle)}">
      <label>Cover (link gambar / Google Drive, kosongkan = otomatis)</label><input type="text" data-f="ovCover" value="${esc(i.ovCover)}">
      <label>Harga (kosongkan = otomatis)</label><input type="text" data-f="ovPrice" value="${esc(i.ovPrice)}">`;
  } else if (i.type === "button") {
    body = `<div class="row2"><div><label>Emoji</label><input type="text" data-f="emoji" value="${esc(i.emoji)}"></div>
      <div><label>Gaya</label><select data-f="style">${[["pink", "Pink"], ["dark", "Hijau gelap + emas"], ["white", "Putih"]].map(([v, t]) => `<option value="${v}" ${i.style === v ? "selected" : ""}>${t}</option>`).join("")}</select></div></div>
      <label>Teks tombol</label><input type="text" data-f="label" value="${esc(i.label)}">
      <label>Teks kecil (opsional)</label><input type="text" data-f="sub" value="${esc(i.sub)}">
      <label>Link</label><input type="text" data-f="url" value="${esc(i.url)}">`;
  } else {
    body = `<label>Kode HTML</label><textarea data-f="html">${esc(i.html)}</textarea>`;
  }
  return `<div class="item ${openIds.has(i.id) ? "open" : ""}" data-id="${esc(i.id)}">
    <div class="ihead tog"><span class="tag t-${i.type}">${{ product: "PRODUK", button: "TOMBOL", html: "HTML" }[i.type]}</span><b>${esc(name)}</b><span class="chev">▾</span></div>
    <div class="ibody">
    <div class="row2">
      <div><label>Halaman</label><select data-f="page" data-reorder="1">${pageOpts}</select></div>
      <div><label>Baris</label><input type="number" data-f="row" data-reorder="1" value="${esc(i.row)}"></div>
    </div>
    ${i.type === "product" ? `<label>Tampilan produk ini</label>
    <select data-f="view">${[["", `Ikuti halaman (${{ list: "List", grid: "Grid", large: "Large" }[cfg.pages[i.page]?.view] || "List"})`], ["list", "List (1 kolom kecil)"], ["grid", "Grid (2 kolom)"], ["large", "Large (1 kolom besar)"]].map(([v, t]) => `<option value="${v}" ${(i.view || "") === v ? "selected" : ""}>${t}</option>`).join("")}</select>` : ""}
    ${body}
    <label class="chk"><input type="checkbox" data-f="hidden" ${i.hidden ? "checked" : ""}> Sembunyikan</label>
    <div class="btns"><button class="danger" data-del="${esc(i.id)}">Hapus</button></div>
    </div>
  </div>`;
}

function renderItems() {
  const order = Object.fromEntries(PAGE_KEYS.map((k, n) => [k, n]));
  const list = cfg.items
    .map((x, idx) => ({ x, idx }))
    .filter((o) => filter === "all" || o.x.page === filter)
    .sort((a, b) => order[a.x.page] - order[b.x.page] || (Number(a.x.row) || 0) - (Number(b.x.row) || 0) || a.idx - b.idx)
    .map((o) => o.x);
  const fresh = newIds.map((id) => list.find((x) => x.id === id)).filter(Boolean).reverse();
  list.splice(0, list.length, ...fresh, ...list.filter((x) => !newIds.includes(x.id)));
  $("#items").innerHTML = list.length ? list.map(itemCard).join("") : `<p class="hint">Belum ada item. Sinkron dari lynk.id atau tambah manual.</p>`;
}

// ===== Event =====
panel.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.p) {
    let v = t.type === "checkbox" ? t.checked : t.type === "number" ? Number(t.value) : t.value;
    setPath(t.dataset.p, v);
    if (t.dataset.p === "profile.photo") $("#pv").src = imgUrl(v);
  } else if (t.dataset.f) {
    const it = cfg.items.find((x) => x.id === t.closest(".item").dataset.id);
    if (!it) return;
    it[t.dataset.f] = t.type === "checkbox" ? t.checked : t.type === "number" ? Number(t.value) : t.value;
  }
});
panel.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "filter") { filter = t.value; renderItems(); }
  else if (t.dataset.reorder) renderItems();
  else if (t.dataset.autofetch && /^https?:\/\/([\w-]+\.)*lynk\.id\//i.test(t.value.trim())) fetchProductInfo(t.closest(".item").dataset.id, true);
  else if (t.dataset.p && t.dataset.p.startsWith("pages.") && t.dataset.p.endsWith(".label")) { /* label baru tampil setelah simpan */ }
});
panel.addEventListener("click", async (e) => {
  const st = e.target.closest("h2.stog");
  if (st) {
    const sec = st.closest("section.sec");
    const k = sec.dataset.sec;
    if (openSecs.has(k)) openSecs.delete(k); else openSecs.add(k);
    sec.classList.toggle("open");
    return;
  }
  const tog = e.target.closest("#items .ihead.tog");
  if (tog) {
    const card = tog.closest(".item");
    const id = card.dataset.id;
    if (openIds.has(id)) openIds.delete(id); else openIds.add(id);
    card.classList.toggle("open");
    return;
  }
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.fetch) {
    fetchProductInfo(t.dataset.fetch, false);
  } else if (t.dataset.del) {
    if (!confirm("Hapus item ini?")) return;
    cfg.items = cfg.items.filter((x) => x.id !== t.dataset.del);
    renderItems();
  } else if (t.dataset.add) {
    const page = filter === "all" ? "home" : filter;
    const row = Math.max(0, ...cfg.items.filter((x) => x.page === page).map((x) => Number(x.row) || 0)) + 1;
    const nid = Math.random().toString(36).slice(2, 10);
    openIds.add(nid);
    newIds.push(nid);
    cfg.items.push({ id: nid, type: t.dataset.add, page, row, hidden: false, url: "", title: "", price: "", oldPrice: "", cover: "", ovTitle: "", ovCover: "", ovPrice: "", label: "", sub: "", emoji: "", style: "pink", html: "" });
    renderItems();
    const nc = document.querySelector(`#items .item[data-id="${nid}"]`);
    if (nc) nc.scrollIntoView({ block: "nearest", behavior: "smooth" });
    msg("Item ditambahkan di baris " + row + ". Isi datanya lalu simpan.", "ok");
  } else if (t.id === "btn-sync") {
    sync("");
  } else if (t.id === "btn-paste") {
    const v = $("#paste").value.trim();
    if (!v) return msg("Tempel dulu source HTML-nya.", "err");
    sync(v);
  }
});

async function save(silent) {
  try {
    const d = await api("/api/admin/save", { method: "POST", body: JSON.stringify(cfg) });
    cfg = d.config;
    if (!silent) msg("Tersimpan ✔ Halaman publik sudah diperbarui.", "ok");
    return true;
  } catch (e) { msg(e.message, "err"); return false; }
}
$("#btn-save").onclick = async () => {
  const b = $("#btn-save");
  b.disabled = true; b.textContent = "Menyimpan…";
  if (await save(false)) newIds = [];
  b.disabled = false; b.textContent = "Simpan perubahan";
  renderAll();
  window.scrollTo(0, 0);
};

async function sync(pasted) {
  msg("Menyimpan perubahan lalu sinkron…");
  if (!(await save(true))) return;
  newIds = [];
  try {
    const d = await api("/api/admin/sync", { method: "POST", body: JSON.stringify({ html: pasted }) });
    cfg = d.config;
    renderAll();
    msg(`Sinkron selesai: ${d.added} produk baru, ${d.updated} diperbarui (terbaca ${d.total}).`, "ok");
    window.scrollTo(0, 0);
  } catch (e) { msg(e.message, "err"); }
}

// Baca judul, cover & harga dari link produk lynk.id
async function fetchProductInfo(id, quiet) {
  const it = cfg.items.find((x) => x.id === id);
  if (!it) return;
  const card = document.querySelector(`#items .item[data-id="${id}"]`);
  const stat = card && card.querySelector(".pstat");
  if (!it.url || !it.url.trim()) { if (stat) stat.textContent = "Isi link produk dulu."; return; }
  if (stat) { stat.style.color = ""; stat.textContent = "Membaca data produk…"; }
  try {
    const d = await api("/api/admin/product-info", { method: "POST", body: JSON.stringify({ url: it.url }) });
    it.url = d.url || it.url;
    if (d.title) it.title = d.title;
    if (d.price) it.price = d.price;
    it.oldPrice = d.oldPrice || "";
    if (d.cover) it.cover = d.cover;
    openIds.add(id);
    renderItems();
    const c2 = document.querySelector(`#items .item[data-id="${id}"] .pstat`);
    if (c2) { c2.style.color = "#1b7f3b"; c2.textContent = "Terbaca ✔ " + [d.title ? "judul" : "", d.cover ? "cover" : "", d.price ? "harga" : ""].filter(Boolean).join(", ") + ". Tekan Simpan perubahan."; }
  } catch (e) {
    if (stat) { stat.style.color = "#c0392b"; stat.textContent = e.message; }
  }
  }
