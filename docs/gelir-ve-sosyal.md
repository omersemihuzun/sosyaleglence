# Gelir ve sosyal medya: reklam, affiliate, sosyal hesaplar

Bu dosyadaki her özellik bir ortam değişkeniyle açılır. Değişken tanımlı değilse site, bu özellikler hiç yokmuş gibi
çalışır: aynı HTML, aynı CSP, `/ads.txt` 404. Bunu `src/lib/gelir-ve-sosyal.test.ts` her `npm test` çalışmasında
doğrular.

`NEXT_PUBLIC_` ile başlayan değişkenler build sırasında koda gömülür. Değişken ekleyince ya da değiştirince **yeniden
deploy gerekir** (Vercel'de yeni bir commit ya da Deployments → son deploy → Redeploy). Buraya gizli bilgi konmaz; bu
değerlerin hepsi zaten sayfa kaynağında herkese açık görünür.

## Değişkenler

| Değişken                             | Örnek                                 | Ne yapar                                                                                                                                                        |
| ------------------------------------ | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_GA_ID`                  | `G-ABC123XYZ`                         | Google Analytics 4. Çerez penceresinde "Analitik" kategorisi, GA için CSP izinleri.                                                                             |
| `NEXT_PUBLIC_ADSENSE_CLIENT`         | `ca-pub-1234567890123456`             | AdSense'i açar: çerez penceresinde "Reklam" kategorisi, AdSense için CSP izinleri, `/ads.txt`, gizlilik sayfasında reklam bölümü. Biçim geçersizse yok sayılır. |
| `NEXT_PUBLIC_ADSENSE_SLOT`           | `1234567890`                          | Reklam biriminin (slot) kimliği; makale, hediye rehberi ve test sonucu alanlarının hepsinde kullanılır. Yoksa sayfalara elle alan konmaz.                       |
| `NEXT_PUBLIC_ADSENSE_SLOT_MAKALE`    | `2345678901`                          | İsteğe bağlı: rehber yazılarındaki iki alan için ayrı birim (raporları ayırmak için).                                                                           |
| `NEXT_PUBLIC_ADSENSE_SLOT_HEDIYE`    | `3456789012`                          | İsteğe bağlı: hediye rehberlerinin sonundaki alan için ayrı birim.                                                                                              |
| `NEXT_PUBLIC_ADSENSE_SLOT_TEST`      | `4567890123`                          | İsteğe bağlı: test sonuç sayfasının altındaki alan için ayrı birim.                                                                                             |
| `NEXT_PUBLIC_AMAZON_TAG`             | `sosyaleglence-21`                    | Amazon linklerine `tag=` ekler.                                                                                                                                 |
| `NEXT_PUBLIC_TRENDYOL_AFF_PARAMS`    | `utm_source=sosyaleglence&aff_id=123` | Trendyol arama linklerinin sonuna bu sorgu parametrelerini ekler.                                                                                               |
| `NEXT_PUBLIC_HEPSIBURADA_AFF_PARAMS` | `utm_source=sosyaleglence&wt_af=abc`  | Hepsiburada arama linklerinin sonuna bu sorgu parametrelerini ekler.                                                                                            |
| `NEXT_PUBLIC_INSTAGRAM_URL`          | `https://www.instagram.com/hesap`     | Footer'da Instagram bağlantısı, Organization JSON-LD'de `sameAs`. `https://` ve `instagram.com` olmalı.                                                         |
| `NEXT_PUBLIC_TIKTOK_URL`             | `https://www.tiktok.com/@hesap`       | Aynı şekilde TikTok. `tiktok.com` olmalı.                                                                                                                       |
| `NEXT_PUBLIC_X_URL`                  | `https://x.com/hesap`                 | Aynı şekilde X. `x.com` ya da `twitter.com` olmalı.                                                                                                             |

Doğrulamadan geçmeyen değer (yanlış alan adı, `http://`, eksik yol, hatalı yayıncı kimliği) sessizce yok sayılır; o
özellik kapalı kalır. Bir şey görünmüyorsa önce değerin biçimini kontrol et.

## Vercel'de değişken ekleme

Panelden: Project → Settings → Environment Variables → Add. Anahtarı ve değeri yaz, ortam olarak en az **Production**
seç (önizlemede de denemek istersen **Preview**'u da işaretle) → Save. Sonra yeniden deploy et.

Komut satırından:

```bash
vercel env add NEXT_PUBLIC_ADSENSE_CLIENT production   # değeri sorar
vercel env ls                                          # kontrol
vercel deploy --prod                                   # ya da main'e bir commit
```

## Google AdSense

### Nasıl çalışıyor

- Çerez penceresi iki kategori sorar: **Analitik** ve **Reklam**. "Kabul et", "Reddet" ve "Tercihleri yönet" aynı yerde;
  reddetmek kabul etmek kadar kolay. "Tercihleri yönet" kategori anahtarlarını açar; hiçbiri önceden işaretli değildir.
- Reklam onayı yoksa AdSense script'i **hiç yüklenmez** (kişiselleştirilmemiş reklam modu da yok). Onay varsa
  `adsbygoogle.js` yüklenir ve Consent Mode v2 sinyalleri (`ad_storage`, `ad_user_data`, `ad_personalization`)
  `granted` olur; varsayılan her zaman `denied`.
- Eski tercih kayıtları ("kabul"/"red") geriye uyumludur: yalnızca analitik kararı sayılır. AdSense açıldığında daha önce
  karar vermiş ziyaretçilere pencere bir kez daha, bu kez reklam için gösterilir.
- Onay geri çekilirse sitemizin kendi alan adındaki reklam çerezleri (`__gads`, `__gpi`, `__eoi`) silinir ve sayfa
  yenilenir; yeni sayfada AdSense yüklenmez.
- Reklam alanları (`<ReklamAlani slot="makale" | "hediye" | "test" />`, `src/components/shared/reklam-alani.tsx`):
  rehber yazısının ortası ve sonu, hediye rehberinin sonu, test sonuç sayfasının altı. Sadece client + slot + reklam
  onayı varken çizilir; sunucu HTML'inde hiç yoktur. Çizildiğinde reklam dolana kadar 280 px yer ayrılır, reklam gelince
  sayfa kaymaz. Ziyaretçi onay verdiği anda alan sayfaya eklendiği için bir kez kayma olur; bu kaçınılmaz ve alanlar
  ekranın aşağısında olduğu için LCP/CLS'yi pratikte etkilemez.
- CSP'ye Google reklam alan adları (script, img, connect ve reklam iframe'leri için `frame-src`) **yalnızca** client
  tanımlıyken eklenir (`next.config.ts`).

### Slot mu otomatik reklam mı?

Sade yol: AdSense'te **bir** "Görüntülü reklam" birimi (duyarlı) oluştur, kimliğini `NEXT_PUBLIC_ADSENSE_SLOT`'a yaz. Üç
alanın hepsi bu birimi kullanır. Yer bazında rapor istersen ayrıca `_MAKALE`, `_HEDIYE`, `_TEST` birimleri tanımlayabilirsin;
tanımlanan, ortak birimi o yerde ezer.

Slot hiç tanımlamazsan sayfalara elle alan konmaz; yalnızca AdSense script'i (onayla) yüklenir. AdSense panelinde
"Otomatik reklamlar" açıksa Google reklamları kendisi yerleştirir. İkisini birlikte kullanmak mümkün ama ilk aşamada
yalnızca slot'lu alanlar önerilir: yerleşim ve sayfa düzeni bizim kontrolümüzde kalır.

### Adım adım

1. AdSense hesabı aç (adsense.google.com), siteyi (`sosyaleglence.com`) ekle.
2. Yayıncı kimliğini al: Hesap → Hesap bilgileri → "Yayıncı kimliği" (`pub-…`). Değişkene başına `ca-` ekleyerek yaz:
   `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-1234567890123456`.
3. Vercel'e ekle, yeniden deploy et.
4. Kontrol: `https://sosyaleglence.com/ads.txt` şu satırı göstermeli:
   `google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0`
5. AdSense site doğrulaması: "ads.txt snippet" yöntemini ya da "AdSense kod snippet'i" yöntemini seç. Kod yöntemi için
   tarayıcıda siteyi aç, çerez penceresinde reklamı kabul et; script ancak onaydan sonra yüklendiği için Google'ın
   tarayıcısı kodu görmeyebilir. Bu durumda **ads.txt** ya da **meta etiket** yöntemi daha güvenilir (meta etiket
   gerekirse `src/app/layout.tsx` içindeki `metadata.other` alanına eklenir).
6. Onay gelince (birkaç gün sürebilir) Reklamlar → Reklam birimine göre → Görüntülü reklam → duyarlı birim oluştur.
   Kodda görünen `data-ad-slot="…"` değerini `NEXT_PUBLIC_ADSENSE_SLOT`'a yaz, yeniden deploy et.
7. AdSense → Gizlilik ve mesajlaşma: Google'ın kendi onay mesajını (CMP) **açma**; onayı sitenin kendi penceresi
   topluyor. İki pencere çıkarsa ziyaretçi iki kez sorulur.
8. Canlı kontrol: gizli pencerede siteyi aç, bir rehber yazısına git.
   - Pencere çıkmalı, "Reddet" → hiç reklam alanı ve `googlesyndication` isteği olmamalı (DevTools → Network).
   - Footer → "Çerez tercihleri" → "Tercihleri yönet" → yalnızca Reklam'ı aç → "Seçimi kaydet" → alan görünmeli.
   - DevTools → Console'da `Content-Security-Policy` hatası olmamalı. Google yeni bir alan adı kullanmaya başlarsa
     burada görünür; alan adını `next.config.ts` içindeki `adsense` listesine ekle.

## Affiliate (Trendyol, Hepsiburada, Amazon)

Hediye kartlarındaki mağaza düğmeleri her fikir için mağazanın **arama sonucuna** gider. Linkler `rel="sponsored nofollow
noopener"` taşır ve yeni sekmede açılır (`src/components/gifts/gift-card.tsx`). Sayfalarda komisyon notu zaten var.

- **Amazon:** Amazon Associates (Türkiye) hesabı aç, takip kimliğini (`…-21`) `NEXT_PUBLIC_AMAZON_TAG`'e yaz.
- **Trendyol / Hepsiburada:** Programların link biçimi bu repoda varsayılmıyor. Partner panelinde bir ürün ya da arama
  sayfası için oluşturulan takip linkine bak; adresin `?` işaretinden sonraki **takip** parametrelerini (ör.
  `utm_source=…&utm_medium=…&aff_id=…`) aynen değişkene yaz. Arama terimi (`q`) parametresi korunur, değişkenle
  ezilemez.
- Program bir **yönlendirme adresi** istiyorsa (ör. `https://partner.example/click?url=<hedef>`), sorgu parametresi
  yetmez: `src/lib/shop.ts` içindeki `wrapTrendyol` / `wrapHepsiburada` fonksiyonunu o biçime göre güncelle ve
  `shop.test.ts`'e bir test ekle.
- Kontrol: bir hediye rehberinde mağaza düğmesinin adresine (sağ tık → bağlantıyı kopyala) bak; parametreler sonda
  olmalı. Sonra partner panelinde tıklamanın sayıldığını doğrula.

## Sosyal medya hesapları

1. Hesabı aç, profil adresini kopyala (tam adres, `https://` ile).
2. İlgili değişkeni Vercel'e ekle: `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_TIKTOK_URL`, `NEXT_PUBLIC_X_URL`.
3. Yeniden deploy et. Footer'daki son sütunun başlığı "Takip et" olur, hesaplar ikonlarıyla listelenir; iletişim
   sayfasında da görünür. Ana sayfadaki Organization yapılandırılmış verisine `sameAs` olarak eklenir (Google bu
   hesapları marka paneliyle ilişkilendirebilir).
4. Kontrol: footer'da bağlantılar ve [Rich Results Test](https://search.google.com/test/rich-results) ile ana sayfanın
   Organization verisi.
