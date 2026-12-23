import type { Metadata } from "next";
import Link from "next/link";
import { BULTEN_ACIK, ONAY_METNI, ONAY_SURESI_SAAT } from "@/lib/bulten";
import { ADSENSE_CLIENT } from "@/lib/reklam";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gizlilik ve Kişisel Veriler",
  description:
    "Sosyal Eğlence hangi verileri topluyor, neden ve ne kadar süre saklıyor? Anonim istatistikler, karşılaştırma bağlantıları ve analitik hakkında bilgi.",
  alternates: { canonical: "/gizlilik" },
};

/**
 * Reklam bölümü yalnızca NEXT_PUBLIC_ADSENSE_CLIENT tanımlıyken görünür: metin her zaman sitedeki gerçek
 * uygulamayı anlatır.
 */
const reklamAcik = Boolean(ADSENSE_CLIENT);
/** Bülten bölümü de yalnızca bülten açıkken (NEXT_PUBLIC_BULTEN_ACIK=1) görünür. */
const bultenAcik = BULTEN_ACIK;
const BULTEN_GIRIS =
  "Üyelik yok, telefon istemiyoruz; e-posta adresini yalnızca haftalık bültene kendin abone olursan alırız.";
const UPDATED = "23 Aralık 2026";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 pt-10 sm:pt-14">
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Gizlilik</h1>
      <p className="mt-3 text-sm text-plum-soft">Son güncelleme: {UPDATED}</p>

      <div className="mt-8 space-y-8 text-[17px] leading-[1.7]">
        <section>
          <h2 className="font-display text-2xl font-bold">Kısaca</h2>
          {reklamAcik ? (
            <p className="mt-2">
              {bultenAcik ? BULTEN_GIRIS : "Üyelik yok, e-posta ya da telefon istemiyoruz."} Test ve oyun cevapların
              tarayıcında hesaplanır. Bizim tarafımızda kimliğinle eşleşmeyen, anonim sayaçlar tutulur. Google Analytics
              ve Google AdSense (reklam) çerezleri yalnızca onay verirsen kullanılır; ikisine ayrı ayrı karar
              verebilirsin.
            </p>
          ) : (
            <p className="mt-2">
              {bultenAcik
                ? `${BULTEN_GIRIS} Reklam çerezi kullanmıyoruz.`
                : "Üyelik yok, e-posta ya da telefon istemiyoruz, reklam çerezi kullanmıyoruz."}{" "}
              Test ve oyun cevapların tarayıcında hesaplanır. Bizim tarafımızda kimliğinle eşleşmeyen, anonim sayaçlar
              tutulur. Google Analytics çerezleri yalnızca onay verirsen kullanılır.
            </p>
          )}
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Hangi verileri işliyoruz?</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              <strong>Anonim sonuç sayaçları:</strong> Bir testi bitirdiğinde hangi sonucun çıktığı, bir turnuvada hangi
              seçeneğin hangisini yendiği ve &quot;Bunu mu O mu?&quot; oyları birer sayaç olarak artırılır. Testleri
              geliştirmek için ayrıca her sorudaki şıkların kaç kez seçildiği, testi kaç kişinin başlatıp bitirdiği,
              yarıda bırakılan soru ve ortalama çözüm süresi toplam sayaç olarak tutulur. Çift oyunları ve eleme
              oyunları için de yalnızca kaç kez başlatılıp bitirildiği sayılır. Cevapların tek tek, kişiye bağlı olarak
              saklanmaz. Amaç &quot;Bu sonucu alanların %20&apos;si&quot; gibi istatistikleri göstermek ve soruları
              iyileştirmektir.
            </li>
            <li>
              <strong>Karşılaştırma bağlantıları:</strong> &quot;Karşılaştır&quot; özelliğini kullanırsan test skorların
              ve isteğe bağlı olarak yazdığın isim (en fazla 24 karakter) bir bağlantı koduyla birlikte saklanır. Bu
              kayıt 30 gün sonra otomatik olarak silinir. Gerçek adını yazmak zorunda değilsin.
            </li>
            <li>
              <strong>Öneri formu ve sıradaki test oylaması:</strong>{" "}
              <Link href="/oneri" className="font-semibold text-cherry underline">
                Fikir öner
              </Link>{" "}
              sayfasından gönderdiğin öneride yalnızca seçtiğin tür, yazdığın metin, düzeltme bildiriminde belirttiğin
              sayfa yolu ve isteğe bağlı rumuzun saklanır; e-posta istemeyiz. Öneriler yayımlanmadan önce elle okunur ve
              en fazla 90 gün sonra otomatik olarak silinir. Önerin siteye girerse yazdığın rumuz, aynı sayfadaki
              teşekkür listesinde yer alabilir. Arka arkaya gönderimi önlemek için IP adresinin özeti (adresin kendisi
              değil) bir saatlik sayaçta tutulur, öneriyle birlikte saklanmaz. Oylamada yalnızca adaylar için toplam oy
              sayısı tutulur; hangi başlıklara oy verdiğin sadece kendi tarayıcında (localStorage) durur.
            </li>
            <li>
              <strong>Kötüye kullanım önleme:</strong> Sayaçların şişirilmesini önlemek için IP adresin, kısa süreli
              (dakikalık) istek sınırlama amacıyla işlenir ve kalıcı olarak saklanmaz.
            </li>
            <li>
              <strong>Ziyaret istatistikleri:</strong> Vercel Web Analytics ile sayfa görüntüleme sayıları ve Speed
              Insights ile sayfa hızı ölçülür. Bu araçlar çerez kullanmaz ve seni siteler arasında takip etmez.
            </li>
            <li>
              <strong>Google Analytics (sadece onay verirsen):</strong> Siteyi geliştirmek için Google Analytics 4 ile
              hangi sayfaların ziyaret edildiğini, yaklaşık konum (ülke/şehir), cihaz ve tarayıcı türü gibi bilgileri
              toplarız. Bu, Google&apos;ın analitik çerezlerini (<code>_ga</code> ile başlayanlar) kullanır ve veriler
              Google tarafından yurt dışındaki sunucularda işlenir. IP adresi anonimleştirilir; reklam ve
              kişiselleştirme çerezleri kullanılmaz. Onay vermezsen Google Analytics hiç yüklenmez. Tercihini sayfanın
              altındaki &quot;Çerez tercihleri&quot; bağlantısıyla istediğin an değiştirebilirsin; onayı geri çekersen
              bu çerezler tarayıcından silinir.
            </li>
            <li>
              <strong>Tarayıcında tutulanlar:</strong> Çözdüğün testlerin sonuçları ve tarihleri (&quot;Sonuçlarım&quot;
              sayfası bunları gösterir) ile bir sonucu kısa süre içinde tekrar saymamak için bir işaret, yalnızca kendi
              tarayıcının yerel depolamasında (localStorage) durur ve sunucumuza gönderilmez. Sonuçlarını
              &quot;Sonuçlarım&quot; sayfasından silebilir, tümünü tarayıcı verilerini temizleyerek kaldırabilirsin.
            </li>
          </ul>
        </section>

        {reklamAcik && (
          <section>
            <h2 className="font-display text-2xl font-bold">Reklam çerezleri</h2>
            <p className="mt-2">
              Siteyi ücretsiz tutabilmek için bazı sayfalarda (rehber yazıları, hediye rehberleri ve test sonuçları)
              Google AdSense reklamları gösteriyoruz. Reklam çerezleri, &quot;Analitik&quot; tercihinden bağımsız olarak
              yalnızca &quot;Reklam&quot; kategorisine onay verirsen kullanılır.
            </p>
            <ul className="mt-3 list-disc space-y-3 pl-5">
              <li>
                <strong>Onay vermezsen:</strong> Google AdSense hiç yüklenmez, reklam gösterilmez ve Google&apos;a
                reklam amacıyla hiçbir istek gitmez. Site aynı şekilde çalışır.
              </li>
              <li>
                <strong>Onay verirsen:</strong> Google ve iş ortakları, reklam göstermek, reklamların kaç kez
                görüntülendiğini ve tıklandığını ölçmek, sahte tıklamaları önlemek ve reklamları ilgi alanlarına göre
                kişiselleştirmek için çerez ve benzeri teknolojiler (ör. <code>__gads</code>, <code>__gpi</code>{" "}
                çerezleri ve Google alan adlarındaki çerezler) kullanır. Bu kapsamda IP adresin, tarayıcı ve cihaz
                bilgilerin ve ziyaret ettiğin sayfa Google tarafından yurt dışındaki sunucularda işlenir.
              </li>
              <li>
                <strong>Onayı geri çekmek:</strong> Sayfanın altındaki &quot;Çerez tercihleri&quot; bağlantısından
                &quot;Reklam&quot; seçeneğini kapatabilirsin. Bu durumda sitemizin kendi alan adındaki reklam çerezleri
                silinir ve sayfa reklamsız olarak yeniden yüklenir. Google&apos;ın kendi alan adlarındaki çerezleri
                tarayıcı ayarlarından silebilir, kişiselleştirilmiş reklamları{" "}
                <a
                  className="font-semibold text-cherry underline"
                  href="https://adssettings.google.com"
                  rel="noopener"
                  target="_blank"
                >
                  Google Reklam Ayarları
                </a>{" "}
                sayfasından kapatabilirsin.
              </li>
            </ul>
            <p className="mt-3">
              Google&apos;ın verileri nasıl kullandığı hakkında ayrıntı için{" "}
              <a
                className="font-semibold text-cherry underline"
                href="https://policies.google.com/technologies/partner-sites?hl=tr"
                rel="noopener"
                target="_blank"
              >
                Google&apos;ın iş ortağı siteleri açıklamasına
              </a>{" "}
              bakabilirsin.
            </p>
          </section>
        )}

        {bultenAcik && (
          <section id="bulten" className="scroll-mt-24">
            <h2 className="font-display text-2xl font-bold">Haftalık e-posta bülteni</h2>
            <p className="mt-2">
              Bu bölüm, 6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun 10. maddesi uyarınca{" "}
              <Link href="/bulten" className="font-semibold text-cherry underline">
                haftalık bülten
              </Link>{" "}
              için aydınlatma metnidir. Veri sorumlusu Sosyal Eğlence&apos;dir; bize{" "}
              <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>{" "}
              adresinden ulaşabilirsin.
            </p>
            <ul className="mt-3 list-disc space-y-3 pl-5">
              <li>
                <strong>Amaç:</strong> Sana haftada bir, sitedeki yeni test, haftanın &quot;Bunu mu O mu?&quot; soruları
                ve yeni rehber yazısını anlatan bülteni göndermek ve aboneliğini kendin onayladığını gösterebilmek.
                Adresin başka bir amaçla kullanılmaz, kimseye satılmaz ya da reklam için paylaşılmaz.
              </li>
              <li>
                <strong>Hukuki sebep:</strong> Açık rızan (KVKK m. 5/1). Rıza, formdaki önceden işaretli olmayan onay
                kutusunu işaretleyip e-postana gelen onay bağlantısını açman (çift onay) ile verilir. Onay kutusu metni:
                &quot;{ONAY_METNI}&quot;
              </li>
              <li>
                <strong>Saklanan veriler:</strong> Yalnızca e-posta adresin, aboneliği onayladığın zaman ve onayladığın
                metnin sürümü. İsim, IP adresi, açılma ya da tıklama bilgisi saklanmaz; e-postalarda takip pikseli ya da
                yönlendirmeli bağlantı yoktur. Kötüye kullanımı önlemek için IP adresinin özeti bir saatlik istek
                sayacında tutulur ve aboneliğe bağlanmaz.
              </li>
              <li>
                <strong>Saklama süresi:</strong> Onaylanmayan kayıt {ONAY_SURESI_SAAT} saat sonra kendiliğinden silinir.
                Onaylanan abonelik, sen çıkana kadar sürer; çıktığında adresin kalıcı olarak silinir.
              </li>
              <li>
                <strong>Aktarım:</strong> E-postalar, ABD merkezli Resend (Resend, Inc.) e-posta gönderim hizmetiyle
                gönderilir; bu nedenle e-posta adresin ve bülten içeriği yurt dışına aktarılır (KVKK m. 9). Abone
                kayıtları Upstash veritabanında tutulur; sunucuları yurt dışında olabilir. Bu hizmet sağlayıcılar
                adresini yalnızca gönderim ve saklama için, bizim adımıza işler; Resend gönderim kayıtlarını (alıcı
                adresi, konu, teslim durumu) kendi politikasındaki sınırlı süre boyunca tutar.
              </li>
              <li>
                <strong>Çıkış ve rızanı geri alma:</strong> Her e-postanın altındaki &quot;Abonelikten çık&quot;
                bağlantısıyla ya da e-posta uygulamanın &quot;aboneliği iptal et&quot; düğmesiyle tek tıkla
                çıkabilirsin. Bize yazarak da adresinin silinmesini isteyebilirsin. KVKK m. 11&apos;deki diğer hakların
                aşağıda.
              </li>
            </ul>
          </section>
        )}

        <section id="reklam-basvurusu" className="scroll-mt-24">
          <h2 className="font-display text-2xl font-bold">Reklam ve sponsorluk başvuruları</h2>
          <p className="mt-2">
            <Link href="/reklam" className="font-semibold text-cherry underline">
              Sitede yer al
            </Link>{" "}
            sayfasındaki formu doldurduğunda firma ya da marka adını, iletişim e-posta adresini, seçtiğin paketi, isteğe
            bağlı olarak web siteni ve mesajını alırız. Bu bilgileri yalnızca başvurunu yanıtlamak ve olası sponsorluk
            görüşmesini yürütmek için, formdaki onay kutusuyla verdiğin açık rızaya dayanarak işleriz.
          </p>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              <strong>Saklama süresi:</strong> Kayıtlar Upstash veritabanında en fazla 180 gün tutulur ve sonra
              kendiliğinden silinir; görüşme daha önce sonuçlanırsa elle sileriz.
            </li>
            <li>
              <strong>IP adresi:</strong> Başvuruyla birlikte saklanmaz. Kötüye kullanımı önlemek için yalnızca geri
              döndürülemez kısa bir özeti, saatlik başvuru sınırı için en fazla bir saat tutulur.
            </li>
            <li>
              <strong>Paylaşım:</strong> E-posta adresin sunucu kayıtlarına yazılmaz, bültene ya da pazarlama listesine
              eklenmez, üçüncü kişilerle paylaşılmaz ve sitede yayımlanmaz.
            </li>
            <li>
              <strong>Hakların:</strong> Bilgilerinin erken silinmesini ya da düzeltilmesini{" "}
              <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>{" "}
              adresine yazarak isteyebilirsin. KVKK m. 11&apos;deki diğer hakların aşağıda.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Veriler nerede tutuluyor?</h2>
          <p className="mt-2">
            Site Vercel altyapısında barındırılır, sayaçlar ve karşılaştırma kayıtları Upstash veritabanında tutulur.
            {bultenAcik && " Bülten e-postaları Resend ile gönderilir."} Bu hizmet sağlayıcıların sunucuları yurt
            dışında olabilir.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Mağaza bağlantıları</h2>
          <p className="mt-2">
            Hediye sayfalarındaki Trendyol, Hepsiburada ve Amazon bağlantılarına tıkladığında o sitelere geçersin.
            Oradaki veri işleme o sitelerin kendi gizlilik politikalarına tabidir. Bu bağlantılardan yapılan
            alışverişlerden komisyon alabiliriz.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Hakların ve iletişim</h2>
          <p className="mt-2">
            6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamındaki hakların (bilgi alma, silme, düzeltme vb.) için
            bize{" "}
            <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>{" "}
            adresinden ulaşabilirsin. Bir karşılaştırma bağlantısının erkenden silinmesini istersen bağlantıyı e-postana
            eklemen yeterli.
          </p>
        </section>

        <p>
          <Link href="/" className="font-display font-bold text-cherry hover:underline">
            Ana sayfaya dön
          </Link>
        </p>
      </div>
    </article>
  );
}
