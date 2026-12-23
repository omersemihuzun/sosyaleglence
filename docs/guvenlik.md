# Güvenlik

Son denetim: 22 Aralık 2026 (API ve platform katmanı). Site hesap, giriş ya da ödeme içermez; korunan şeyler veritabanındaki sayaçlar,
karşılaştırma oturumları (isim + skor, 30 gün) ve sunucu maliyetidir.

## Katmanlar

| Konu                             | Önlem                                                                                                                                                                                                                                     | Nerede                                                  |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| XSS                              | React her metni kaçırır. JSON-LD `toJsonLd` ile `<` kaçırılarak basılır. Kullanıcıdan gelen tek metin karşılaştırmadaki isimdir; HTML karakterleri, kontrol/görünmez/yön değiştiren Unicode karakterler atılır, 24 karakterle sınırlıdır  | `src/lib/jsonld.ts`, `src/lib/compare.ts` (`cleanName`) |
| İçerik güvenlik politikası       | `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`. `script-src 'unsafe-inline'` bilinçli: nonce tüm sayfaları dinamik yapıp statik üretimi bozardı; dışarıdan script yüklenmez | `next.config.ts`                                        |
| Diğer başlıklar                  | HSTS (1 yıl; e-posta alt alan adları nedeniyle `includeSubDomains`/preload yok), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP                                                                        | `next.config.ts`                                        |
| İstek doğrulama                  | Her API ucu slug/id'yi beyaz listeden, cevapları soru/şık sayısından, skorları biçimden doğrular. Gövde boyutu önce `Content-Length` başlığından, sonra okunan metinden sınırlanır                                                        | `src/app/api/**`, `src/lib/server/redis.ts`             |
| Hız sınırı (IP başına, dakikada) | Yazma 40 · karşılaştırma okuma 30 · yeni görsel üretimi 30. IP Vercel'in yazdığı `x-real-ip`/`x-forwarded-for` başlığından, Redis'e özeti yazılır. Redis yoksa/hatada serbest                                                             | `allowWrite`, `allow`                                   |
| Karşılaştırma linkleri           | Kod 64 bit rastgele (`crypto.getRandomValues`), tahmin edilemez; okuma hız sınırlı. İkinci kişi atomik kilitle bir kez yazar (yarış durumunda üstüne yazma yok)                                                                           | `src/lib/compare.ts`, `src/app/api/cift/**`             |
| Sayaç bütünlüğü                  | Oy değiştirme sayacı sıfırın altına indiremez. Test/turnuva sonuçları aynı tarayıcıdan 10 dakikada bir sayılır (yenileyerek şişirme)                                                                                                      | `src/app/api/anket`, `src/lib/client/stats.ts`          |
| Görsel uçları                    | Sorgu 256 karakterle sınırlı, sonuçlar CDN'de 1 yıl önbellekte; önbellek dışı üretim hız sınırlı                                                                                                                                          | `src/app/api/_lib/guard.ts`                             |
| Sırlar                           | Veritabanı anahtarları sadece Vercel ortam değişkenlerinde; `.env*` ve `.vercel` git dışı. Repo geçmişinde sır taraması temiz                                                                                                             | `.gitignore`                                            |
| Bağımlılıklar                    | `npm audit --omit=dev`: 0 açık. Geliştirme araçlarında (eslint'in `minimatch`'i) 8 orta seviye bulgu var; siteye dahil değil, kötü niyetli glob girdisi gerektirir                                                                        |                                                         |

Oyun hunisi ucu (`POST /api/istatistik/oyun`): `tur` (`cift`/`eleme`) ve `olay` (`basla`/`bitir`) sabit listeden,
`slug` içerik listesinden doğrulanır (`src/app/api/_lib/oyun-olay.ts`); gövde en fazla 256 bayt, yazma hız sınırı
`allowWrite`. Aynı tarayıcıdan aynı olay 10 dakikada bir gönderilir.

Öneri ucu (`POST /api/oneri`): kullanıcıdan gelen serbest metnin girdiği tek yer. Gövde en fazla 4 KB, başka siteden
gönderim reddedilir (`readJson`). Tür sabit listeden; alanlar uzunlukla sınırlı (başlık 3–80, metin 10–500, seçenek
2–60, rumuz 24). Metin `temizMetin` ile kontrol/görünmez/yön değiştiren karakterlerden ve `<>`'den arındırılır, rumuz
`cleanName`'den geçer; bağlantı/site adresi içeren metin (NFKC ile tam genişlikli harfler dahil) 400 ile reddedilir.
Bal küpü alanı (`ek`) doluysa başarılı gibi yanıt verilir, hiçbir şey yazılmaz. IP özeti başına **saatte 5** öneri
(`allow(…, "oneri", 5, "1 h")`). Öneri asla otomatik yayınlanmaz: `npm run oneriler` ile elle okunur, `--sil <id>`
ile silinir. Redis yoksa 503. Doğrulama tarayıcı ve sunucuda ortak: `src/lib/oneri.ts`.

Reklam başvuru ucu (`POST /api/reklam`): öneri ucuyla aynı desen. Gövde en fazla 8 KB, başka siteden gönderim
reddedilir. Paket `src/content/reklam-paketleri.ts` listesinden; marka 2–80, mesaj 10–1000 karakter, `temizMetin`
ile arındırılır, bağlantı içeren metin reddedilir (web sitesi ayrı alanda, yalnızca `https:`, kullanıcı adı/parola
yok, en fazla 200 karakter). E-posta zorunlu (yanıt için), en fazla 254 karakter; açık onay kutusu (`onay: true`)
olmadan kayıt yapılmaz. Bal küpü `ek`; IP özeti başına **saatte 3** başvuru. Kayıt `reklam:<id>` (TTL 180 gün),
kimlik `reklam:kuyruk` listesinde; IP saklanmaz, e-posta hiçbir log satırına yazılmaz. `npm run reklam` ile okunur,
`--sil <id>` ile silinir. Doğrulama: `src/lib/reklam-basvuru.ts`.

Sıradaki test oylaması (`GET/POST /api/oneri/oy`): aday kimliği `src/content/siradaki-testler.ts` listesinden
doğrulanır, gövde en fazla 256 bayt, IP özeti başına dakikada 10 oy; tarayıcı aday başına bir kez oy verir
(localStorage). GET sorgu parametresi kabul etmez ve 30 sn CDN'de önbelleklidir; yanıt yalnızca listedeki adayları
içerir.

## API ve platform denetimi (22 Aralık 2026)

Bulgular (önem sırasıyla) ve yapılanlar:

1. **Redis hatası 500'e dönüşüyordu.** Redis yapılandırılmış ama erişilemezken (kota, ağ, zaman aşımı) her API ucu
   yakalanmamış hatayla HTML 500 dönüyordu; hız sınırı da hata fırlattığı için **paylaşım görselleri** (`/api/kart`,
   `/api/eleme-kart`) bile üretilemiyordu. Artık tüm uçlar `redisIle()` ile sarılı: istatistikler `{ enabled: false }`
   (önbelleğe alınmaz), karşılaştırma ve tanıyor oyunları 503 JSON döner; hız sınırı hata/yavaşlıkta serbest bırakır.
2. **Zaman aşımı yoktu.** Upstash istemcisi varsayılan olarak 5 kez (~4 sn) yeniden dener ve isteği süresiz bekler.
   Şimdi istek başına 2,5 sn üst sınır (`AbortSignal.timeout`) + 2 yeniden deneme; hız sınırı 1 sn içinde yanıt
   alamazsa izin verir.
3. **Hata kayıtlarına kişisel veri sızabilirdi.** Upstash hata mesajı gönderilen komutu içerir (hız sınırı anahtarında
   IP, karşılaştırma oturumunda isimler). `src/lib/server/gunluk.ts` mesajı keser, IP ve uzun kodları maskeler. Ayrıca
   hız sınırı anahtarı artık ham IP değil, IP'nin SHA-256 özetinin ilk 16 hanesi (`ipAnahtari`): Redis'te de ham IP yok.
4. **Tip doğrulaması eksikti.** `POST /api/cift` ve `/api/cift/[kod]` gövdesinde `s` metin değilse (`{"s": 5050}`)
   `split` hatasıyla 500 dönüyordu; artık 400. Skorlar kanonik biçimde (`encodeScores`) saklanır. Tüm uçlarda gövde
   alanları `unknown` olarak alınıp tipiyle doğrulanıyor.
5. **CDN önbelleği atlatılabiliyordu.** İstatistik GET'leri (`/api/anket`, `/api/istatistik/test`, `/eleme`) hız
   sınırsız ve önbellekli; `?slug=x&_=rastgele` ile her istek Redis'e düşebiliyordu. Artık beklenmeyen sorgu
   parametresinde 400 (`tekParametre`).
6. **Başka sitelerden sayaç şişirme.** Kötü niyetli bir sayfa ziyaretçilerin tarayıcısıyla (onların IP'leriyle, hız
   sınırını dağıtarak) POST atabiliyordu. `readJson` artık `Sec-Fetch-Site: cross-site` gövdeleri reddeder (400).
7. **Gövde sınırı karakter sayıyordu ve tamamı belleğe alınıyordu.** `readJson` artık akışı bayt bayt okur, sınır
   aşılınca keser (`Content-Length`'siz chunked gövde dahil).
8. **Görsel uçlarında bilinmeyen slug da hız sınırına (Redis'e) gidiyordu.** Önce içerik kontrolü, sonra sınır;
   404'ler CDN'de 5 dk tutulur.
9. **Sonsuza büyüyen anahtar:** `s:<slug>:<sürüm>` şık sayaçları her soru değişikliğinde yeni anahtar açıyor, eskiler
   hiç silinmiyordu. Artık her yazımda 400 günlük TTL yenilenir; kullanılmayan eski sürüm kendiliğinden silinir.
   `npm run rapor` "aktif karşılaştırma" sayısına kilit anahtarlarını (`c:<kod>:b`) da katıyordu; düzeltildi.
10. **Gereksiz Redis turları:** eleme istatistiği 3 → 1 HTTP isteği (pipeline); karşılaştırma ikinci kişi ve tanıyor
    tahmini `get` + `ttl` tek turda; tanıyor sonuçları `get` + `lrange` tek turda.
11. **Başlıklar:** `Permissions-Policy`'den tarayıcılardan kaldırılmış `interest-cohort` çıkarıldı (konsol uyarısı);
    `browsing-topics` bilinçli olarak kapatılmadı (AdSense kullanır). `Cross-Origin-Opener-Policy:
same-origin-allow-popups` eklendi (paylaşım ve reklam pencereleri çalışır). 429 yanıtlarında `Retry-After: 60`.

### Anahtarlar ve ömürleri

| Anahtar                                        | İçerik                        | Ömür                                                 |
| ---------------------------------------------- | ----------------------------- | ---------------------------------------------------- |
| `c:<kod>`, `c:<kod>:b`                         | Karşılaştırma oturumu + kilit | 30 gün (kilit oturumun kalan ömrü)                   |
| `tn:<kod>`, `tn:<kod>:sonuc`                   | Tanıyor oyunu + son 20 sonuç  | 30 gün (liste oturumun kalan ömrü)                   |
| `s:<slug>:<sürüm>`                             | Şık sayaçları                 | 400 gün, her yazımda yenilenir                       |
| `p:<id>`, `t:<slug>`, `h:<slug>`, `b:*`, `o:*` | Toplam sayaçlar               | Kalıcı; alanları içerik listesiyle sınırlı (büyümez) |
| `oneri:<id>`                                   | Öneri (tür, metin, rumuz)     | 90 gün                                               |
| `oneri:kuyruk`                                 | Öneri kimlikleri (en çok 500) | 90 gün, her öneride yenilenir                        |
| `oy:siradaki`                                  | Sıradaki test oyları          | Kalıcı; alanları aday listesiyle sınırlı             |
| `rl:<ad>:<ip özeti>`                           | Hız sınırı penceresi          | Ratelimit kendisi siler (~1 dk; öneride ~1 sa)       |
| `bulten:bekle:<k>`                             | Onay bekleyen e-posta         | 48 saat (onaylanınca silinir)                        |
| `bulten:abone:<k>`, `bulten:aboneler`          | Abone: e-posta, onay zamanı   | Abonelik sürdükçe; çıkışta hemen silinir             |
| `bulten:son:<k>`                               | Doğrulama e-postası kilidi    | 15 dk                                                |

`<k>`: e-postanın `BULTEN_GIZLI` ile alınmış HMAC özeti (adres değil). Bülten ayrıntıları:
[`operasyon.md`](operasyon.md#haftalık-bülten).

### CSP ve AdSense

Google, AdSense için resmi olarak yalnızca nonce'lu **strict CSP** destekler ve alan adı listesi yayımlamaz
([AdSense CSP](https://support.google.com/adsense/answer/16283098)); nonce tüm sayfaları dinamik yapacağı için
kullanılmıyor. Canlıda çalışan liste korunarak yalnızca ekleme yapıldı: `fundingchoicesmessages.google.com` (Google
gizlilik/izin mesajı; script, connect, frame), `td.doubleclick.net` ve `*.g.doubleclick.net` (frame), `csi.gstatic.com`
(connect). Reklam alanı boş kalırsa ilk bakılacak yer tarayıcı konsolundaki CSP ihlalleridir; gerekirse geçici
`Content-Security-Policy-Report-Only` ile denenir.

### Kayıtlar

Hatalar `console.error` ile tek satır JSON: `{"seviye":"hata","olay":"api/anket","hata":"TimeoutError","mesaj":"..."}`.
Vercel → Logs'ta `seviye":"hata` ile aranır. Gövde, isim, kod, anahtar ve IP kayda girmez.

## Bilinen ve kabul edilen riskler

- Anonim sayaçlar (oy, sonuç dağılımı) hız sınırına rağmen çok sayıda IP ile şişirilebilir. Etkisi: yüzdeler.
  Önemli olursa Vercel Firewall'da `/api/*` için ek kural ya da BotID eklenebilir.
- `unsafe-inline`: dışarıdan içerik enjekte edilebilecek bir yüzey olmadığı için düşük risk.
- Google Analytics ve AdSense: CSP'ye Google alan adları (AdSense için reklam iframe'leri nedeniyle `frame-src` dahil)
  yalnızca ilgili ortam değişkeni tanımlıysa eklenir; script'ler ancak ziyaretçi o kategoriye onay verince yüklenir.
  Değişkenler yokken CSP birebir aynıdır (`src/lib/gelir-ve-sosyal.test.ts`). Ayrıntılar:
  [`gelir-ve-sosyal.md`](gelir-ve-sosyal.md).

## Kontrol listesi (her büyük değişiklikte)

1. `npm audit --omit=dev`
2. Yeni API ucu: girdi beyaz listesi (alanlar `unknown`, tipiyle doğrula), `readJson(max)`, Redis işi `redisIle()` içinde, `allowWrite`/`allow`, `json()` ile yanıt; GET önbellekliyse `tekParametre`
3. Kullanıcı metni basılıyorsa: React ile (asla `dangerouslySetInnerHTML` değil) ve temizlenmiş
4. `curl -sI https://sosyaleglence.com` ile başlıklar
