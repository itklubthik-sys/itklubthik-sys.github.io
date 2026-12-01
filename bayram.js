// =============================================================
//  BAYRAM BƏZƏKLƏRİ
//  Sayt tarixə baxır və uyğun bayramın bəzəklərini avtomatik açır.
//  Test üçün: linkin sonuna ?tarix=2026-12-25 yaz.
// =============================================================

// Hər tema üçün bəzək dəsti
const TEMALAR = {
  yeniil: {
    girlyanda: "isiq",
    hissecik: ["❄", "❅", "❆", "•", "●"],
    asma: ["top", "top", "ulduz", "top", "top", "🔔", "top"],
    stiker: "🎄",
    kunc: "agac"
  },
  novruz: {
    girlyanda: "bayraq", renkler: ["#3f9b3a", "#f2b705", "#e2711d", "#d94141"],
    hissecik: ["🌸", "🍃", "🌼"],
    asma: ["🌱", "🥚", "🔥", "🌷", "🥚", "🌱"],
    stiker: "🌱",
    kunc: "novruz"
  },
  dini: {
    girlyanda: "emoji", emoji: ["🌙", "⭐", "🏮", "⭐"],
    hissecik: ["✨", "⭐", "✦"],
    asma: ["🏮", "🌙", "⭐", "🏮", "🌙"],
    stiker: "🌙",
    kunc: "hilal"
  },
  milli: {
    girlyanda: "bayraq", renkler: ["#0092bc", "#e4002b", "#00af66"],
    hissecik: ["konfeti"],
    asma: ["🇦🇿", "⭐", "🇦🇿", "⭐", "🇦🇿"],
    stiker: "🇦🇿",
    kunc: "bayraq"
  },
  qadin: {
    girlyanda: "emoji", emoji: ["🌷", "🌸", "🌹", "🌼"],
    hissecik: ["🌸", "🌷", "💐"],
    asma: ["🌷", "🌸", "💐", "🌹", "🌷"],
    stiker: "🌷",
    kunc: "gul"
  },
  bilik: {
    girlyanda: "bayraq", renkler: ["#2e63b0", "#f2b705", "#14a39a", "#d94141"],
    hissecik: ["📚", "✏️", "📐"],
    asma: ["📚", "✏️", "🎒", "📐", "🔔"],
    stiker: "📚",
    kunc: "mekteb"
  },
  it: {
    girlyanda: "isiq",
    hissecik: ["0", "1", "{", "}", "</>"],
    asma: ["💻", "⌨️", "🖱️", "💾", "🤖"],
    stiker: "💻",
    kunc: "kod"
  }
};

function bugununTarixi() {
  const param = new URLSearchParams(location.search).get("tarix");
  const d = param ? new Date(param + "T12:00:00") : new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function bayramiTap() {
  const bugun = bugununTarixi();
  const GUN = 86400000;
  let secilen = null;
  BAYRAMLAR.forEach(b => {
    const h = b.tarix.split("-").map(Number);
    const namizedler = h.length === 3
      ? [new Date(h[0], h[1] - 1, h[2])]
      : [-1, 0, 1].map(f => new Date(bugun.getFullYear() + f, h[0] - 1, h[1]));
    namizedler.forEach(bas => {
      const qalan = Math.round((bas - bugun) / GUN);
      const icinde = qalan <= 0 && -qalan < (b.gunler || 1);
      const pencere = b.nov === "bayram" ? 30 : 3;
      if (!icinde && !(qalan > 0 && qalan <= pencere)) return;
      const xal = icinde ? -1000 : qalan;
      if (!secilen || xal < secilen.xal) secilen = { ...b, qalan, icinde, xal };
    });
  });
  return secilen;
}

// ---------- Bəzək hissələri ----------
function girlyandaQur(t) {
  const el = document.getElementById("girlyanda");
  const say = Math.ceil(window.innerWidth / 46) + 2;
  let html = "";
  for (let i = 0; i < say; i++) {
    if (t.girlyanda === "isiq") {
      html += `<i class="bulb b${i % 5}" style="animation-delay:${(i % 5) * 0.3}s"></i>`;
    } else if (t.girlyanda === "bayraq") {
      html += `<i class="flag" style="--c:${t.renkler[i % t.renkler.length]}"></i>`;
    } else {
      html += `<i class="emo" style="animation-delay:${(i % 4) * 0.4}s">${t.emoji[i % t.emoji.length]}</i>`;
    }
  }
  el.className = "garland on g-" + t.girlyanda;
  el.innerHTML = html;
}

function hisseciklerQur(t) {
  const el = document.getElementById("hissecikler");
  const az = window.innerWidth < 700;
  const say = az ? 22 : 45;
  let html = "";
  for (let i = 0; i < say; i++) {
    const s = t.hissecik[i % t.hissecik.length];
    const sol = Math.random() * 100;
    const muddet = 9 + Math.random() * 12;
    const gecikme = -Math.random() * 20;
    const olcu = 10 + Math.random() * 16;
    const sallanma = (Math.random() * 60 - 30).toFixed(0);
    const stil = `left:${sol}%;animation-duration:${muddet}s;animation-delay:${gecikme}s;--x:${sallanma}px;`;
    if (s === "konfeti") {
      const renk = ["#0092bc", "#e4002b", "#00af66", "#f2b705"][i % 4];
      html += `<i class="confetti" style="${stil}background:${renk}"></i>`;
    } else if (s === "●") {
      // qar topası
      const r = 8 + Math.random() * 10;
      html += `<i class="snowball" style="${stil}width:${r}px;height:${r}px"></i>`;
    } else {
      html += `<i class="p" style="${stil}font-size:${olcu}px;opacity:${0.5 + Math.random() * 0.5}">${s}</i>`;
    }
  }
  el.innerHTML = html;
}

function asmalarQur(t) {
  const el = document.getElementById("asmalar");
  if (!el) return;
  const renkler = ["#d62839", "#f2b705", "#2e63b0", "#14a39a", "#c0c6d4", "#8e44ad"];
  const n = t.asma.length;
  el.innerHTML = t.asma.map((a, i) => {
    // kənarlarda uzun, ortada qısa (loqonu örtməsin)
    const yer = i < n / 2 ? 3 + i * 9 : 97 - (n - 1 - i) * 9;
    const uzunluq = 30 + ((i * 37) % 70);
    let bezek;
    if (a === "top") bezek = `<b class="bauble" style="--c:${renkler[i % renkler.length]}"></b>`;
    else if (a === "ulduz") bezek = `<b class="star-orn">★</b>`;
    else bezek = `<b class="emo-orn">${a}</b>`;
    return `<span class="hanger" style="left:${yer}%;--l:${uzunluq}px;animation-delay:${-i * 0.7}s">${bezek}</span>`;
  }).join("");
}

function kuncQur(t) {
  const el = document.getElementById("bayram-kunc");
  const SAHNE = {
    agac: `
      <svg viewBox="0 0 160 200" class="tree">
        <polygon points="80,18 128,90 32,90" fill="#1f7a4d"/>
        <polygon points="80,48 140,130 20,130" fill="#22894f"/>
        <polygon points="80,82 152,172 8,172" fill="#1f7a4d"/>
        <rect x="70" y="172" width="20" height="20" fill="#7a4a24"/>
        <path d="M44 84 Q80 100 116 84 M32 124 Q80 142 128 124 M22 164 Q80 182 138 164" stroke="#f2b705" stroke-width="3" fill="none"/>
        <g class="lights">
          <circle cx="62" cy="72" r="5" fill="#d62839"/><circle cx="96" cy="66" r="5" fill="#2e63b0"/>
          <circle cx="50" cy="112" r="5" fill="#f2b705"/><circle cx="82" cy="118" r="5" fill="#d62839"/><circle cx="112" cy="108" r="5" fill="#14a39a"/>
          <circle cx="38" cy="154" r="5" fill="#2e63b0"/><circle cx="70" cy="160" r="5" fill="#f2b705"/><circle cx="104" cy="158" r="5" fill="#d62839"/><circle cx="130" cy="150" r="5" fill="#f2b705"/>
        </g>
        <polygon class="tree-star" points="80,2 85,14 98,14 88,22 92,34 80,27 68,34 72,22 62,14 75,14" fill="#f2b705"/>
      </svg>
      <div class="gifts"><span>🎁</span><span>🎁</span><span>⛄</span></div>`,
    novruz: `<div class="scene"><span class="big">🌱</span><span class="fire">🔥</span><span>🥚</span></div>`,
    hilal: `<div class="scene"><span class="big moon">🌙</span><span>🏮</span><span>✨</span></div>`,
    bayraq: `
      <svg viewBox="0 0 150 100" class="az-flag">
        <rect width="150" height="33.4" fill="#0092bc"/><rect y="33.3" width="150" height="33.4" fill="#e4002b"/><rect y="66.6" width="150" height="33.4" fill="#00af66"/>
        <circle cx="70" cy="50" r="12" fill="#fff"/><circle cx="73" cy="50" r="10" fill="#e4002b"/>
        <polygon fill="#fff" points="84,42 85.9,46.9 91.2,46.6 87.1,49.9 89.1,54.8 84.8,51.9 80.5,54.8 81.9,49.9 77.8,46.6 83.1,46.9"/>
      </svg>`,
    gul: `<div class="scene"><span class="big">💐</span><span>🌷</span></div>`,
    mekteb: `<div class="scene"><span class="big">🎒</span><span>📚</span><span>🔔</span></div>`,
    kod: `<div class="scene code-scene"><span class="big">💻</span><code>&lt;/&gt;</code></div>`
  };
  el.innerHTML = SAHNE[t.kunc] || "";
  el.classList.add("on");
}

function bayramiGoster() {
  const b = bayramiTap();
  if (!b) return;
  const t = TEMALAR[b.tema] || TEMALAR.it;

  // Zolaq
  const zolaq = document.getElementById("bayram");
  const mesaj = b.icinde
    ? `<strong>${tehlukesiz(b.tebrik)}</strong>`
    : (b.qalan === 1
        ? `<strong>Sabah — ${tehlukesiz(b.ad)}!</strong> <span class="hide-sm">Bayram ərəfəniz mübarək!</span>`
        : `<strong>${tehlukesiz(b.ad)}</strong> — <span class="countdown">${b.qalan}</span> gün qaldı! <span class="hide-sm">Bayram ərəfəniz mübarək!</span>`);
  zolaq.innerHTML = `<span class="holiday-icon">${b.ikon}</span> ${mesaj} <span class="holiday-icon">${b.ikon}</span>`;
  zolaq.hidden = false;

  document.body.classList.add("bayram", "tema-" + b.tema);
  document.body.style.setProperty("--stiker", `"${t.stiker}"`);

  girlyandaQur(t);
  hisseciklerQur(t);
  asmalarQur(t);
  kuncQur(t);
}
