// =============================================================
//  ƏSAS SAYTIN İŞ MƏNTİQİ
//  Bu faylı dəyişməyə ehtiyac yoxdur.
// =============================================================

const $ = id => document.getElementById(id);
let DATA = null;
let SIRALI = [];
let LAYIHE_NOVU = "onlayn";
let ACIQ_ALBOM = null;

// ---------- SƏHİFƏLƏR ARASI KEÇİD (sola sürüşmə) ----------
const SEHIFELER = ["ana", "liderlik", "layiheler", "qalereya"];
let CARI_SEHIFE = null;

function sehifeyeKec() {
  const ad = SEHIFELER.includes(location.hash.slice(1)) ? location.hash.slice(1) : "ana";
  if (ad === CARI_SEHIFE) return;
  const istiqamet = CARI_SEHIFE && SEHIFELER.indexOf(ad) < SEHIFELER.indexOf(CARI_SEHIFE) ? "geri" : "ireli";
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active", "ireli", "geri"));
  const v = $("v-" + ad);
  v.classList.add("active", CARI_SEHIFE ? istiqamet : "ilk");
  document.querySelectorAll(".nav-links a").forEach(a => a.classList.toggle("active", a.dataset.sehife === ad));
  CARI_SEHIFE = ad;
  window.scrollTo({ top: 0, behavior: "instant" });
  $("nav-links").classList.remove("open");
}

// ---------- KLUB MƏLUMATLARI ----------
function klubuGoster() {
  $("nav-ad").textContent = KLUB.qisaAd;
  $("hero-ad").textContent = KLUB.ad;
  $("hero-shuar").textContent = KLUB.shuar;
  $("hero-haqqinda").textContent = KLUB.haqqinda;
  $("mukafat").textContent = KLUB.mukafat;
  $("footer-text").textContent = `© ${new Date().getFullYear()} ${KLUB.ad}`;
  $("footer-insta").href = KLUB.instagram;
  document.querySelectorAll("[data-xal]").forEach(el => el.textContent = XAL[el.dataset.xal]);
}

function statistikaniGoster() {
  $("statistika").innerHTML = statistikaHesabla(DATA).map(k => `
    <div class="stat deco"><span>${tehlukesiz(k.deyer)}</span><small>${tehlukesiz(k.ad)}</small></div>`).join("");
}

// ---------- TOP 5 ----------
function top5Goster() {
  const medallar = ["🥇", "🥈", "🥉"];
  const top3 = SIRALI.slice(0, 3);
  $("podium").innerHTML = top3.length ? top3.map((s, i) => `
    <div class="podium-item p${i + 1} deco">
      ${i === 0 ? '<div class="crown">👑</div>' : ""}
      <div class="medal">${medallar[i]}</div>
      <div class="name">${tehlukesiz(s.ad)}</div>
      <div class="group">${tehlukesiz(s.qrup)}</div>
      <div class="points">${s.xal} xal</div>
      <div class="step">${i + 1}</div>
    </div>`).join("") : `<p class="note center" style="grid-column:1/-1">Hələ heç kim xal toplamayıb.</p>`;

  $("top45").innerHTML = SIRALI.slice(3, 5).map((s, i) => `
    <div class="mini-place deco">
      <span class="mini-rank">${i + 4}</span>
      <span class="mini-name">${tehlukesiz(s.ad)} <small>${tehlukesiz(s.qrup)}</small></span>
      <span class="mini-xal">${s.xal} xal</span>
    </div>`).join("");
}

// ---------- LİDERLİK CƏDVƏLİ ----------
// Daxil olan tələbənin öz yeri
function menimYerimHtml() {
  const m = DATA.men;
  if (!m || m.nov !== "uzv") return "";
  const s = SIRALI.find(x => x.uid === m.uid);
  if (!s) return "";
  const ireli = SIRALI.filter(x => x.xal > s.xal).pop();
  const elave = s.yer === 1 ? "Sən liderliksən! 🎉" : `Bir pillə qalxmaq üçün <b>${ireli.xal - s.xal + 1}</b> xal lazımdır 💪`;
  return `<div class="my-place"><span class="my-rank">${sira(s.yer)}</span>
    <div><b>Sənin yerin</b> — ${SIRALI.length} nəfər arasında, <b>${s.xal}</b> xal<br><small>${elave}</small></div></div>`;
}
function menimYerimGoster() {
  const html = menimYerimHtml();
  document.querySelectorAll(".my-place-slot").forEach(el => { el.innerHTML = html; el.hidden = !html; });
}

function cedveliGoster(secilenler = []) {
  const tbody = $("cedvel");
  if (!SIRALI.length) { tbody.innerHTML = `<tr><td colspan="8" class="loading">Hələ tələbə yoxdur.</td></tr>`; return; }
  tbody.innerHTML = SIRALI.map(s => `
    <tr class="${secilenler.includes(s) ? "highlight" : ""} ${DATA.men && s.uid === DATA.men.uid ? "mine" : ""}">
      <td class="rank">${s.yer <= 3 ? ["🥇","🥈","🥉"][s.yer - 1] : s.yer}</td>
      <td class="name-cell">${tehlukesiz(s.ad)}</td>
      <td>${tehlukesiz(s.qrup)}</td>
      <td class="num">${s.istirak || 0}</td>
      <td class="num">${s.birinci || 0}</td>
      <td class="num">${s.paylasim || 0}</td>
      <td class="num">${s.canli || 0}</td>
      <td class="num total">${s.xal}</td>
    </tr>`).join("");
}

function axtar() {
  const soz = $("axtar").value.trim().toLocaleLowerCase("az");
  const netice = $("axtaris-netice");
  if (soz.length < 2) { netice.innerHTML = ""; cedveliGoster(); return; }
  const tapilanlar = SIRALI.filter(s => String(s.ad).toLocaleLowerCase("az").includes(soz));
  cedveliGoster(tapilanlar);
  if (!tapilanlar.length) { netice.innerHTML = `<p class="note">Bu adla tələbə tapılmadı.</p>`; return; }
  netice.innerHTML = tapilanlar.slice(0, 5).map(s => {
    let elave;
    if (s.yer === 1) elave = "Sən liderliksən! 🎉";
    else {
      const ireli = SIRALI.filter(x => x.xal > s.xal).pop();
      elave = `Bir pillə qalxmaq üçün <b>${ireli.xal - s.xal + 1}</b> xal lazımdır. 💪`;
    }
    return `<div class="result-card">
      <b>${tehlukesiz(s.ad)}</b> (${tehlukesiz(s.qrup)}) — ${SIRALI.length} nəfər arasında
      <b>${sira(s.yer)} yer</b>, <b>${s.xal}</b> xal. ${elave}</div>`;
  }).join("");
}

// ---------- GÜNDƏLİK ----------
function sualHtml(suallar) {
  return (suallar || []).map((q, i) => `
    <details class="question">
      <summary>${i + 1}. ${tehlukesiz(q.sual)} <span class="hint">(cavab üçün klikləyin)</span></summary>
      <div class="answer">✅ ${linkli(q.cavab)}</div>
    </details>`).join("");
}

function gundeliyiGoster() {
  const sirali = [...DATA.gundelik].sort((a, b) => b.tarix.localeCompare(a.tarix));
  const [son] = sirali;
  $("bugun").innerHTML = son ? `
    <div class="day-card today deco">
      <span class="day-date">📌 ${tarixFormat(son.tarix)} · Ən son mövzu</span>
      <h3>${tehlukesiz(son.movzu)}</h3>
      <p>${linkli(son.tesvir)}</p>
      ${sualHtml(son.suallar)}
    </div>` : `<p class="note">Hələ mövzu əlavə edilməyib.</p>`;
}

// ---------- QEYD LÖVHƏSİ ----------
const EMOJILER = ["👍", "❤️", "😂", "🔥", "👏"];

function qeydleriGoster() {
  const list = DATA.qeydler || [];
  if (!list.length) { $("qeydler").innerHTML = `<p class="note center">Bu gün hələ qeyd yoxdur. İlk sən yaz! ✍️</p>`; return; }
  $("qeydler").innerHTML = list.map(q => {
    const menim = q.menim || [];
    return `<div class="note-item ${q.menimdir ? "mine" : ""}" data-id="${tehlukesiz(q.id)}">
      <div class="note-top"><b>${tehlukesiz(q.ad)}</b><small>${tehlukesiz(q.vaxt)}
        ${q.menimdir ? `<button class="note-del" data-sil title="Qeydimi sil">🗑</button>` : ""}</small></div>
      <p>${linkli(q.metn)}</p>
      <div class="reactions">
        ${EMOJILER.map(e => {
          const say = (q.sayi || {})[e] || 0;
          return `<button class="react ${menim.includes(e) ? "on" : ""}" data-emoji="${e}">${e}${say ? `<span>${say}</span>` : ""}</button>`;
        }).join("")}
      </div>
    </div>`;
  }).join("");
}

async function qeydYaz(e) {
  e.preventDefault();
  const metn = $("qeyd-metn").value.trim();
  if (!metn) return;
  const msg = $("qeyd-msg"), btn = $("qeyd-form").querySelector("button");
  btn.disabled = true; msg.className = "msg"; msg.textContent = "Göndərilir...";
  try {
    const c = await apiyeGonder({ emeliyyat: "qeyd_yaz", kod: KOD, metn });
    if (!c.ok) throw new Error(c.xeta);
    DATA.qeydler = c.qeydler;
    $("qeyd-metn").value = ""; $("qeyd-say").textContent = "0/200";
    msg.className = "msg ok"; msg.textContent = "✓ Paylaşıldı!";
    setTimeout(() => msg.textContent = "", 2500);
    qeydleriGoster();
  } catch (err) {
    msg.className = "msg err"; msg.textContent = "❌ " + (err.message || "Göndərilmədi");
  } finally { btn.disabled = false; }
}

async function qeydKlik(e) {
  const item = e.target.closest(".note-item");
  if (!item) return;
  const id = item.dataset.id;
  const q = DATA.qeydler.find(x => x.id === id);

  if (e.target.closest("[data-sil]")) {
    item.style.opacity = .4;
    try { const c = await apiyeGonder({ emeliyyat: "qeyd_sil_oz", kod: KOD, id }); if (c.ok) { DATA.qeydler = c.qeydler; qeydleriGoster(); } }
    catch (err) { item.style.opacity = 1; }
    return;
  }
  const btn = e.target.closest(".react");
  if (!btn || !q) return;
  const emoji = btn.dataset.emoji;
  // Dərhal göstər, sonra serverə göndər
  q.menim = q.menim || []; q.sayi = q.sayi || {};
  const vardi = q.menim.includes(emoji);
  q.menim = vardi ? q.menim.filter(x => x !== emoji) : [...q.menim, emoji];
  q.sayi[emoji] = Math.max(0, (q.sayi[emoji] || 0) + (vardi ? -1 : 1));
  qeydleriGoster();
  try {
    const c = await apiyeGonder({ emeliyyat: "reaksiya", kod: KOD, id, emoji });
    if (c.ok) { DATA.qeydler = c.qeydler; qeydleriGoster(); }
  } catch (err) { console.error(err); }
}

async function qeydleriYenile() {
  if (!KOD || document.hidden || CARI_SEHIFE !== "ana") return;
  try { const d = await hamisiniYukle(KOD); DATA.qeydler = d.qeydler; qeydleriGoster(); }
  catch (e) { if (e.giris) cixis(); }
}

// ---------- LAYİHƏLƏR ----------
function layiheleriGoster() {
  const list = layiheleriSirala(DATA.layiheler.filter(l => l.nov === LAYIHE_NOVU));
  if (!list.length) {
    $("layihe-list").innerHTML = `<p class="note">Hələ ${LAYIHE_NOVU === "canli" ? "canlı" : "onlayn"} layihə yoxdur.</p>`;
    return;
  }
  $("layihe-list").innerHTML = list.map(l => {
    const st = layiheStatusu(l);
    return `<button class="project deco st-${st}" data-id="${tehlukesiz(l.id)}">
      <div class="project-when">
        <span class="p-day">${tarixObj(l.tarix).getDate()}</span>
        <span class="p-month">${AYLAR[tarixObj(l.tarix).getMonth()] || ""}</span>
      </div>
      <div class="project-body">
        <span class="status ${st}">${STATUS[st].ikon} ${STATUS[st].ad}</span>
        <h3>${tehlukesiz(l.ad)}</h3>
        <p class="p-time">🕘 ${tehlukesiz(l.bas)}${l.son ? "–" + tehlukesiz(l.son) : ""} · ${tarixFormat(l.tarix, true)}</p>
        ${l.qisa ? `<p class="p-short">${tehlukesiz(l.qisa)}</p>` : ""}
        <span class="p-more">Ətraflı →</span>
      </div>
    </button>`;
  }).join("");
}

function layiheniAc(id) {
  const l = DATA.layiheler.find(x => x.id === id);
  if (!l) return;
  const st = layiheStatusu(l);
  $("modal-icerik").innerHTML = `
    <span class="status ${st}">${STATUS[st].ikon} ${STATUS[st].ad}</span>
    <h2>${tehlukesiz(l.ad)}</h2>
    <p class="p-time">${l.nov === "canli" ? "🎤 Canlı" : "💻 Onlayn"} · 📅 ${tarixFormat(l.tarix, true)} · 🕘 ${tehlukesiz(l.bas)}${l.son ? "–" + tehlukesiz(l.son) : ""}</p>
    ${l.qisa ? `<p class="modal-short">${tehlukesiz(l.qisa)}</p>` : ""}
    <div class="modal-text">${l.etrafli ? linkli(l.etrafli) : '<span class="note">Ətraflı məlumat hələ əlavə edilməyib.</span>'}</div>`;
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}
function modaliBagla() { $("modal").hidden = true; document.body.style.overflow = ""; }

// ---------- QALEREYA ----------
function albomlariGoster() {
  const list = DATA.albomlar || [];
  $("albom").hidden = !ACIQ_ALBOM;
  $("albomlar").hidden = !!ACIQ_ALBOM;
  if (ACIQ_ALBOM) return albomuGoster();
  if (!list.length) { $("albomlar").innerHTML = `<p class="note">Hələ qalereya bölməsi yoxdur.</p>`; return; }
  $("albomlar").innerHTML = list.map(a => {
    const qapaq = a.sekiller[0];
    return `<button class="album deco" data-id="${tehlukesiz(a.id)}">
      <div class="album-cover">
        <span>📷</span>
        ${qapaq ? `<img src="${tehlukesiz(sekilUrl(qapaq.fayl, 800))}" alt="" loading="lazy" onerror="sekilEhtiyat(this,'${tehlukesiz(qapaq.fayl)}')">` : ""}
        <em>${a.sekiller.length} şəkil</em>
      </div>
      <div class="album-body"><h3>${tehlukesiz(a.ad)}</h3>${a.tesvir ? `<p>${tehlukesiz(a.tesvir)}</p>` : ""}</div>
    </button>`;
  }).join("");
}

function albomuGoster() {
  const a = DATA.albomlar.find(x => x.id === ACIQ_ALBOM);
  if (!a) { ACIQ_ALBOM = null; return albomlariGoster(); }
  $("albom-ad").textContent = a.ad;
  $("albom-tesvir").textContent = a.tesvir || "";
  $("albom-sekiller").innerHTML = a.sekiller.length ? a.sekiller.map((s, i) => `
    <button class="gallery-item" data-index="${i}">
      <div class="placeholder">📷</div>
      <img src="${tehlukesiz(sekilUrl(s.fayl, 800))}" alt="${tehlukesiz(s.basliq)}" loading="lazy" onerror="sekilEhtiyat(this,'${tehlukesiz(s.fayl)}')">
      ${s.basliq ? `<div class="caption">${tehlukesiz(s.basliq)}</div>` : ""}
    </button>`).join("") : `<p class="note">Bu bölmədə hələ şəkil yoxdur.</p>`;
}

let LB_INDEX = 0;
function lightboxAc(i) {
  const a = DATA.albomlar.find(x => x.id === ACIQ_ALBOM);
  if (!a || !a.sekiller.length) return;
  LB_INDEX = (i + a.sekiller.length) % a.sekiller.length;
  const s = a.sekiller[LB_INDEX];
  const img = $("lightbox-img");
  delete img.dataset.yoxlandi;
  img.onerror = () => { if (!img.dataset.yoxlandi && !s.fayl.includes("/")) { img.dataset.yoxlandi = 1; img.src = `https://drive.google.com/thumbnail?id=${encodeURIComponent(s.fayl)}&sz=w1600`; } };
  img.src = sekilUrl(s.fayl, 1600);
  $("lightbox-caption").textContent = `${s.basliq || ""}  (${LB_INDEX + 1}/${a.sekiller.length})`;
  $("lightbox").hidden = false;
}
function lightboxBagla() { $("lightbox").hidden = true; }

// ---------- HADİSƏLƏR ----------
function hadiseleriQur() {
  window.addEventListener("hashchange", sehifeyeKec);
  $("menu-btn").addEventListener("click", () => $("nav-links").classList.toggle("open"));
  $("axtar").addEventListener("input", axtar);

  $("qeyd-metn").addEventListener("input", () => $("qeyd-say").textContent = `${$("qeyd-metn").value.length}/200`);
  $("qeyd-form").addEventListener("submit", qeydYaz);
  $("qeydler").addEventListener("click", qeydKlik);
  $("giris-form").addEventListener("submit", e => { e.preventDefault(); daxilOl($("giris-kod").value); });
  $("cixis-btn").addEventListener("click", cixis);

  document.querySelectorAll(".switch-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".switch-btn").forEach(x => x.classList.toggle("active", x === b));
    LAYIHE_NOVU = b.dataset.nov;
    layiheleriGoster();
  }));
  $("layihe-list").addEventListener("click", e => {
    const p = e.target.closest(".project");
    if (p) layiheniAc(p.dataset.id);
  });
  $("modal-bagla").addEventListener("click", modaliBagla);
  $("modal").addEventListener("click", e => { if (e.target.id === "modal") modaliBagla(); });

  $("albomlar").addEventListener("click", e => {
    const a = e.target.closest(".album");
    if (a) { ACIQ_ALBOM = a.dataset.id; albomlariGoster(); window.scrollTo({ top: 0 }); }
  });
  $("albom-geri").addEventListener("click", () => { ACIQ_ALBOM = null; albomlariGoster(); });
  $("albom-sekiller").addEventListener("click", e => {
    const g = e.target.closest(".gallery-item");
    if (g && g.querySelector("img")) lightboxAc(Number(g.dataset.index));
  });
  $("lb-bagla").addEventListener("click", lightboxBagla);
  $("lb-evvel").addEventListener("click", () => lightboxAc(LB_INDEX - 1));
  $("lb-sonra").addEventListener("click", () => lightboxAc(LB_INDEX + 1));
  $("lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") lightboxBagla(); });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { modaliBagla(); lightboxBagla(); }
    if (!$("lightbox").hidden && e.key === "ArrowLeft") lightboxAc(LB_INDEX - 1);
    if (!$("lightbox").hidden && e.key === "ArrowRight") lightboxAc(LB_INDEX + 1);
  });
}

// ---------- HAMISINI GÖSTƏR ----------
function hamisiniGoster() {
  SIRALI = sirala(DATA.sagirdler || []);
  statistikaniGoster();
  top5Goster();
  menimYerimGoster();
  cedveliGoster();
  axtar();
  gundeliyiGoster();
  qeydleriGoster();
  layiheleriGoster();
  albomlariGoster();
}

// ---------- GİRİŞ (klub kodu) ----------
let KOD = "";

// "Yadda saxla" seçilibsə kod brauzerdə qalır, seçilməyibsə brauzer bağlananda silinir
function kodSaxla(kod, uzunMuddet) {
  kodSil();
  try { (uzunMuddet ? localStorage : sessionStorage).setItem("klub-kod", kod); } catch (e) {}
}
function kodOxu() {
  try { return localStorage.getItem("klub-kod") || sessionStorage.getItem("klub-kod") || ""; } catch (e) { return ""; }
}
function kodSil() {
  try { localStorage.removeItem("klub-kod"); sessionStorage.removeItem("klub-kod"); } catch (e) {}
}

function girisEkrani(xeta = "") {
  document.body.classList.add("kilidli");
  $("giris-ekran").hidden = false;
  $("giris-msg").className = "msg " + (xeta ? "err" : "");
  $("giris-msg").textContent = xeta;
  $("giris-kod").focus();
}

async function daxilOl(kod, avtomatik = false) {
  kod = String(kod || "").trim().toUpperCase();
  if (!kod) return;
  const btn = $("giris-form").querySelector("button");
  btn.disabled = true;
  $("giris-msg").className = "msg"; $("giris-msg").textContent = "Yoxlanılır...";
  try {
    DATA = await hamisiniYukle(kod);
    KOD = kod;
    if (!avtomatik) kodSaxla(kod, $("yadda-saxla").checked);
    document.body.classList.remove("kilidli");
    $("giris-ekran").hidden = true;
    $("giris-kod").value = "";
    salamGoster();
    hamisiniGoster();
  } catch (e) {
    if (e.giris) kodSil();
    girisEkrani(e.giris ? "❌ " + e.message : "⚠️ Bağlantı problemi. İnterneti yoxla və yenidən cəhd et.");
  } finally { btn.disabled = false; }
}

function cixis() {
  kodSil();
  KOD = ""; DATA = null;
  location.hash = "";
  girisEkrani();
}

function salamGoster() {
  const m = DATA.men || {};
  $("salam").textContent = `👋 ${String(m.ad || "").split(" ")[0]}`;
  $("qeyd-kim").textContent = m.ad ? `${m.ad} adı ilə yazırsan` : "";
}

async function basla() {
  klubuGoster();
  hadiseleriQur();
  sehifeyeKec();
  bayramiGoster();
  if (!API_URL) { $("demo-ipucu").hidden = false; $("admin-link").hidden = false; } // real saytda admin linki gizlidir
  const saxlanmis = kodOxu();
  if (saxlanmis) await daxilOl(saxlanmis, true); else girisEkrani();
  setInterval(() => DATA && layiheleriGoster(), 30000); // statuslar özü yenilənsin
  setInterval(qeydleriYenile, 60000);                    // yeni qeydlər görünsün
}

basla();
