# Operasyon rehberi

## Yerel geliştirme

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # birim + içerik bütünlüğü testleri (vitest)
npm run kalibre      # test sonuç profillerini kalibre eder
npm run build        # production build
```

Node 24 kullanılır (CI ile aynı sürüm).

## Ortam değişkenleri

| Değişken                 | Zorunlu | Açıklama                                                                                                                                                                |
| ------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Hayır   | Kanonik adres. Varsayılan `https://sosyaleglence.com`. Sitemap, canonical ve paylaşım linkleri bunu kullanır. Önizleme ortamında kendi adresini vermek istersen ayarla. |
| `NEXT_PUBLIC_AMAZON_TAG` | Hayır   | Amazon Associates takip etiketi (ör. `sosyaleglence-21`). Tanımlıysa tüm Amazon linklerine `tag=` eklenir.                                                              |

Reklam (AdSense), Google Analytics, Trendyol/Hepsiburada affiliate ve sosyal medya değişkenlerinin tam listesi ve
hesap açınca yapılacaklar: [`gelir-ve-sosyal.md`](gelir-ve-sosyal.md). Hepsi isteğe bağlıdır; tanımlı değilken site
çıktısı ve CSP değişmez.

`NEXT_PUBLIC_` ile başlayanlar tarayıcıya gömülür; buraya gizli bilgi konmaz. Değişken değişince yeniden build gerekir.

Vercel'de: Project → Settings → Environment Variables, ya da `vercel env add NEXT_PUBLIC_AMAZON_TAG production`.

Haftalık bülten değişkenleri (`RESEND_API_KEY`, `BULTEN_GONDEREN`, `BULTEN_GIZLI`, `NEXT_PUBLIC_BULTEN_ACIK`):
[Haftalık bülten](#haftalık-bülten).

## Deploy (Vercel)

1. `vercel link` ile projeyi bağla (bir kez).
2. Önizleme: `vercel deploy`. Production: `vercel deploy --prod`.
3. Git bağlıysa her push otomatik önizleme, ana dala merge production deploy üretir.
4. Alan adı: Vercel → Domains'e `sosyaleglence.com` ve `www.sosyaleglence.com` ekle, DNS kayıtlarını Vercel'in verdiği değerlere göre güncelle. Eski WordPress hostingindeki kayıtları ancak yeni site doğrulandıktan sonra kaldır.

Deploy sonrası kontrol listesi:

- `/`, `/testler`, `/eleme`, `/hediye` 200 dönüyor mu?
- `/quizmaker` ve `/hediye-önerileri` kalıcı yönlendirme yapıyor mu?
- Bir testi bitirip "Story kartını paylaş" ile görselin indiğini doğrula.
- `/sitemap.xml` ve `/robots.txt` açılıyor mu? Google Search Console'a sitemap'i gönder.
- `/api/saglik` 200 ve `surum` yeni commit'in SHA'sı mı?

Geri alma: Vercel → Deployments → önceki deploy → "Promote to Production" (ya da `vercel rollback`).

## Sağlık kontrolü

`GET /api/saglik` her istekte çalışır (`Cache-Control: no-store`) ve şunu döner:

```json
{ "durum": "iyi", "surum": "173c226abcde", "ortam": "production", "redis": { "durum": "calisiyor", "ms": 12 } }
```

- `surum`: `VERCEL_GIT_COMMIT_SHA`'nın ilk 12 hanesi (Vercel otomatik yazar; yerelde `bilinmiyor`). Hangi commit'in
  canlıda olduğunu deploy sonrası doğrulamak için.
- `ortam`: `VERCEL_ENV` (`production` / `preview` / `development`), yoksa `yerel`.
- `redis.durum`: `calisiyor` (PING başarılı, `ms` gecikme) · `yapilandirilmamis` (değişken yok; site çalışır,
  istatistik ve kişiye özel oyunlar kapalı) · `hata` (yapılandırılmış ama erişilemiyor).
- HTTP **200**: sağlıklı. **503**: Redis yapılandırılmış ama erişilemiyor (karşılaştırma ve "Beni ne kadar
  tanıyorsun" çalışmaz, testler ve sayfalar çalışır). Uptime izleyicisi bu koda göre alarm verebilir.
- PING sonucu aynı sunucu örneğinde 10 sn önbellekte tutulur; sık izleme Redis'e yük bindirmez.
- Sır, bağlantı adresi ya da başka ortam değişkeni dönmez.

```bash
curl -s https://sosyaleglence.com/api/saglik
```

## Redis (Upstash) ve hata davranışı

`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (ya da Vercel KV adlarıyla `KV_REST_API_URL` /
`KV_REST_API_TOKEN`) Vercel Marketplace entegrasyonuyla otomatik gelir. Yoksa site Redis'siz çalışır.

- Her Redis isteği en fazla 2,5 sn sürer (2 yeniden deneme dahil). Hız sınırı 1 sn içinde yanıt alamazsa izin verir.
- Redis hata verirse API uçları 500 dönmez: istatistikler `{ "enabled": false }`, karşılaştırma ve tanıyor 503 JSON.
- Anahtarların ömrü ve ayrıntılar: [`guvenlik.md`](guvenlik.md#anahtarlar-ve-ömürleri).

## Hata kayıtları

Sunucu hataları Vercel → Project → Logs'ta (Runtime Logs) tek satır JSON olarak görünür:

```json
{
  "seviye": "hata",
  "olay": "api/cift/kod",
  "hata": "TimeoutError",
  "mesaj": "The operation was aborted due to timeout"
}
```

- `olay`: hatanın oluştuğu uç (`api/anket`, `api/istatistik/huni`, `hiz-siniri`, `api/saglik` ...).
- Filtre: Logs'ta `"seviye":"hata"` ara ya da `vercel logs <deploy-url>`.
- Kayıtta gövde, isim, kod, anahtar ya da IP yoktur (`src/lib/server/gunluk.ts`; Upstash mesajındaki komut kesilir).

## Güvenlik başlıkları

`next.config.ts` içindeki `headers()` her yanıta ekler:

- **Content-Security-Policy**: yalnızca kendi alan adımızdan script, stil, font ve görsel. Statik sayfalarda nonce kullanılamadığı için `script-src 'unsafe-inline'` açık (Next'in hydration script'leri ve JSON-LD için gerekli). Dış bir script ya da analiz aracı eklenecekse ilgili alan adını `script-src` / `connect-src` listesine eklemek gerekir, yoksa tarayıcı engeller.
- **Strict-Transport-Security** (yalnızca production), **X-Content-Type-Options**, **Referrer-Policy**, **X-Frame-Options: DENY** ve `frame-ancestors 'none'` (site başka sitelerde iframe içine alınamaz), **Permissions-Policy** (kamera, mikrofon, konum kapalı), **Cross-Origin-Opener-Policy: same-origin-allow-popups**. Google Analytics ve AdSense alan adları yalnızca ilgili değişken tanımlıysa CSP'ye eklenir ([`guvenlik.md`](guvenlik.md#csp-ve-adsense)).

Görsel üreten uçlar (`/api/kart/...`, `/api/eleme-kart/...`) yalnızca içerikte tanımlı slug/id'leri kabul eder, bilinmeyenlerde 404, 256 karakterden uzun sorgularda 414 döner.

## Haftalık bülten

KVKK uyumlu, çift onaylı (double opt-in) haftalık e-posta bülteni. Gönderim [Resend](https://resend.com/docs/api-reference)
REST API'siyle yapılır (ek bağımlılık yok, `fetch`). Değişkenler tanımlı değilken bülten tamamen kapalıdır: form hiçbir
yerde çizilmez, `/bulten` "yakında" der, `/api/bulten*` uçları 503 döner, site aynı çalışır.

### Ortam değişkenleri

| Değişken                  | Sır?  | Açıklama                                                                                                                                                                                                                     |
| ------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`          | Evet  | Resend API anahtarı (`re_...`). Yalnızca "Sending access" izni ve tek alan adı (`sosyaleglence.com`) yeterli.                                                                                                                |
| `BULTEN_GONDEREN`         | Hayır | Gönderen: `Sosyal Eğlence <bulten@sosyaleglence.com>`. Alan adı Resend'de doğrulanmış olmalı.                                                                                                                                |
| `BULTEN_GIZLI`            | Evet  | Bağlantı imzaları ve abone kimlikleri için HMAC anahtarı, **en az 32 karakter**: `openssl rand -base64 48`. Değişirse eski bağlantılar geçersiz olur ve mevcut aboneler yeni kimlikle eşleşmez: bir kez belirle, değiştirme. |
| `NEXT_PUBLIC_BULTEN_ACIK` | Hayır | `1` ise form (ana sayfa kartı, footer, `/bulten`) ve gizlilik sayfasındaki bülten bölümü görünür. Build'e gömülür.                                                                                                           |

Neden iki ayrı anahtar: sayfalar statik üretildiği için formun görünürlüğü build anında belirlenir. Sırlar
(`RESEND_API_KEY`, `BULTEN_GIZLI`) `NEXT_PUBLIC_` olmadığından istemci paketine girmez; görünürlük için sır olmayan
`NEXT_PUBLIC_BULTEN_ACIK` bayrağı kullanılır. Bayrağı ancak üç sunucu değişkeni de tanımlıyken aç; yoksa form görünür
ama API 503 döner ("Bülten kaydı şu an kapalı").

### Kurulum (bir kez)

1. **Hukuki ön kontrol.** Gizlilik sayfasındaki bülten bölümü (aydınlatma metni) bayrak açılınca yayına girer.
   Açmadan önce: Resend'in veri işleme sözleşmesini (DPA) kabul et; KVKK m. 9 (2024 değişikliği) kapsamında yurt dışına
   düzenli aktarım için standart sözleşme imzalanıp 5 iş günü içinde Kurum'a bildirilmesi gerekebilir. Bültene reklam
   ya da ürün tanıtımı (affiliate) girerse 6563 sayılı Kanun kapsamında ticari elektronik ileti sayılabilir ve İYS
   kaydı gerekebilir; içerik şu an yalnızca sitenin kendi test ve yazılarından oluşur.
2. **Resend hesabı** aç (resend.com). Domains → Add Domain → `sosyaleglence.com`. Bölge olarak Avrupa'yı (`eu-west-1`)
   seçmek gecikmeyi azaltır; şirket yine ABD merkezlidir (gizlilik metni buna göre yazıldı).
3. **DNS kayıtları (Vercel DNS).** Resend'in Records sekmesindeki değerleri birebir ekle:
   `vercel dns add sosyaleglence.com <ad> <tür> <değer>` ya da Vercel → Domains → sosyaleglence.com → DNS Records.
   - DKIM: `resend._domainkey` TXT kaydı (uzun `p=...` değeri).
   - SPF / Return-Path (tipik değerler; Resend hangisini gösteriyorsa onu yaz): `send` alt alan adına MX (`feedback-smtp.<bölge>.amazonses.com`, öncelik 10) ve TXT
     (`v=spf1 include:amazonses.com ~all`). Kök alan adındaki mevcut SPF ve MX kayıtlarına dokunma.
   - DMARC (önerilen): `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:<adres>`. Teslim sorunsuzsa sonra `p=quarantine`.
   - Doğrulama genelde 15 dakika, en çok 72 saat sürer. Domains sayfasında "Verified" görünmeden gönderim yapma.
4. **Açılma ve tıklama takibi kapalı kalsın** (Resend'de varsayılan kapalı). Gizlilik metni takip olmadığını söyler;
   açarsan metni de güncellemek gerekir.
5. **API anahtarı**: API Keys → Create → "Sending access", alan adı `sosyaleglence.com`.
6. **Vercel değişkenleri** (Production; Preview'a koyma, önizlemeden gerçek e-posta gitmesin):

   ```bash
   vercel env add RESEND_API_KEY production
   vercel env add BULTEN_GONDEREN production      # Sosyal Eğlence <bulten@sosyaleglence.com>
   vercel env add BULTEN_GIZLI production         # openssl rand -base64 48 çıktısı
   vercel env add NEXT_PUBLIC_BULTEN_ACIK production   # 1
   ```

   Ardından yeniden deploy et (bayrak build'e gömülür). `BULTEN_GIZLI`'yi parola yöneticisinde de sakla.

7. **Uçtan uca dene:** kendi adresinle abone ol → onay e-postasındaki bağlantı → "Aboneliğimi onayla" → bülten önizlemesi
   → `npm run bulten -- --gonder` (tek abone sensen yalnızca sana gider) → e-postadaki "Abonelikten çık" ve Gmail'in
   "Aboneliği iptal et" düğmesi.

### Akış

1. `POST /api/bulten` `{ eposta, onay: true }`: onay kutusu zorunlu (önceden işaretli değil), e-posta ≤ 254 karakter ve
   makul biçim. Adres `bulten:bekle:<k>` anahtarına 48 saatlik yazılır, imzalı (HMAC), 48 saat geçerli ve tek
   kullanımlık bağlantı e-postayla gider. Yanıt her durumda `{ ok: true }`: adres zaten abone mi, az önce kayıt oldu
   mu, e-posta gitti mi söylenmez. Aynı adrese 15 dakikada en çok bir doğrulama e-postası; IP başına saatte 5 istek.
2. `/bulten/onay?t=...`: sayfa kendiliğinden onaylamaz, "Aboneliğimi onayla" düğmesi `POST /api/bulten/onay` çağırır
   (e-posta güvenlik tarayıcıları bağlantıyı önceden açtığında abonelik başlamasın). Onayla birlikte
   `bulten:abone:<k>` = `{ e, t, s }` (e-posta, onay zamanı, onay metni sürümü) yazılır, bekleyen kayıt silinir.
3. Bülten: `npm run bulten -- --gonder`. Her e-postada alıcıya özel imzalı çıkış bağlantısı (`/bulten/cik?t=...`) ile
   `List-Unsubscribe: <https://sosyaleglence.com/api/bulten/cik?t=...>` ve
   `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058) başlıkları bulunur.
4. Çıkış: posta sağlayıcısının tek tık POST'u ya da sayfadaki düğme `POST /api/bulten/cik?t=...` çağırır; kayıt (e-posta
   dahil) kalıcı olarak silinir. `GET /api/bulten/cik` hiçbir şey silmez, düğmeli sayfaya yönlendirir.

Onay metni değişirse `src/lib/bulten.ts` içindeki `ONAY_METNI` ile birlikte `ONAY_SURUMU`'nu da güncelle (form
etiketindeki metin `src/components/bulten/bulten-formu.tsx` içinde, aynı tutulmalı).

### Gönderim

```bash
vercel env pull .env.local --yes     # Redis + bülten değişkenleri (bir kez)
npm run bulten                       # önizleme: bulten-onizleme/bulten.html, bulten.txt, onay.html (gönderilmez)
npm run bulten -- --gonder           # aktif abonelerin hepsine gönderir
```

- İçerik kendiliğinden seçilir: en yeni test (`eklendi`), gönderim gününden başlayan yedi günün "günün sorusu" ve en son
  güncellenen rehber (`updated`). Haftada bir (ör. pazartesi sabahı) çalıştır; önce önizlemeye bak.
- Resend toplu gönderim ucu (`/emails/batch`) en çok 100 e-postalık parçalarla, parçalar arasında beklenerek çağrılır
  (varsayılan sınır takım başına saniyede 10 istek); 429'da `retry-after` kadar beklenip yeniden denenir.
- Her parça `Idempotency-Key` ile gider: aynı gün yarıda kalan gönderimi yeniden çalıştırmak, gönderilmiş parçaları
  tekrar göndermez (Resend anahtarı 24 saat tutar).
- Betik e-posta adreslerini ekrana ya da dosyaya yazmaz; yalnızca sayılar ve durum kodları.

## Yedekleme

Site statik içerikten üretilir; tüm içerik git deposundadır. Redis anonim sayaçları, 30 günlük kişiye özel oturumları ve (bülten açıksa) bülten abonelerini tutar. Sayaç ve oturum kaybı içerik kaybı değildir; abone listesi kaybolursa yeniden oluşturulamaz (Upstash yedeklemesini açık tut):

- Testler: `src/content/tests/*.ts` + `kalibrasyon.json`
- Eleme oyunları: `src/content/brackets/*.ts`
- Hediye fikirleri ve rehberler: `src/content/gifts/`

Yedek = git deposunun uzak kopyası (GitHub). Ek olarak düzenli aralıklarla `git bundle create yedek.bundle --all` alınabilir. Vercel'deki ortam değişkenlerini ayrıca bir parola yöneticisinde sakla.

Sayaçların yedeği istenirse Upstash konsolundaki yedekleme ayarı kullanılır.

## Yeni içerik ekleme akışı

1. Yeni bir dal aç: `git checkout -b icerik/yeni-test`.
2. İçeriği ekle (adımlar `README.md` içinde):
   - Test: dosyayı yaz, `src/content/tests/index.ts` ve `scripts/kalibre.ts` listelerine ekle, `npm run kalibre`.
   - Eleme oyunu: `src/content/brackets/` altına 4/8/16/32 seçenekli dosya, `index.ts` listesine ekle.
   - Hediye: `src/content/gifts/ideas.ts` dosyasına nesne ekle.
3. `npm test` çalıştır. İçerik testleri bilinmeyen boyut id'si, eksik kalibrasyon, tekrar eden id/slug, geçersiz alıcı veya bütçe gibi hataları yakalar.
4. Commit, push, PR. CI yeşilse merge.

## CI

`.github/workflows/ci.yml` her push ve PR'da çalışır:

1. `npm ci`
2. `next typegen` + `tsc --noEmit` (tip kontrolü)
3. `npm run lint`
4. `npm test` (vitest: puanlama, turnuva mantığı, mağaza linkleri, içerik bütünlüğü)
5. `npm run kalibre` (sonuçlar birbirinden ayrışıyor mu; isabet %75 altındaysa başarısız)
6. `npm run build` (tüm sayfalar statik üretilebiliyor mu)

Bir adım kırmızıysa merge etme; hata mesajı genellikle hangi içerik dosyasının bozulduğunu söyler.
