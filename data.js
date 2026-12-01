// =============================================================
//  SAYTIN ƏSAS AYARLARI
//  Tələbələr, layihələr, qalereya, gündəlik və qeydlər artıq
//  Google Cədvəldə saxlanılır və ADMIN PANELİNDƏN idarə olunur.
//  Bu faylda yalnız ümumi ayarlar və bayramlar qalıb.
// =============================================================

// ---------- GOOGLE CƏDVƏL BAĞLANTISI ----------
// Google Apps Script-i "Deploy" etdikdən sonra aldığın linki buraya yapışdır.
// Link boş qalarsa, saytda NÜMUNƏ məlumatlar göstərilir.
const API_URL = "https://script.google.com/macros/s/AKfycbwRr3EzuL7SmURdaOuJgxz1TcLrBBI2jdVj32CR3INzIIffiRiDzFuGVSgxMjDp3QJN/exec";

// ---------- KLUB HAQQINDA ----------
const KLUB = {
  ad: "İnformasiya Texnologiyaları Klubu",
  qisaAd: "İT Klubu",
  shuar: "Kodla düşün, birlikdə yüksəl!",
  haqqinda: "Biz inkişafa yönəlmiş, yaradıcı və məsuliyyətli gənclərin klubuyuq. Canlı layihələr qurur, hər gün yeni bir şey öyrənir və birlikdə yüksəlirik.",
  instagram: "https://www.instagram.com/i.tech_thik/",
  mukafat: "🎁 Dərs ilinin sonunda ilk 5 yeri tutan üzvlər mükafatlandırılacaq!"
};

// ---------- XAL QAYDALARI ----------
const XAL = {
  istirak:  1,  // Gündəlik layihədə iştirak
  birinci:  3,  // Gündəlik layihədə 1-ci yer
  paylasim: 1,  // Gündəlik paylaşım
  canli:    5   // Canlı layihədə iştirak
};

// ---------- STATİSTİKA KARTLARI (standart) ----------
// Admin paneldən dəyişdirilə bilər. avto: "uzv", "layihe", "canli", "onlayn" və ya "" (əl ilə)
const STANDART_STATISTIKA = [
  { ad: "Üzv",          avto: "uzv",    deyer: "" },
  { ad: "Layihə",       avto: "layihe", deyer: "" },
  { ad: "Canlı layihə", avto: "canli",  deyer: "" }
];

// ---------- NÜMUNƏ MƏLUMATLAR ----------
// Yalnız API_URL boş olanda göstərilir (saytı yoxlamaq üçün).
const NUMUNE = {
  // Nümunə rejimində giriş kodları: AYS-DEMO1 (Aysel), MUR-DEMO2 (Murad), QNQ-DEMO0 (qonaq)
  sagirdler: [
    { row: 2, uid: "u1", ad: "Aysel Məmmədova",  qrup: "10A", istirak: 12, birinci: 3, paylasim: 8, canli: 2, kod: "AYS-DEMO1", aktiv: true },
    { row: 3, uid: "u2", ad: "Murad Əliyev",     qrup: "11B", istirak: 14, birinci: 2, paylasim: 5, canli: 2, kod: "MUR-DEMO2", aktiv: true },
    { row: 4, uid: "u3", ad: "Nigar Həsənli",    qrup: "10B", istirak: 10, birinci: 1, paylasim: 9, canli: 1, kod: "NIG-DEMO3", aktiv: true },
    { row: 5, uid: "u4", ad: "Elvin Quliyev",    qrup: "9A",  istirak: 9,  birinci: 1, paylasim: 4, canli: 1, kod: "ELV-DEMO4", aktiv: true },
    { row: 6, uid: "u5", ad: "Leyla Rzayeva",    qrup: "11A", istirak: 8,  birinci: 0, paylasim: 6, canli: 1, kod: "LEY-DEMO5", aktiv: true },
    { row: 7, uid: "u6", ad: "Kamran İsmayılov", qrup: "10A", istirak: 7,  birinci: 0, paylasim: 3, canli: 0, kod: "KAM-DEMO6", aktiv: true },
    { row: 8, uid: "u7", ad: "Sevinc Abbasova",  qrup: "9B",  istirak: 5,  birinci: 0, paylasim: 2, canli: 0, kod: "SEV-DEMO7", aktiv: false }
  ],
  qonaqlar: [
    { id: "q1", ad: "Qonaq müəllim", kod: "QNQ-DEMO0", aktiv: true }
  ],
  layiheler: [
    { id: "a1", nov: "onlayn", ad: "Python ilə ilk oyun", tarix: "BUGUN", bas: "21:00", son: "22:00",
      qisa: "Zoom-da birlikdə sadə oyun yazırıq.",
      etrafli: "Bu layihədə Python dilində \"Rəqəmi tap\" oyununu yazacağıq.\n\nLazım olanlar:\n• Kompüter\n• Python quraşdırılmış olsun\n\nQoşulma linki görüşdən 10 dəqiqə əvvəl paylaşılacaq." },
    { id: "a2", nov: "onlayn", ad: "HTML/CSS ustad dərsi", tarix: "DUNEN", bas: "20:00", son: "21:30",
      qisa: "Sıfırdan şəxsi veb səhifə.", etrafli: "Hər iştirakçı öz vizit-kart saytını hazırladı." },
    { id: "a3", nov: "canli", ad: "Robototexnika günü", tarix: "SABAH", bas: "15:00", son: "17:00",
      qisa: "Arduino ilə işıqfor quraşdırırıq.",
      etrafli: "Yer: informatika otağı.\nHər komanda 3 nəfərdən ibarət olacaq. Avadanlıq klub tərəfindən veriləcək." },
    { id: "a4", nov: "canli", ad: "Kiber-təhlükəsizlik seminarı", tarix: "DUNEN", bas: "14:00", son: "15:00",
      qisa: "Güclü parol necə olur?", etrafli: "Seminarda parol təhlükəsizliyi və fişinq haqqında danışdıq." }
  ],
  albomlar: [
    { id: "g1", ad: "Klub görüşləri", tesvir: "Klubumuzun ilk görüşlərindən anlar.", tarix: "2026-11-30",
      sekiller: [
        { id: "s1", fayl: "images/numune1.jpg", basliq: "İlk görüş" },
        { id: "s2", fayl: "images/numune2.jpg", basliq: "Komanda işi" },
        { id: "s3", fayl: "images/numune3.jpg", basliq: "Layihə təqdimatı" }
      ] }
  ],
  gundelik: [
    { id: "d1", tarix: "2026-12-01", movzu: "JavaScript-də dəyişənlər",
      tesvir: "let, const və var arasındakı fərqləri öyrənirik.",
      suallar: [
        { sual: "const ilə elan olunmuş dəyişənin dəyərini dəyişmək olarmı?", cavab: "Xeyr. const dəyişəninə yeni dəyər mənimsətmək olmaz." },
        { sual: "let və var arasında əsas fərq nədir?", cavab: "let blok daxilində ({ } içində) işləyir, var isə bütün funksiya daxilində." }
      ] },
    { id: "d2", tarix: "2026-11-30", movzu: "HTML əsasları", tesvir: "Veb səhifənin skeleti: teqlər və atributlar.",
      suallar: [ { sual: "Ən böyük başlıq hansı teqlə yazılır?", cavab: "<h1>" } ] }
  ],
  qeydler: [
    { id: "q1", vaxt: "08:15", gun: "BUGUN", ad: "Aysel Məmmədova", metn: "Bu gün saat 21:00-da onlayn layihə var, unutmayın! 💻",
      reaksiyalar: { "👍": ["u2", "u3", "u4", "u5", "u6"], "🔥": ["u2", "u3"] }, sahib: "u1" },
    { id: "q2", vaxt: "07:50", gun: "BUGUN", ad: "Murad Əliyev", metn: "Dünənki tapşırığı kim bitirib? Kömək lazımdır 😅",
      reaksiyalar: { "😂": ["u1", "u3", "u5"] }, sahib: "u2" }
  ],
  statistika: null
};

// ---------- BAYRAMLAR VƏ ƏLAMƏTDAR GÜNLƏR ----------
// nov: "bayram" -> 1 ay qabaqdan görünür, "gun" -> 3 gün qabaqdan görünür
// tarix: hər il təkrarlanırsa "AY-GÜN" (məs. "03-08"),
//        tarixi hər il dəyişirsə "İL-AY-GÜN" (məs. "2027-03-09")
// gunler: bayram neçə gün davam edir
// tema: yeniil, novruz, dini, milli, qadin, bilik, it
const BAYRAMLAR = [
  { ad: "Yeni il", tarix: "12-31", gunler: 3, nov: "bayram", tema: "yeniil", ikon: "🎄",
    tebrik: "Həmrəylik Günü və Yeni iliniz mübarək!" },
  { ad: "Novruz bayramı", tarix: "03-20", gunler: 5, nov: "bayram", tema: "novruz", ikon: "🔥",
    tebrik: "Novruz bayramınız mübarək!" },

  // Ramazan və Qurban: hər il tarixləri dəyişir, yeni ilin tarixlərini əlavə et
  { ad: "Ramazan bayramı", tarix: "2027-03-09", gunler: 2, nov: "bayram", tema: "dini", ikon: "🌙",
    tebrik: "Ramazan bayramınız mübarək!" },
  { ad: "Qurban bayramı", tarix: "2027-05-16", gunler: 2, nov: "bayram", tema: "dini", ikon: "🌙",
    tebrik: "Qurban bayramınız mübarək!" },

  { ad: "Qadınlar günü", tarix: "03-08", gunler: 1, nov: "gun", tema: "qadin", ikon: "🌷",
    tebrik: "8 Mart — Beynəlxalq Qadınlar Günü mübarək!" },
  { ad: "Qələbə günü", tarix: "05-09", gunler: 1, nov: "gun", tema: "milli", ikon: "🕊️",
    tebrik: "9 May — Faşizm üzərində Qələbə Günü mübarək!" },
  { ad: "Müstəqillik Günü", tarix: "05-28", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "28 May — Müstəqillik Günü mübarək!" },
  { ad: "Milli Qurtuluş Günü", tarix: "06-15", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "15 İyun — Milli Qurtuluş Günü mübarək!" },
  { ad: "Silahlı Qüvvələr Günü", tarix: "06-26", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "26 İyun — Silahlı Qüvvələr Günü mübarək!" },
  { ad: "Bilik Günü", tarix: "09-01", gunler: 1, nov: "gun", tema: "bilik", ikon: "📚",
    tebrik: "1 Sentyabr — Bilik Günü mübarək! Yeni dərs ilində uğurlar!" },
  { ad: "Proqramçılar Günü", tarix: "09-13", gunler: 1, nov: "gun", tema: "it", ikon: "💻",
    tebrik: "İlin 256-cı günü — Proqramçılar Günü mübarək!" },
  { ad: "Müstəqilliyin Bərpası Günü", tarix: "10-18", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "18 Oktyabr — Müstəqilliyin Bərpası Günü mübarək!" },
  { ad: "Zəfər Günü", tarix: "11-08", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "8 Noyabr — Zəfər Günü mübarək!" },
  { ad: "Dövlət Bayrağı Günü", tarix: "11-09", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "9 Noyabr — Dövlət Bayrağı Günü mübarək!" },
  { ad: "Konstitusiya Günü", tarix: "11-12", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "12 Noyabr — Konstitusiya Günü mübarək!" },
  { ad: "Milli Dirçəliş Günü", tarix: "11-17", gunler: 1, nov: "gun", tema: "milli", ikon: "🇦🇿",
    tebrik: "17 Noyabr — Milli Dirçəliş Günü mübarək!" }
];
