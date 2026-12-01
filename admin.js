// =============================================================
//  ADMIN PANELİNİN İŞ MƏNTİQİ
//  Parol Google tərəfində yoxlanılır, burada saxlanılmır.
// =============================================================

const $ = id => document.getElementById(id);
const MEYARLAR = [
  { acar: "istirak",  ad: "Gündəlik iştirak" },
  { acar: "birinci",  ad: "Gündəlik 1-ci yer" },
  { acar: "paylasim", ad: "Gündəlik paylaşım" },
  { acar: "canli",    ad: "Canlı layihə" }
];
const AVTO_SECIMLER = [
  ["uzv", "Avtomatik: üzv sayı"], ["layihe", "Avtomatik: bütün layihələr"],
  ["canli", "Avtomatik: canlı layihələr"], ["onlayn", "Avtomatik: onlayn layihələr"], ["", "Əl ilə"]
];

let PAROL = "";
let DEMO = false;   // nümunə rejimi (Google qoşulmadan baxmaq üçün)
let D = { sagirdler: [], qeydler: [], layiheler: [], albomlar: [], gundelik: [], statistika: null };
let ACIQ_ID = null;
let MESGUL = false;

function parolSaxla(p) { try { sessionStorage.setItem("klubParol", p); } catch (e) {} }
function parolOxu() { try { return sessionStorage.getItem("klubParol") || ""; } catch (e) { return ""; } }
function parolSil() { try { sessionStorage.removeItem("klubParol"); } catch (e) {} }

// ---------- GOOGLE-A SORĞU ----------
async function gonder(emeliyyat, elave = {}) {
  MESGUL = true;
  document.querySelectorAll("#panel button").forEach(b => b.disabled = true);
  try {
    const cavab = await apiyeGonder({ parol: PAROL, emeliyyat, ...elave });
    if (!cavab.ok) throw new Error(cavab.xeta || "Xəta baş verdi");
    if (cavab.sagirdler) { D = cavab; hamisiniGoster(); }
    return cavab;
  } catch (e) {
    throw new Error(e.message === "Failed to fetch" ? "İnternet bağlantısını yoxla" : e.message);
  } finally {
    MESGUL = false;
    document.querySelectorAll("#panel button").forEach(b => b.disabled = false);
  }
}

function mesaj(id, metn, nov = "") { const el = $(id); el.className = "msg " + nov; el.textContent = metn; }

let toastTaymer;
function toast(metn, geriAl = false) {
  $("toast-text").textContent = metn;
  $("toast-geri").style.display = geriAl ? "" : "none";
  $("toast").classList.add("show");
  clearTimeout(toastTaymer);
  toastTaymer = setTimeout(() => $("toast").classList.remove("show"), 5000);
}

// ---------- GİRİŞ ----------
async function girisEt(p) {
  PAROL = p;
  mesaj("giris-msg", "Yoxlanılır...");
  try {
    const c = await apiyeGonder({ parol: p, emeliyyat: "yoxla" });
    if (!c.ok) throw new Error(c.xeta || "Parol səhvdir");
    parolSaxla(p);
    D = c;
    $("giris").hidden = true;
    $("panel").hidden = false;
    hamisiniGoster();
  } catch (e) {
    parolSil();
    $("giris").hidden = false;
    mesaj("giris-msg", "❌ " + (e.message === "Failed to fetch" ? "İnternet və ya link problemi" : e.message), "err");
  }
}

function hamisiniGoster() {
  sagirdleriGoster();
  layiheleriGoster();
  albomlariGoster();
  gundeliyiGoster();
  qeydleriGoster();
  qonaqlariGoster();
  if (!STAT_DEYISIR) statistikaniGoster();
}

// ---------- TABLAR ----------
$("tabbar").addEventListener("click", e => {
  const b = e.target.closest("button[data-tab]");
  if (!b) return;
  document.querySelectorAll("#tabbar button").forEach(x => x.classList.toggle("active", x === b));
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab);
});

// =============================================================
//  XALLAR
// =============================================================
function qruplariDoldur() {
  const sec = $("qrup-filter"), cari = sec.value;
  const qruplar = [...new Set(D.sagirdler.map(s => String(s.qrup)))].sort((a, b) => a.localeCompare(b, "az", { numeric: true }));
  sec.innerHTML = `<option value="">Bütün qruplar</option>` + qruplar.map(q => `<option value="${tehlukesiz(q)}">${tehlukesiz(q)}</option>`).join("");
  sec.value = qruplar.includes(cari) ? cari : "";
}

function sagirdleriGoster() {
  qruplariDoldur();
  const soz = $("admin-axtar").value.trim().toLocaleLowerCase("az");
  const qrup = $("qrup-filter").value;
  const list = D.sagirdler
    .filter(s => (!soz || String(s.ad).toLocaleLowerCase("az").includes(soz)) && (!qrup || String(s.qrup) === qrup))
    .sort((a, b) => String(a.ad).localeCompare(String(b.ad), "az"));
  if (!D.sagirdler.length) { $("siyahi").innerHTML = `<p class="note">Hələ tələbə yoxdur. Yuxarıdan əlavə et.</p>`; return; }
  if (!list.length) { $("siyahi").innerHTML = `<p class="note">Heç kim tapılmadı.</p>`; return; }
  $("siyahi").innerHTML = list.map(s => `
    <div class="student ${s.id === ACIQ_ID ? "open" : ""}" data-id="${s.id}">
      <div class="student-head">
        <span class="s-name">${tehlukesiz(s.ad)} ${s.aktiv === false ? '<small class="off-tag">🚫 kod bağlı</small>' : ""}</span>
        <span class="s-group">${tehlukesiz(s.qrup)}</span>
        <span class="s-xal">${xalHesabla(s)} xal</span>
      </div>
      <div class="student-actions">
        <div class="act-grid">
          ${MEYARLAR.map(m => `
            <button class="act" data-meyar="${m.acar}" ${MESGUL ? "disabled" : ""}>
              <b>+${XAL[m.acar]}</b>${m.ad}<br><small>İndiyə qədər: ${s[m.acar] || 0}</small>
            </button>`).join("")}
        </div>
        <div class="code-row">
          <span>🔑 Giriş kodu:</span> <span class="code-pill ${s.aktiv === false ? "off" : ""}">${tehlukesiz(s.kod || "—")}</span>
          <button class="btn btn-ghost btn-sm" data-kopyala="${tehlukesiz(s.kod || "")}" title="Kopyala">📋</button>
          <button class="btn btn-ghost btn-sm" data-yeni-kod>🔄 Yeni kod</button>
          <button class="btn btn-ghost btn-sm" data-kod-aktiv>${s.aktiv === false ? "✅ Kodu aç" : "🚫 Kodu bağla"}</button>
        </div>
        <div class="delete-row"><button class="btn btn-danger btn-sm" data-sil>🗑 Tələbəni sil</button></div>
      </div>
    </div>`).join("");
}

async function geriAl() {
  if (MESGUL) return;
  try { const c = await gonder("geri"); toast("↩ " + c.mesaj); }
  catch (e) { toast("❌ " + e.message); }
}

$("elave-form").addEventListener("submit", async e => {
  e.preventDefault();
  const ad = $("yeni-ad").value.trim(), qrup = $("yeni-qrup").value.trim();
  if (!ad || !qrup || MESGUL) return;
  mesaj("elave-msg", "Əlavə edilir...");
  try {
    const c = await gonder("elave", { ad, qrup });
    mesaj("elave-msg", `✓ ${ad} əlavə edildi. Giriş kodu: ${c.yeniKod || "—"} (siyahıda adına toxunub kopyalaya bilərsən)`, "ok");
    $("yeni-ad").value = ""; $("yeni-ad").focus();
  } catch (err) { mesaj("elave-msg", "❌ " + err.message, "err"); }
});
$("admin-axtar").addEventListener("input", sagirdleriGoster);
$("qrup-filter").addEventListener("change", sagirdleriGoster);
$("geri-al").addEventListener("click", geriAl);
$("toast-geri").addEventListener("click", geriAl);

$("siyahi").addEventListener("click", async e => {
  const kart = e.target.closest(".student");
  if (!kart) return;
  const id = Number(kart.dataset.id);
  const s = D.sagirdler.find(x => x.id === id);
  if (e.target.closest(".student-head")) { ACIQ_ID = ACIQ_ID === id ? null : id; sagirdleriGoster(); return; }
  const kb = e.target.closest("[data-kopyala]");
  if (kb) { if (kb.dataset.kopyala) kopyala(kb.dataset.kopyala); return; }
  if (e.target.closest("[data-yeni-kod]") && !MESGUL) {
    if (!(await tesdiq(`${s.ad} üçün yeni kod yaradılsın? Köhnə kod daha işləməyəcək.`))) return;
    try { await gonder("kod_yenile", { id, ad: s.ad }); toast("🔄 Yeni kod yaradıldı"); } catch (err) { toast("❌ " + err.message); }
    return;
  }
  if (e.target.closest("[data-kod-aktiv]") && !MESGUL) {
    const ac = s.aktiv === false;
    try { await gonder("kod_aktiv", { id, ad: s.ad, aktiv: ac }); toast(ac ? "✅ Kod açıldı" : "🚫 Kod bağlandı — artıq sayta girə bilməz"); } catch (err) { toast("❌ " + err.message); }
    return;
  }
  const act = e.target.closest(".act");
  if (act && !MESGUL) {
    const m = MEYARLAR.find(x => x.acar === act.dataset.meyar);
    act.innerHTML = "<b>⏳</b>Qeyd edilir...";
    try { await gonder("xal", { id, ad: s.ad, meyar: m.acar }); toast(`✓ ${s.ad}: +${XAL[m.acar]} (${m.ad})`, true); }
    catch (err) { toast("❌ " + err.message); sagirdleriGoster(); }
    return;
  }
  if (e.target.closest("[data-sil]") && !MESGUL) {
    if (!await tesdiq(`${s.ad} siyahıdan silinsin? Bütün xalları da silinəcək və bunu geri qaytarmaq olmur.`)) return;
    try { await gonder("sil", { id, ad: s.ad }); ACIQ_ID = null; toast(`🗑 ${s.ad} silindi`); }
    catch (err) { toast("❌ " + err.message); }
  }
});

// =============================================================
//  LAYİHƏLƏR
// =============================================================
function layiheleriGoster() {
  const list = layiheleriSirala(D.layiheler);
  $("l-siyahi").innerHTML = list.length ? list.map(l => {
    const st = layiheStatusu(l);
    return `<div class="item" data-id="${tehlukesiz(l.id)}">
      <div class="item-main">
        <b>${l.nov === "canli" ? "🎤" : "💻"} ${tehlukesiz(l.ad)}</b>
        <small>${tarixFormat(l.tarix)} · ${tehlukesiz(l.bas)}–${tehlukesiz(l.son)} · ${STATUS[st].ikon} ${STATUS[st].ad}</small>
      </div>
      <div class="item-btns">
        <button class="btn btn-ghost btn-sm" data-duzelt>✏️</button>
        <button class="btn btn-danger btn-sm" data-sil>🗑</button>
      </div>
    </div>`;
  }).join("") : `<p class="note">Hələ layihə yoxdur.</p>`;
}

function layiheFormuTemizle() {
  $("layihe-form").reset();
  $("l-id").value = "";
  $("l-tarix").value = bugunStr();
  $("layihe-form-basliq").textContent = "➕ Yeni layihə";
  $("l-legv").hidden = true;
}

$("layihe-form").addEventListener("submit", async e => {
  e.preventDefault();
  const layihe = {
    id: $("l-id").value, nov: $("l-nov").value, ad: $("l-ad").value.trim(), tarix: $("l-tarix").value,
    bas: $("l-bas").value, son: $("l-son").value, qisa: $("l-qisa").value.trim(), etrafli: $("l-etrafli").value
  };
  mesaj("l-msg", "Yadda saxlanılır...");
  try { await gonder("layihe_saxla", { layihe }); mesaj("l-msg", `✓ "${layihe.ad}" yadda saxlandı.`, "ok"); layiheFormuTemizle(); }
  catch (err) { mesaj("l-msg", "❌ " + err.message, "err"); }
});
$("l-legv").addEventListener("click", layiheFormuTemizle);

$("l-siyahi").addEventListener("click", async e => {
  const item = e.target.closest(".item");
  if (!item) return;
  const l = D.layiheler.find(x => x.id === item.dataset.id);
  if (e.target.closest("[data-duzelt]")) {
    $("l-id").value = l.id; $("l-nov").value = l.nov; $("l-ad").value = l.ad; $("l-tarix").value = l.tarix;
    $("l-bas").value = l.bas; $("l-son").value = l.son; $("l-qisa").value = l.qisa; $("l-etrafli").value = l.etrafli;
    $("layihe-form-basliq").textContent = "✏️ Layihəni düzəlt";
    $("l-legv").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (e.target.closest("[data-sil]") && await tesdiq(`"${l.ad}" layihəsi silinsin?`)) {
    try { await gonder("layihe_sil", { id: l.id }); toast("🗑 Layihə silindi"); } catch (err) { toast("❌ " + err.message); }
  }
});

// =============================================================
//  QALEREYA
// =============================================================
function albomlariGoster() {
  $("a-siyahi").innerHTML = D.albomlar.length ? D.albomlar.map(a => `
    <div class="panel" data-albom="${tehlukesiz(a.id)}">
      <div class="admin-top" style="margin-bottom:4px">
        <h2 style="margin:0">📁 ${tehlukesiz(a.ad)} <small class="note">(${a.sekiller.length} şəkil)</small></h2>
        <button class="btn btn-danger btn-sm" data-albom-sil>🗑 Bölməni sil</button>
      </div>
      ${a.tesvir ? `<p class="note">${tehlukesiz(a.tesvir)}</p>` : ""}
      <div class="form-grid" style="margin-top:12px">
        <label>Şəkillər seç <input type="file" accept="image/*" multiple class="input" data-fayllar></label>
        <label>Başlıq (istəyə görə) <input class="input" maxlength="150" data-basliq placeholder="məs. Hakaton günü"></label>
        <div class="full"><button class="btn btn-sm" data-yukle>⬆️ Yüklə</button> <span class="msg" data-yukle-msg></span></div>
      </div>
      <div class="thumbs">
        ${a.sekiller.map(s => `
          <div class="thumb">📷
            <img src="${tehlukesiz(sekilUrl(s.fayl, 300))}" alt="" loading="lazy" onerror="sekilEhtiyat(this,'${tehlukesiz(s.fayl)}')">
            <button data-sekil-sil="${tehlukesiz(s.id)}" title="Sil">×</button>
          </div>`).join("")}
      </div>
    </div>`).join("") : `<div class="panel"><p class="note">Hələ bölmə yoxdur. Yuxarıdan birini yarat.</p></div>`;
}

// Şəkli kiçilt (telefon şəkilləri çox böyük olur)
function sekliKicilt(fayl, max = 1600) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fayl);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82).split(",")[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(fayl.name + " açıla bilmədi")); };
    img.src = url;
  });
}

$("albom-form").addEventListener("submit", async e => {
  e.preventDefault();
  mesaj("a-msg", "Yaradılır...");
  try {
    await gonder("albom_saxla", { ad: $("a-ad").value.trim(), tesvir: $("a-tesvir").value.trim() });
    mesaj("a-msg", "✓ Bölmə yaradıldı. İndi aşağıdan şəkil yükləyə bilərsən.", "ok");
    $("albom-form").reset();
  } catch (err) { mesaj("a-msg", "❌ " + err.message, "err"); }
});

$("a-siyahi").addEventListener("click", async e => {
  const panel = e.target.closest("[data-albom]");
  if (!panel || MESGUL) return;
  const albom = panel.dataset.albom;
  const a = D.albomlar.find(x => x.id === albom);

  if (e.target.closest("[data-yukle]")) {
    const fayllar = [...panel.querySelector("[data-fayllar]").files];
    const basliq = panel.querySelector("[data-basliq]").value.trim();
    const msg = panel.querySelector("[data-yukle-msg]");
    if (!fayllar.length) { msg.textContent = "Əvvəlcə şəkil seç."; return; }
    let ugurlu = 0;
    for (let i = 0; i < fayllar.length; i++) {
      msg.className = "msg"; msg.textContent = `⏳ ${i + 1}/${fayllar.length} yüklənir...`;
      try {
        const data = await sekliKicilt(fayllar[i]);
        await gonder("sekil_yukle", { albom, data, mime: "image/jpeg", fayl: fayllar[i].name.replace(/\.\w+$/, "") + ".jpg", basliq });
        ugurlu++;
      } catch (err) { toast("❌ " + err.message); }
    }
    toast(`✓ ${ugurlu} şəkil yükləndi`);
    return;
  }
  const silBtn = e.target.closest("[data-sekil-sil]");
  if (silBtn && await tesdiq("Bu şəkil silinsin?")) {
    try { await gonder("sekil_sil", { id: silBtn.dataset.sekilSil }); toast("🗑 Şəkil silindi"); } catch (err) { toast("❌ " + err.message); }
    return;
  }
  if (e.target.closest("[data-albom-sil]") && await tesdiq(`"${a.ad}" bölməsi və içindəki ${a.sekiller.length} şəkil silinsin? Bunu geri qaytarmaq olmur.`)) {
    try { await gonder("albom_sil", { id: albom }); toast("🗑 Bölmə silindi"); } catch (err) { toast("❌ " + err.message); }
  }
});

// =============================================================
//  GÜNDƏLİK
// =============================================================
function sualSetri(q = { sual: "", cavab: "" }) {
  const div = document.createElement("div");
  div.className = "q-row";
  div.innerHTML = `<input class="input" data-s placeholder="Sual" value="${tehlukesiz(q.sual)}">
    <input class="input" data-c placeholder="Cavab" value="${tehlukesiz(q.cavab)}">
    <button type="button" class="btn btn-danger btn-sm" title="Sil">×</button>`;
  div.querySelector("button").addEventListener("click", () => div.remove());
  $("g-suallar").appendChild(div);
}

function gundelikFormuTemizle() {
  $("g-form").reset();
  $("g-id").value = "";
  $("g-tarix").value = bugunStr();
  $("g-suallar").innerHTML = "";
  sualSetri(); sualSetri();
  $("g-form-basliq").textContent = "➕ Yeni gündəlik mövzu";
  $("g-legv").hidden = true;
}

function gundeliyiGoster() {
  const list = [...D.gundelik].sort((a, b) => b.tarix.localeCompare(a.tarix));
  $("g-siyahi").innerHTML = list.length ? list.map(g => `
    <div class="item" data-id="${tehlukesiz(g.id)}">
      <div class="item-main"><b>${tehlukesiz(g.movzu)}</b><small>${tarixFormat(g.tarix)} · ${g.suallar.length} sual</small></div>
      <div class="item-btns">
        <button class="btn btn-ghost btn-sm" data-duzelt>✏️</button>
        <button class="btn btn-danger btn-sm" data-sil>🗑</button>
      </div>
    </div>`).join("") : `<p class="note">Hələ mövzu yoxdur.</p>`;
}

$("g-sual-elave").addEventListener("click", () => sualSetri());
$("g-legv").addEventListener("click", gundelikFormuTemizle);
$("g-form").addEventListener("submit", async e => {
  e.preventDefault();
  const gundelik = {
    id: $("g-id").value, tarix: $("g-tarix").value, movzu: $("g-movzu").value.trim(), tesvir: $("g-tesvir").value.trim(),
    suallar: [...document.querySelectorAll("#g-suallar .q-row")]
      .map(r => ({ sual: r.querySelector("[data-s]").value.trim(), cavab: r.querySelector("[data-c]").value.trim() }))
      .filter(q => q.sual)
  };
  mesaj("g-msg", "Yadda saxlanılır...");
  try { await gonder("gundelik_saxla", { gundelik }); mesaj("g-msg", "✓ Yadda saxlandı.", "ok"); gundelikFormuTemizle(); }
  catch (err) { mesaj("g-msg", "❌ " + err.message, "err"); }
});
$("g-siyahi").addEventListener("click", async e => {
  const item = e.target.closest(".item");
  if (!item) return;
  const g = D.gundelik.find(x => x.id === item.dataset.id);
  if (e.target.closest("[data-duzelt]")) {
    $("g-id").value = g.id; $("g-tarix").value = g.tarix; $("g-movzu").value = g.movzu; $("g-tesvir").value = g.tesvir;
    $("g-suallar").innerHTML = ""; (g.suallar.length ? g.suallar : [{}]).forEach(q => sualSetri(q));
    $("g-form-basliq").textContent = "✏️ Mövzunu düzəlt";
    $("g-legv").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (e.target.closest("[data-sil]") && await tesdiq(`"${g.movzu}" silinsin?`)) {
    try { await gonder("gundelik_sil", { id: g.id }); toast("🗑 Silindi"); } catch (err) { toast("❌ " + err.message); }
  }
});

// =============================================================
//  QEYDLƏR
// =============================================================
function qeydleriGoster() {
  $("q-siyahi").innerHTML = D.qeydler.length ? D.qeydler.map(q => `
    <div class="item" data-id="${tehlukesiz(q.id)}">
      <div class="item-main"><b>${tehlukesiz(q.ad)} <small>${tehlukesiz(q.vaxt)}</small></b><span>${tehlukesiz(q.metn)}</span></div>
      <div class="item-btns"><button class="btn btn-danger btn-sm" data-sil>🗑 Sil</button></div>
    </div>`).join("") : `<p class="note">Bu gün hələ qeyd yoxdur.</p>`;
}
$("q-siyahi").addEventListener("click", async e => {
  const item = e.target.closest(".item");
  if (!item || !e.target.closest("[data-sil]")) return;
  try { await gonder("qeyd_sil", { id: item.dataset.id }); toast("🗑 Qeyd silindi"); } catch (err) { toast("❌ " + err.message); }
});
$("q-yenile").addEventListener("click", async () => { try { await gonder("yoxla"); toast("🔄 Yeniləndi"); } catch (err) { toast("❌ " + err.message); } });

// =============================================================
//  STATİSTİKA
// =============================================================
let STAT_DEYISIR = false;
function statSetri(k = { ad: "", avto: "", deyer: "" }) {
  const div = document.createElement("div");
  div.className = "stat-row";
  div.innerHTML = `<input class="input" data-ad placeholder="Kartın adı" value="${tehlukesiz(k.ad)}">
    <select class="input" data-avto>${AVTO_SECIMLER.map(([v, t]) => `<option value="${v}" ${v === (k.avto || "") ? "selected" : ""}>${t}</option>`).join("")}</select>
    <input class="input" data-deyer placeholder="Rəqəm" value="${tehlukesiz(k.deyer)}">
    <button type="button" class="btn btn-danger btn-sm" title="Sil">×</button>`;
  const yenile = () => { div.querySelector("[data-deyer]").disabled = !!div.querySelector("[data-avto]").value; };
  div.querySelector("[data-avto]").addEventListener("change", () => { yenile(); STAT_DEYISIR = true; });
  div.querySelector("button").addEventListener("click", () => { div.remove(); STAT_DEYISIR = true; });
  div.addEventListener("input", () => STAT_DEYISIR = true);
  yenile();
  $("s-siyahi").appendChild(div);
}
function statistikaniGoster() {
  $("s-siyahi").innerHTML = "";
  ((D.statistika && D.statistika.length) ? D.statistika : STANDART_STATISTIKA).forEach(statSetri);
}
$("s-elave").addEventListener("click", () => { statSetri(); STAT_DEYISIR = true; });
$("s-saxla").addEventListener("click", async () => {
  const statistika = [...document.querySelectorAll("#s-siyahi .stat-row")].map(r => ({
    ad: r.querySelector("[data-ad]").value.trim(), avto: r.querySelector("[data-avto]").value, deyer: r.querySelector("[data-deyer]").value.trim()
  })).filter(k => k.ad);
  mesaj("s-msg", "Yadda saxlanılır...");
  try { STAT_DEYISIR = false; await gonder("statistika_saxla", { statistika }); mesaj("s-msg", "✓ Yadda saxlandı.", "ok"); }
  catch (err) { mesaj("s-msg", "❌ " + err.message, "err"); }
});

// ---------- TƏSDİQ PƏNCƏRƏSİ ----------
function tesdiq(metn) {
  return new Promise(resolve => {
    $("tesdiq-metn").textContent = metn;
    $("tesdiq").hidden = false;
    const bitir = cavab => { $("tesdiq").hidden = true; $("tesdiq-he").onclick = $("tesdiq-yox").onclick = null; resolve(cavab); };
    $("tesdiq-he").onclick = () => bitir(true);
    $("tesdiq-yox").onclick = () => bitir(false);
  });
}

// ---------- NÜMUNƏ REJİMİ (Google qoşulmayanda) ----------
function demoBasla() {
  DEMO = true;
  $("qosulmayib").hidden = true;
  $("demo-zolaq").hidden = false;
  girisEt("demo");
}

// ---------- KOPYALAMAQ ----------
async function kopyala(metn) {
  try { await navigator.clipboard.writeText(metn); toast("📋 Kopyalandı: " + metn); return; } catch (e) {}
  try {
    const t = document.createElement("textarea");
    t.value = metn; document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove();
    if (ok) { toast("📋 Kopyalandı: " + metn); return; }
  } catch (e) {}
  toast("Kodu əl ilə köçür: " + metn);
}

// =============================================================
//  QONAQ KODLARI
// =============================================================
function qonaqlariGoster() {
  const list = D.qonaqlar || [];
  $("qn-siyahi").innerHTML = list.length ? list.map(q => `
    <div class="item ${q.aktiv ? "" : "off"}" data-id="${tehlukesiz(q.id)}">
      <div class="item-main"><b>${tehlukesiz(q.ad)} ${q.aktiv ? "" : "<small>(bağlı)</small>"}</b>
        <span class="code-pill">${tehlukesiz(q.kod)}</span></div>
      <div class="item-btns">
        <button class="btn btn-ghost btn-sm" data-kopyala="${tehlukesiz(q.kod)}" title="Kopyala">📋</button>
        <button class="btn btn-ghost btn-sm" data-aktiv>${q.aktiv ? "🚫 Bağla" : "✅ Aç"}</button>
        <button class="btn btn-danger btn-sm" data-sil>🗑</button>
      </div>
    </div>`).join("") : `<p class="note">Hələ qonaq kodu yoxdur.</p>`;
}
$("qonaq-form").addEventListener("submit", async e => {
  e.preventDefault();
  const ad = $("qn-ad").value.trim();
  if (!ad) return;
  try { await gonder("qonaq_elave", { ad }); $("qn-ad").value = ""; toast("✓ Qonaq kodu yaradıldı"); }
  catch (err) { toast("❌ " + err.message); }
});
$("qn-siyahi").addEventListener("click", async e => {
  const item = e.target.closest(".item");
  if (!item || MESGUL) return;
  const q = D.qonaqlar.find(x => x.id === item.dataset.id);
  const kb = e.target.closest("[data-kopyala]");
  if (kb) return kopyala(kb.dataset.kopyala);
  try {
    if (e.target.closest("[data-aktiv]")) { await gonder("qonaq_aktiv", { id: q.id, aktiv: !q.aktiv }); toast(q.aktiv ? "🚫 Kod bağlandı" : "✅ Kod açıldı"); }
    if (e.target.closest("[data-sil]") && await tesdiq(`"${q.ad}" qonaq kodu silinsin?`)) { await gonder("qonaq_sil", { id: q.id }); toast("🗑 Silindi"); }
  } catch (err) { toast("❌ " + err.message); }
});

// ---------- BAŞLANĞIC ----------
$("giris-form").addEventListener("submit", e => { e.preventDefault(); girisEt($("parol").value); });
$("cixis").addEventListener("click", () => { parolSil(); location.reload(); });
layiheFormuTemizle();
gundelikFormuTemizle();

$("demo-btn").addEventListener("click", demoBasla);
$("demo-sifirla").addEventListener("click", async () => {
  if (await tesdiq("Nümunə məlumatlar ilkin vəziyyətə qaytarılsın?")) { numuneSifirla(); await gonder("yoxla"); toast("🔄 Sıfırlandı"); }
});
if (!API_URL) $("qosulmayib").hidden = false;
else { const p = parolOxu(); if (p) girisEt(p); else $("giris").hidden = false; }
