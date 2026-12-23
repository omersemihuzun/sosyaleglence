/**
 * Sponsorlu alan yardımcıları. Saf fonksiyonlar: hem sayfalar hem `scripts/reklam.ts` (Node, derleyicisiz)
 * kullanır; bu yüzden bu dosyada çalışma zamanı import'u yoktur.
 */

export type SponsorYeri = "hediye-rehberi" | "test";

export type Sponsor = {
  yer: SponsorYeri;
  /** Hediye rehberinin ya da testin slug'ı */
  hedef: string;
  marka: string;
  /** Kısa tanıtım metni (tek cümle) */
  metin: string;
  /** https ile başlayan marka bağlantısı; rel="sponsored noopener" ile basılır */
  baglanti: string;
  /** YYYY-MM-DD */
  baslangic: string;
  /** YYYY-MM-DD (bu gün dahil) */
  bitis: string;
};

const TARIH = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Bir yer ve hedef için listedeki ilk sponsor; yoksa undefined. Tarihe bakmaz (bkz. src/content/sponsorlar.ts). */
export function sponsorBul(liste: readonly Sponsor[], yer: SponsorYeri, hedef: string): Sponsor | undefined {
  return liste.find((s) => s.yer === yer && s.hedef === hedef);
}

/** Kaydın biçim sorunları (boşsa kayıt geçerli): tarih biçimi/sırası, https bağlantı, boş alanlar. */
export function sponsorSorunlari(s: Sponsor): string[] {
  const sorunlar: string[] = [];
  if (!s.marka.trim()) sorunlar.push("marka boş");
  if (!s.metin.trim()) sorunlar.push("metin boş");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.hedef)) sorunlar.push("hedef slug geçersiz");
  if (!TARIH.test(s.baslangic)) sorunlar.push("başlangıç tarihi YYYY-MM-DD olmalı");
  if (!TARIH.test(s.bitis)) sorunlar.push("bitiş tarihi YYYY-MM-DD olmalı");
  else if (TARIH.test(s.baslangic) && s.bitis < s.baslangic) sorunlar.push("bitiş başlangıçtan önce");
  try {
    const u = new URL(s.baglanti);
    if (u.protocol !== "https:" || u.username || u.password) sorunlar.push("bağlantı https olmalı");
  } catch {
    sorunlar.push("bağlantı geçersiz");
  }
  return sorunlar;
}

type SureDurumu = { sponsor: Sponsor; durum: "bitti" | "yakinda" | "baslamadi" };

/**
 * `bugun` (YYYY-MM-DD) itibarıyla dikkat isteyen kayıtlar: süresi dolmuş, `uyariGun` gün içinde bitecek ya da
 * henüz başlamamış (listede olduğu için zaten gösteriliyor). YYYY-MM-DD dizgileri sözlük sırasıyla karşılaştırılır.
 */
export function sureKontrolu(liste: readonly Sponsor[], bugun: string, uyariGun = 7): SureDurumu[] {
  const sinir = gunEkle(bugun, uyariGun);
  const sonuc: SureDurumu[] = [];
  for (const s of liste) {
    if (s.bitis < bugun) sonuc.push({ sponsor: s, durum: "bitti" });
    else if (s.bitis <= sinir) sonuc.push({ sponsor: s, durum: "yakinda" });
    else if (s.baslangic > bugun) sonuc.push({ sponsor: s, durum: "baslamadi" });
  }
  return sonuc;
}

/** "2026-12-30" + 3 -> "2027-01-02" (UTC üzerinden; saat dilimi kaymaz) */
export function gunEkle(tarih: string, gun: number): string {
  const [y, m, d] = tarih.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + gun)).toISOString().slice(0, 10);
}

/** İstanbul saatine göre bugünün tarihi (YYYY-MM-DD) */
export function istanbulBugun(simdi: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(simdi);
}
