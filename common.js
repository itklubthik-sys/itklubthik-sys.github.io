// =============================================================
//  HƏR İKİ SƏHİFƏDƏ (sayt və admin) İSTİFADƏ OLUNAN KÖMƏKÇİ FUNKSİYALAR
// =============================================================

function tehlukesiz(metn) {
  return String(metn ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Mətndəki linkləri klikləmək olsun (mətn əvvəlcə təhlükəsizləşdirilir)
function linkli(metn) {
  return tehlukesiz(metn).replace(/(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener">$1</a>');
}

// Sıra şəkilçisi: 1-ci, 3-cü, 6-cı, 9-cu, 10-cu, 40-cı ...
function sira(n) {
  const son = n % 10, onluq = n % 100;
  if (son === 0) {
    if (onluq === 0) return n + "-cü";
    return n + ({1:"-cu",2:"-ci",3:"-cu",4:"-cı",5:"-ci",6:"-cı",7:"-ci",8:"-ci",9:"-cı"})[onluq / 10];
  }
  return n + ({1:"-ci",2:"-ci",3:"-cü",4:"-cü",5:"-ci",6:"-cı",7:"-ci",8:"-ci",9:"-cu"})[son];
}

const AYLAR = ["yanvar","fevral","mart","aprel","may","iyun","iyul","avqust","sentyabr","oktyabr","noyabr","dekabr"];
const HEFTE = ["Bazar","Bazar ertəsi","Çərşənbə axşamı","Çərşənbə","Cümə axşamı","Cümə","Şənbə"];

function tarixObj(t) {
  const [il, ay, gun] = String(t).split("-").map(Number);
  return new Date(il, (ay || 1) - 1, gun || 1);
}
function tarixFormat(t, hefteIle = false) {
  const d = tarixObj(t);
  if (isNaN(d)) return t;
  const s = `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
  return hefteIle ? `${s}, ${HEFTE[d.getDay()]}` : s;
}
function bugunStr(ferq = 0) {
  const d = new Date(); d.setDate(d.getDate() + ferq);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---------- XALLAR ----------
function xalHesabla(s) {
  return (s.istirak || 0) * XAL.istirak + (s.birinci || 0) * XAL.birinci +
         (s.paylasim || 0) * XAL.paylasim + (s.canli || 0) * XAL.canli;
}
function sirala(sagirdler) {
  const list = sagirdler.filter(s => s.ad).map(s => ({ ...s, xal: xalHesabla(s) }))
    .sort((a, b) => b.xal - a.xal || String(a.ad).localeCompare(String(b.ad), "az"));
  list.forEach((s, i) => { s.yer = (i > 0 && s.xal === list[i - 1].xal) ? list[i - 1].yer : i + 1; });
  return list;
}

// ---------- LAYİHƏ STATUSU (vaxta görə avtomatik) ----------
function layiheVaxtlari(l) {
  const bas = new Date(`${l.tarix}T${l.bas || "00:00"}`);
  const son = new Date(`${l.tarix}T${l.son || "23:59"}`);
  if (son <= bas) son.setDate(son.getDate() + 1); // gecə yarısını keçirsə
  return { bas, son };
}
function layiheStatusu(l, indi = new Date()) {
  const { bas, son } = layiheVaxtlari(l);
  if (isNaN(bas)) return "gozlenilir";
  if (indi < bas) return "gozlenilir";
  if (indi < son) return "davam";
  return "bitib";
}
const STATUS = {
  gozlenilir: { ad: "Gözlənilir", ikon: "⏳" },
  davam:      { ad: "Hal-hazırda davam edir", ikon: "🔴" },
  bitib:      { ad: "Bitib", ikon: "✔" }
};
function layiheleriSirala(list) {
  const sira_ = { davam: 0, gozlenilir: 1, bitib: 2 };
  return [...list].sort((a, b) => {
    const sa = layiheStatusu(a), sb = layiheStatusu(b);
    if (sa !== sb) return sira_[sa] - sira_[sb];
    const ta = layiheVaxtlari(a).bas, tb = layiheVaxtlari(b).bas;
    return sa === "bitib" ? tb - ta : ta - tb;
  });
}

// ---------- ŞƏKİL LİNKİ ----------
// Google Drive-dakı şəkil üçün link (nümunə şəkillər isə birbaşa fayldır)
function sekilUrl(fayl, olcu = 1200) {
  if (!fayl) return "";
  if (fayl.includes("/") || fayl.includes(".")) return fayl;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fayl)}=w${olcu}`;
}
function sekilEhtiyat(img, fayl) {
  // Birinci link işləməsə, Google-un ikinci linkini yoxla
  if (img.dataset.yoxlandi || fayl.includes("/")) { img.remove(); return; }
  img.dataset.yoxlandi = "1";
  img.src = `https://drive.google.com/thumbnail?id=${encodeURIComponent(fayl)}&sz=w1200`;
}

// ---------- STATİSTİKA ----------
function statistikaHesabla(data) {
  const kartlar = (data.statistika && data.statistika.length) ? data.statistika : STANDART_STATISTIKA;
  const avto = {
    uzv: data.sagirdler.filter(s => s.ad).length,
    layihe: data.layiheler.length,
    canli: data.layiheler.filter(l => l.nov === "canli").length,
    onlayn: data.layiheler.filter(l => l.nov === "onlayn").length
  };
  return kartlar.map(k => ({ ad: k.ad, deyer: k.avto && k.avto in avto ? avto[k.avto] : (k.deyer || "0") }));
}

// ---------- GOOGLE İLƏ ƏLAQƏ ----------
// API_URL boşdursa, aşağıdakı "nümunə serveri" işləyir (önizləmə üçün).
async function apiyeGonder(melumat) {
  if (!API_URL) return demoServer(melumat);
  const cavab = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify(melumat) // text/plain kimi gedir, Google üçün belə lazımdır
  });
  return cavab.json();
}

// Klub kodu ilə bütün məlumatı al
async function hamisiniYukle(kod) {
  const data = await apiyeGonder({ emeliyyat: "oxu", kod });
  if (!data.ok) { const x = new Error(data.xeta || "Məlumat alınmadı"); x.giris = data.giris === false; throw x; }
  return data;
}

// =============================================================
//  NÜMUNƏ SERVERİ — Google qoşulmayanda onun rolunu oynayır.
//  Məlumat bu brauzerdə saxlanılır. Real saytda istifadə olunmur.
// =============================================================
const NUMUNE_ACAR = "itklub-numune-v2";
const DEMO_EMOJI = ["👍", "❤️", "😂", "🔥", "👏"];

function numuneDB() {
  const saxlanmis = yaddasOxu(NUMUNE_ACAR, null);
  if (saxlanmis && saxlanmis.sagirdler) return saxlanmis;
  const d = JSON.parse(JSON.stringify(NUMUNE));
  const evez = { BUGUN: bugunStr(0), DUNEN: bugunStr(-1), SABAH: bugunStr(1) };
  d.layiheler.forEach(l => { if (evez[l.tarix]) l.tarix = evez[l.tarix]; });
  d.qeydler.forEach(q => { if (evez[q.gun]) q.gun = evez[q.gun]; });
  d.log = [];
  return d;
}
function numuneSifirla() { try { localStorage.removeItem(NUMUNE_ACAR); } catch (e) {} }

function demoKimdir(db, kod) {
  const k = String(kod || "").trim().toUpperCase();
  const s = db.sagirdler.find(x => x.kod.toUpperCase() === k && x.aktiv);
  if (s) return { uid: s.uid, ad: s.ad, qrup: s.qrup, nov: "uzv" };
  const q = db.qonaqlar.find(x => x.kod.toUpperCase() === k && x.aktiv);
  if (q) return { uid: "g" + q.id, ad: q.ad, qrup: "Qonaq", nov: "qonaq" };
  return null;
}
function demoQeydler(db, uid) {
  return db.qeydler.filter(q => q.gun === bugunStr()).map(q => {
    const sayi = {}, menim = [];
    DEMO_EMOJI.forEach(e => {
      const l = q.reaksiyalar[e] || [];
      if (l.length) sayi[e] = l.length;
      if (uid && l.includes(uid)) menim.push(e);
    });
    return { id: q.id, vaxt: q.vaxt, ad: q.ad, metn: q.metn, sayi, menim, menimdir: !!uid && q.sahib === uid };
  });
}
function demoHamisi(db, men) {
  const admin = !men;
  const d = {
    ok: true,
    sagirdler: db.sagirdler.map(s => {
      const x = { uid: s.uid, ad: s.ad, qrup: s.qrup, istirak: s.istirak, birinci: s.birinci, paylasim: s.paylasim, canli: s.canli };
      if (admin) Object.assign(x, { id: s.row, kod: s.kod, aktiv: s.aktiv });
      return x;
    }),
    qeydler: demoQeydler(db, men && men.uid),
    layiheler: db.layiheler, albomlar: db.albomlar, gundelik: db.gundelik, statistika: db.statistika
  };
  if (admin) d.qonaqlar = db.qonaqlar; else d.men = men;
  return JSON.parse(JSON.stringify(d));
}
function demoKod(db, ad) {
  const tr = { "Ə": "E", "ə": "E", "Ö": "O", "ö": "O", "Ü": "U", "ü": "U", "Ç": "C", "ç": "C", "Ş": "S", "ş": "S", "Ğ": "G", "ğ": "G", "ı": "I", "İ": "I" };
  const p = (String(ad).split("").map(c => tr[c] || c).join("").toUpperCase().replace(/[^A-Z]/g, "") + "KLB").slice(0, 3);
  const H = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let k;
  do { k = p + "-" + Array.from({ length: 7 }, () => H[Math.floor(Math.random() * H.length)]).join(""); }
  while (db.sagirdler.some(s => s.kod === k) || db.qonaqlar.some(q => q.kod === k));
  return k;
}
function demoId() { return Math.random().toString(36).slice(2, 10); }

async function demoServer(d) {
  await new Promise(r => setTimeout(r, 200));
  const db = numuneDB();
  const saxla = () => yaddasYaz(NUMUNE_ACAR, db);
  const em = d.emeliyyat;

  if (["oxu", "qeyd_yaz", "reaksiya", "qeyd_sil_oz"].includes(em)) {
    const men = demoKimdir(db, d.kod);
    if (!men) return { ok: false, giris: false, xeta: "Kod səhvdir və ya bağlanıb" };
    if (em === "qeyd_yaz") {
      if (db.qeydler.filter(x => x.gun === bugunStr() && x.sahib === men.uid).length >= 10)
        return { ok: false, xeta: "Bu gün üçün qeyd limitin dolub (10 qeyd). Sabah yenidən yaz!" };
      const n = new Date();
      db.qeydler.unshift({ id: demoId(), vaxt: `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`,
        gun: bugunStr(), ad: men.nov === "qonaq" ? men.ad + " (qonaq)" : men.ad, metn: String(d.metn).slice(0, 200), reaksiyalar: {}, sahib: men.uid });
    }
    if (em === "reaksiya") {
      const q = db.qeydler.find(x => x.id === d.id);
      if (q) {
        const l = q.reaksiyalar[d.emoji] || [];
        q.reaksiyalar[d.emoji] = l.includes(men.uid) ? l.filter(x => x !== men.uid) : [...l, men.uid];
      }
    }
    if (em === "qeyd_sil_oz") db.qeydler = db.qeydler.filter(x => !(x.id === d.id && x.sahib === men.uid));
    saxla();
    return em === "oxu" ? demoHamisi(db, men) : { ok: true, qeydler: demoQeydler(db, men.uid) };
  }

  // Admin (nümunə rejimində istənilən parol qəbul olunur)
  const tap = (list, key, v) => list.find(x => x[key] === v);
  const sagird = () => tap(db.sagirdler, "row", d.id) || tap(db.sagirdler, "ad", d.ad);
  let mesaj, yeniKod;
  switch (em) {
    case "yoxla": break;
    case "elave":
      if (db.sagirdler.some(s => s.ad.toLowerCase() === String(d.ad).toLowerCase())) return { ok: false, xeta: "Bu adda tələbə artıq var" };
      yeniKod = demoKod(db, d.ad);
      db.sagirdler.push({ row: Math.max(1, ...db.sagirdler.map(s => s.row)) + 1, uid: "u" + demoId(), ad: d.ad, qrup: d.qrup,
        istirak: 0, birinci: 0, paylasim: 0, canli: 0, kod: yeniKod, aktiv: true });
      break;
    case "xal": { const s = sagird(); if (s) { s[d.meyar]++; db.log.push([s.row, d.meyar]); } break; }
    case "geri": {
      const son = db.log.pop();
      if (!son) return { ok: false, xeta: "Geri alınacaq əməliyyat yoxdur" };
      const s = tap(db.sagirdler, "row", son[0]);
      if (s) s[son[1]] = Math.max(0, s[son[1]] - 1);
      mesaj = "Geri alındı: " + (s ? s.ad : "");
      break;
    }
    case "sil": db.sagirdler = db.sagirdler.filter(s => s.row !== d.id); break;
    case "kod_yenile": { const s = sagird(); if (s) { s.kod = demoKod(db, s.ad); s.aktiv = true; } break; }
    case "kod_aktiv": { const s = sagird(); if (s) s.aktiv = !!d.aktiv; break; }
    case "qonaq_elave": db.qonaqlar.push({ id: demoId(), ad: d.ad, kod: demoKod(db, d.ad), aktiv: true }); break;
    case "qonaq_aktiv": { const q = tap(db.qonaqlar, "id", d.id); if (q) q.aktiv = !!d.aktiv; break; }
    case "qonaq_sil": db.qonaqlar = db.qonaqlar.filter(q => q.id !== d.id); break;
    case "layihe_saxla": {
      const l = { ...d.layihe };
      if (l.id) db.layiheler = db.layiheler.map(x => x.id === l.id ? l : x); else { l.id = demoId(); db.layiheler.push(l); }
      break;
    }
    case "layihe_sil": db.layiheler = db.layiheler.filter(x => x.id !== d.id); break;
    case "albom_saxla": db.albomlar.push({ id: demoId(), ad: d.ad, tesvir: d.tesvir, tarix: bugunStr(), sekiller: [] }); break;
    case "albom_sil": db.albomlar = db.albomlar.filter(x => x.id !== d.id); break;
    case "sekil_yukle": {
      const a = tap(db.albomlar, "id", d.albom);
      if (a) a.sekiller.push({ id: demoId(), fayl: "data:image/jpeg;base64," + d.data, basliq: d.basliq });
      break;
    }
    case "sekil_sil": db.albomlar.forEach(a => a.sekiller = a.sekiller.filter(s => s.id !== d.id)); break;
    case "gundelik_saxla": {
      const g = { ...d.gundelik };
      if (g.id) db.gundelik = db.gundelik.map(x => x.id === g.id ? g : x); else { g.id = demoId(); db.gundelik.push(g); }
      break;
    }
    case "gundelik_sil": db.gundelik = db.gundelik.filter(x => x.id !== d.id); break;
    case "qeyd_sil": db.qeydler = db.qeydler.filter(x => x.id !== d.id); break;
    case "statistika_saxla": db.statistika = d.statistika; break;
    default: return { ok: false, xeta: "Naməlum əməliyyat" };
  }
  saxla();
  const c = demoHamisi(db, null);
  if (mesaj) c.mesaj = mesaj;
  if (yeniKod) c.yeniKod = yeniKod;
  return c;
}

// Brauzer yaddaşı (işləməsə səssizcə keç)
function yaddasOxu(acar, def) {
  try { const v = localStorage.getItem(acar); return v ? JSON.parse(v) : def; } catch (e) { return def; }
}
function yaddasYaz(acar, deyer) {
  try { localStorage.setItem(acar, JSON.stringify(deyer)); } catch (e) {}
}
