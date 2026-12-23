/**
 * Bülten bağlantılarının imzalı belirteçleri (HMAC-SHA256, Web Crypto). Saf modül: anahtar dışarıdan verilir,
 * ortam değişkeni okumaz; hem API uçlarında hem gönderim betiğinde çalışır.
 *
 * Belirteç e-posta adresini içermez: yalnızca amacı ("onay" / "cik"), abonenin anahtarlı özetini (aboneKimligi),
 * onay için tek kullanımlık rastgele değeri ve son geçerlilik zamanını taşır. Bağlantı bir kayda ya da başkasının
 * eline geçse bile adres okunamaz; imza anahtarı olmadan değiştirilemez ya da üretilemez.
 *
 * Biçim: base64url(JSON yük) "." base64url(imza)
 */

type TokenAmaci = "onay" | "cik";

type TokenYuku = {
  /** amaç: bir amaçla imzalanan belirteç ötekinde geçmez */
  a: TokenAmaci;
  /** abone kimliği (aboneKimligi çıktısı) */
  i: string;
  /** tek kullanımlık rastgele değer (onay belirtecinde) */
  n?: string;
  /** son geçerlilik, Unix saniye (onay belirtecinde) */
  x?: number;
};

/** İmza alan ayrımı: aynı anahtar başka bir amaçla imzaladığı veriyle karışmasın */
const ALAN = "sosyaleglence-bulten-v1";
const TOKEN_MAKS = 512;
const TOKEN_BICIMI = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const KIMLIK = /^[a-f0-9]{32}$/;
const NONCE = /^[a-f0-9]{16,64}$/;

const metin = new TextEncoder();

function b64url(bayt: Uint8Array): string {
  let s = "";
  for (const b of bayt) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlCoz(s: string): Uint8Array<ArrayBuffer> | null {
  try {
    const ham = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const bayt = new Uint8Array(ham.length);
    for (let i = 0; i < ham.length; i++) bayt[i] = ham.charCodeAt(i);
    return bayt;
  } catch {
    return null;
  }
}

function anahtar(gizli: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", metin.encode(gizli), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

const hex = (bayt: Uint8Array) => Array.from(bayt, (x) => x.toString(16).padStart(2, "0")).join("");

/** Rastgele onaltılık değer (tek kullanımlık onay değeri için) */
export function rastgeleHex(bayt = 12): string {
  return hex(crypto.getRandomValues(new Uint8Array(bayt)));
}

/**
 * Abonenin kalıcı, adresten türetilen ama adresi açığa çıkarmayan kimliği: HMAC(gizli, "abone:" + e-posta) ilk
 * 128 biti. Redis anahtarlarında ve bağlantılarda adres yerine bu kullanılır.
 */
export async function aboneKimligi(gizli: string, eposta: string): Promise<string> {
  const imza = await crypto.subtle.sign("HMAC", await anahtar(gizli), metin.encode(`${ALAN}:abone:${eposta}`));
  return hex(new Uint8Array(imza).slice(0, 16));
}

export async function tokenImzala(gizli: string, yuk: TokenYuku): Promise<string> {
  const govde = b64url(metin.encode(JSON.stringify(yuk)));
  const imza = await crypto.subtle.sign("HMAC", await anahtar(gizli), metin.encode(`${ALAN}:${govde}`));
  return `${govde}.${b64url(new Uint8Array(imza))}`;
}

/**
 * Belirteci doğrular: biçim, imza (sabit zamanlı karşılaştırma: crypto.subtle.verify), amaç, kimlik biçimi ve
 * varsa süre. Herhangi biri tutmazsa null; neden ayrıntısı bilerek verilmez.
 */
export async function tokenDogrula(
  gizli: string,
  token: unknown,
  amac: TokenAmaci,
  simdiMs = Date.now(),
): Promise<TokenYuku | null> {
  if (typeof token !== "string" || token.length > TOKEN_MAKS || !TOKEN_BICIMI.test(token)) return null;
  const [govde, imzaMetni] = token.split(".");
  const imza = b64urlCoz(imzaMetni);
  if (!imza || imza.length !== 32) return null;
  const gecerli = await crypto.subtle.verify("HMAC", await anahtar(gizli), imza, metin.encode(`${ALAN}:${govde}`));
  if (!gecerli) return null;
  const ham = b64urlCoz(govde);
  if (!ham) return null;
  let yuk: unknown;
  try {
    yuk = JSON.parse(new TextDecoder().decode(ham));
  } catch {
    return null;
  }
  if (typeof yuk !== "object" || yuk === null) return null;
  const { a, i, n, x } = yuk as Record<string, unknown>;
  if (a !== amac || typeof i !== "string" || !KIMLIK.test(i)) return null;
  if (n !== undefined && (typeof n !== "string" || !NONCE.test(n))) return null;
  if (x !== undefined && (typeof x !== "number" || !Number.isFinite(x) || x * 1000 < simdiMs)) return null;
  // Onay belirteci her zaman süreli ve tek kullanımlıktır: süresi ya da tek kullanımlık değeri yoksa geçersiz
  if (amac === "onay" && (x === undefined || n === undefined)) return null;
  return { a: amac, i, ...(n === undefined ? {} : { n }), ...(x === undefined ? {} : { x }) };
}
