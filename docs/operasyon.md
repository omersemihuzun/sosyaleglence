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

## Yedekleme

Site statik içerikten üretilir; tüm içerik git deposundadır. Redis yalnızca anonim sayaçlar ve 30 günlük kişiye özel oturumları tutar (kaybı içerik kaybı değildir):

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
