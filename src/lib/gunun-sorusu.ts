/**
 * Günün sorusu: tarih → soru eşlemesi ve günlük seri (streak) hesabı. Saf fonksiyonlar; zaman dışarıdan verilir.
 *
 * Gün dönümü İstanbul saatine göredir. Türkiye 2016'dan beri yıl boyu UTC+3 kullanır (yaz saati yok),
 * bu yüzden sabit bir kaydırma yeterli; Intl'e ya da tarayıcının saat dilimine bağlı değildir.
 */

const GUN_MS = 86_400_000;
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

export const GUNUN_SORUSU_TITLE = "Günün Sorusu: Her Gün Yeni Bir İkilem";
export const GUNUN_SORUSU_DESC =
  "Her gün yeni bir Bunu mu O mu sorusu: birini seç, herkesin oy dağılımını gör, her gün oy vererek serini büyüt.";

/** İstanbul takvimine göre gün numarası (1970-01-01 İstanbul = 0). */
export function istanbulGunu(ms: number): number {
  return Math.floor((ms + ISTANBUL_OFFSET_MS) / GUN_MS);
}

/** İstanbul'da bir sonraki gece yarısına (yeni soruya) kalan milisaniye. */
export function yeniSoruyaKalanMs(ms: number): number {
  const gecen = (((ms + ISTANBUL_OFFSET_MS) % GUN_MS) + GUN_MS) % GUN_MS;
  return GUN_MS - gecen;
}

/** Kalan süreyi "SS:DD:ss" biçiminde yazar. */
export function sureYaz(ms: number): string {
  const toplam = Math.max(0, Math.floor(ms / 1000));
  const s = Math.floor(toplam / 3600);
  const d = Math.floor((toplam % 3600) / 60);
  const sn = toplam % 60;
  return [s, d, sn].map((n) => String(n).padStart(2, "0")).join(":");
}

/** Sabit tohumlu sözde rastgele üreteç (mulberry32): her ortamda aynı sırayı verir. */
function uretec(tohum: number) {
  let t = tohum >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** 0..n-1 sayılarının sabit tohumla karıştırılmış sırası (Fisher–Yates). */
export function karisikSira(n: number, tohum = 20261222): number[] {
  const sira = Array.from({ length: n }, (_, i) => i);
  const rnd = uretec(tohum);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [sira[i], sira[j]] = [sira[j], sira[i]];
  }
  return sira;
}

/**
 * Gün numarasından soru indeksi: karıştırılmış sabit sıra gün gün dolaşılır, n günde her soru tam bir kez gelir.
 * Ardışık günlerde aynı soru gelmez (n > 1 iken).
 */
export function gununSorusuIndeksi(gun: number, n: number): number {
  if (n <= 0) throw new RangeError("Soru listesi boş");
  const sira = karisikSira(n);
  return sira[((gun % n) + n) % n];
}

/** Günlük seri: son katılım günü (İstanbul gün numarası) ve art arda kaç gün katılındığı. */
type Seri = { gun: number; uzunluk: number };

/** localStorage'dan gelen ham değeri doğrular; bozuk ya da eski biçimse null. */
export function seriOku(raw: string | null): Seri | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v !== "object" || v === null) return null;
    const { gun, uzunluk } = v as Record<string, unknown>;
    if (!Number.isInteger(gun) || !Number.isInteger(uzunluk) || (uzunluk as number) < 1) return null;
    return { gun: gun as number, uzunluk: uzunluk as number };
  } catch {
    return null;
  }
}

/**
 * Bugün oy verildiğinde seriyi günceller: aynı gün ikinci oy seriyi değiştirmez, dün katıldıysa +1,
 * arada gün atlandıysa (ya da saat geri alındıysa) seri 1'den yeniden başlar.
 */
export function seriGuncelle(onceki: Seri | null, bugun: number): Seri {
  if (onceki && onceki.gun === bugun) return onceki;
  if (onceki && onceki.gun === bugun - 1) return { gun: bugun, uzunluk: onceki.uzunluk + 1 };
  return { gun: bugun, uzunluk: 1 };
}

/** Bugün gösterilecek seri uzunluğu: bugün ya da dün katılındıysa sürüyor, yoksa kopmuş (0). */
export function gecerliSeri(seri: Seri | null, bugun: number): number {
  if (!seri) return 0;
  return seri.gun === bugun || seri.gun === bugun - 1 ? seri.uzunluk : 0;
}
