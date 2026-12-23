/**
 * Konu (hub) sayfaları: /konu/[slug]. Her konu, sitedeki testleri, rehber yazılarını, çift oyunlarını,
 * eleme oyunlarını ve hediye rehberlerini tek bir arama niyeti etrafında toplar.
 *
 * Kurallar (src/content/konular.test.ts denetler):
 *   - Bağlanan her slug gerçekten var olmalı; bir konu en az 3 içerik bağlamalı.
 *   - metaTitle en fazla 60, metaDescription 70–160 karakter.
 *   - Giriş metni 150–300 kelime, konuya özgü ve gerçekten yönlendirici olmalı.
 * Bu dosya yalnızca veri içerir (scripts/seo-kontrol.ts de okur); içeriğe çevirme işi sayfada yapılır.
 */

export type Konu = {
  slug: string;
  /** Sayfa başlığı (H1) ve kart başlığı */
  baslik: string;
  /** Çiplerde görünen kısa ad */
  kisaAd: string;
  emoji: string;
  renk: string;
  /** Arama sonucu başlığı (site adı eki pageTitle ile eklenir/düşer) */
  metaTitle: string;
  metaDescription: string;
  /** Kart ve arama sonucundaki tek cümlelik özet */
  ozet: string;
  /** 150–300 kelimelik giriş, paragraflar hâlinde */
  giris: string[];
  /** src/content/tests slug'ları (sayfadaki sırayla) */
  testler: string[];
  /** src/content/articles slug'ları */
  makaleler: string[];
  /** src/content/cift slug'ları */
  ciftOyunlari?: string[];
  /** src/content/brackets slug'ları */
  elemeler?: string[];
  /** src/content/gifts/guides slug'ları */
  hediyeRehberleri?: string[];
  /** Listelere girmeyen ama konuyla doğrudan ilgili site içi sayfalar */
  digerBaglantilar?: { href: string; label: string }[];
  sss: { q: string; a: string }[];
};

/** /konu dizin sayfasının başlığı (site adı eki şablondan) ve açıklaması */
export const KONULAR_TITLE = "Konular: Testler, Rehberler ve Oyunlar";
export const KONULAR_DESC =
  "Kıskançlık, flört, ayrılık, arkadaşlık, aile ve daha fazlası. Her konu için ilgili testleri, rehber yazılarını ve oyunları tek sayfada topladık.";

export const konular: Konu[] = [
  {
    slug: "kiskanclik-ve-guven",
    baslik: "Kıskançlık ve güven",
    kisaAd: "Kıskançlık ve güven",
    emoji: "👀",
    renk: "#ffd6de",
    metaTitle: "Kıskançlık ve Güven: Testler ve Rehberler",
    metaDescription:
      "Ne kadar kıskançsın, güven sorunun var mı? Kıskançlık ve güven üzerine testler, rehber yazıları ve sık sorulan soruların cevapları tek sayfada.",
    ozet: "Kıskançlık seviyeni ölç, güven sorununun kaynağını anla, sarsılan güveni onarmanın yollarını oku.",
    giris: [
      "Kıskançlık neredeyse herkesin tanıdığı bir duygu. Sevgilinin telefonu ters çevirmesi, geç görülen bir mesaj ya da eski bir fotoğrafa gelen beğeni bir anda içini sıkabilir. Bu his tek başına bir sorun değil; asıl mesele onunla ne yaptığın. Bazen kısa bir konuşmayla geçer, bazen telefon karıştırmaya, sorguya ve sürekli şüpheye dönüşür.",
      "Güven ise kıskançlığın öbür yüzü. Geçmişte kırılmış biri yeni ilişkisine de aynı yarayı taşıyabilir. Bir yalanla sarsılan güven ise ancak zamanla ve tutarlı davranışlarla geri gelir. Yaşadığın şeyin kaynağını bilmek, ne yapman gerektiğini de netleştirir: sorun partnerinin davranışında mı, yoksa senin geçmişten getirdiğin bir kaygıda mı?",
      "Bu sayfada önce kendine bakmanı sağlayacak testleri topladık: kıskançlık seviyeni, güven sorununun nereden geldiğini, bağlanma stilini ve ilişkide farkında olmadan yaptığın davranışları ölçenler. Ardından kıskançlığın kökenini, sevgiyle kontrol arasındaki çizgiyi, sosyal medyanın ilişkiye etkisini ve güvenin yeniden nasıl inşa edileceğini anlatan rehberler geliyor. Testler bir teşhis değil; kendinle ve partnerinle dürüst bir konuşmaya başlamak için iyi bir bahane.",
    ],
    testler: ["kiskanclik-testi", "guven-sorunu-testi", "baglanma-stili-testi", "red-flag-testi"],
    makaleler: [
      "kiskanclik-nereden-gelir",
      "kiskanclik-mi-sevgi-mi",
      "iliskide-guven-sorunu",
      "sosyal-medya-ve-iliski",
      "baglanma-stilleri-nedir",
    ],
    sss: [
      {
        q: "Biraz kıskançlık normal mi?",
        a: "Evet. Değer verdiğin birini kaybetme korkusu insani bir duygu. Kıskançlık; kontrol etmeye, sorgulamaya, partnerinin arkadaşlarını ya da kıyafetlerini kısıtlamaya dönüştüğünde sağlıksız hâle gelir.",
      },
      {
        q: "Kıskançlık ile güven sorunu aynı şey mi?",
        a: "Tam olarak değil. Kıskançlık belirli bir durumda ortaya çıkan bir duygudur; güven sorunu ise daha kalıcı bir tutumdur ve çoğu zaman geçmişteki bir kırgınlıktan ya da kaygılı bağlanmadan beslenir. İkisi sık sık birlikte görülür.",
      },
      {
        q: "Sarsılan güven geri gelir mi?",
        a: "Gelebilir, ama zaman ve iki tarafın da emeği gerekir. Hatayı yapan tarafın açık ve tutarlı davranması, kırılan tarafın da kontrol etme isteğini yavaş yavaş bırakması gerekir. İlişkide güven sorunu rehberimiz bu süreci adım adım anlatıyor.",
      },
      {
        q: "Bu testler kıskançlığımı ölçmek için güvenilir mi?",
        a: "Testlerimiz gerçekçi senaryolarla hazırlanır ve seni birkaç açıdan ölçer, ama klinik bir değerlendirme değildir. Kıskançlık hayatını ya da ilişkini zorluyorsa bir uzmandan destek almak en doğru adımdır.",
      },
    ],
  },
  {
    slug: "sevgiliyle-yapilacak-testler",
    baslik: "Sevgiliyle yapılacak testler ve çift oyunları",
    kisaAd: "Sevgiliyle testler",
    emoji: "💞",
    renk: "#ffc2d1",
    metaTitle: "Sevgiliyle Yapılacak Testler ve Çift Oyunları",
    metaDescription:
      "Sevgilinle birlikte çözebileceğin ilişki testleri ve çift oyunları: sevgi dili, romantiklik, kavga tarzı, Beni Ne Kadar Tanıyorsun ve fazlası.",
    ozet: "Önce sen çöz, sonra linki sevgiline gönder: sonuçlarınızı karşılaştırın, birlikte oynayın.",
    giris: [
      "Bir ilişkide birbirini tanımanın en keyifli yollarından biri aynı soruya iki ayrı cevap vermek. “Ben senin romantik olduğunu düşünüyordum” ya da “Demek kavgada konuyu değiştiren sendin” gibi cümleler, çoğu zaman uzun bir sohbetin başlangıcı olur. Bu sayfa tam da bunun için var.",
      "Önce ilişki testlerini topladık: sevgi dilinizi, ne kadar romantik olduğunuzu, ilişkide kimin baskın olduğunu, kavga ederken nasıl davrandığınızı ve hangi tip sevgili olduğunuzu ölçenler. Testlerin sonuç sayfasında bir karşılaştırma linki var; sen çözdükten sonra linki sevgiline gönderirsen o da çözdüğünde ikiniz de sonuçlarınızı yan yana görürsünüz.",
      "Sonra çift oyunları geliyor. Beni Ne Kadar Tanıyorsun uzaktan, linkle oynanıyor; sohbet kartları, çiftler için doğruluk mu cesaret mi ve Hangimiz Daha Çok ise yan yana, tek telefonla. Akşamı bir eleme oyunuyla bitirmek isterseniz sevgilinle yapılacak en güzel şeyi ya da sevgilinden gelecek en güzel mesajı birlikte seçebilirsiniz. Hepsi ücretsiz ve üyelik gerektirmiyor. Sonuçlar ciddiye alınacak bir karne değil; birbirinize dair yeni bir şey öğrenmenin eğlenceli bir yolu.",
    ],
    testler: [
      "sevgi-dili-testi",
      "ne-kadar-romantiksin-testi",
      "hangi-tip-sevgilisin-testi",
      "iliskide-kim-baskin-testi",
      "kavga-tarzi-testi",
      "magara-adami-testi",
    ],
    makaleler: ["5-sevgi-dili", "iliskide-monotonluk"],
    ciftOyunlari: ["beni-ne-kadar-taniyorsun", "hangimiz-daha-cok", "sohbet-kartlari", "dogruluk-mu-cesaret-mi"],
    elemeler: ["sevgilinle-yapilacak-en-guzel-sey", "sevgiliden-gelecek-en-guzel-mesaj"],
    digerBaglantilar: [{ href: "/ask-testi", label: "İsimle aşk testi" }],
    sss: [
      {
        q: "Sevgilimle testi nasıl karşılaştırırım?",
        a: "Testi çözüp sonuç sayfasına geldiğinde “Sevgilinle ya da arkadaşınla karşılaştır” bölümünden bir link oluştur ve sevgiline gönder. O testi çözdüğünde ikiniz de sonuçlarınızı aynı bağlantıda yan yana görürsünüz.",
      },
      {
        q: "Uzaktayken hangi oyunu oynayabiliriz?",
        a: "Beni Ne Kadar Tanıyorsun tam olarak bunun için: kendi cevaplarını verip linki gönderiyorsun, o da seni ne kadar tanıdığını görüyor. Testlerdeki karşılaştırma linki de uzaktan çalışır.",
      },
      {
        q: "Yan yana oynamak için en iyi çift oyunu hangisi?",
        a: "Sohbet etmek istiyorsanız sohbet kartları, gülmek istiyorsanız Hangimiz Daha Çok ya da çiftler için doğruluk mu cesaret mi iyi bir başlangıç. Hepsi tek telefonla, sırayla oynanıyor.",
      },
      {
        q: "Test sonuçlarımız farklı çıktı, bu kötü mü?",
        a: "Hayır. Farklı sevgi dilleri ya da kavga tarzları ilişkinin kötü gittiğini göstermez; sadece birbirinizi anlamak için nereye bakmanız gerektiğini gösterir. Sonuçları bir tartışma konusu değil, sohbet konusu olarak görün.",
      },
    ],
  },
  {
    slug: "arkadaslik-testleri",
    baslik: "Arkadaşlık testleri",
    kisaAd: "Arkadaşlık",
    emoji: "🫶",
    renk: "#d9f99d",
    metaTitle: "Arkadaşlık Testleri ve Arkadaşlık Rehberleri",
    metaDescription:
      "Arkadaş grubundaki rolün ne, toksik arkadaş sen misin, sosyal pilin ne kadar? Arkadaşlık testleri, sınır koyma rehberleri ve hediye fikirleri.",
    ozet: "Gruptaki rolünü bul, sosyal enerjini ölç, yoran arkadaşlıklara nasıl sınır koyacağını öğren.",
    giris: [
      "Her arkadaş grubunun görünmez bir haritası vardır: planı kuran, son dakika iptal eden, gece üçte telefonu açan, kaosu başlatan. Bu rolleri biraz da şakayla konuşmak, grubun nasıl işlediğini anlamanın en kolay yolu. Arkadaşlarınla aynı testi çözüp sonuçlarınızı karşılaştırmak ise çoğu zaman beklenmedik itiraflara kapı açar.",
      "Ama arkadaşlık her zaman hafif değildir. Bazı ilişkiler her görüşmeden sonra seni yorgun bırakır, bazılarında hep veren taraf sensindir. Bazen de sorun karşı tarafta değil, enerjinin tükenmiş olmasındadır: davetleri iptal etmek seni kötü bir arkadaş yapmaz, belki sadece dinlenmeye ihtiyacın vardır.",
      "Bu sayfada arkadaşlıkla ilgili her şeyi bir araya getirdik. Testlerde gruptaki rolünü, toksik davranışlarının farkında olup olmadığını ve sosyal pilinin ne kadar dolu olduğunu ölçebilirsin. Rehberlerde toksik arkadaşlığın işaretlerini, “hayır” demeyi öğrenmeyi ve sosyal enerjini nasıl yöneteceğini anlattık. Bir arkadaşının doğum günü ya da yılbaşı hediye değişimi yaklaşıyorsa arkadaşa hediye rehberi de burada. Sonuçları gruba atmak serbest, ama kimseyi etiketlemek için değil, gülüşmek için.",
    ],
    testler: ["arkadas-grubundaki-rolun-testi", "toksik-arkadas-testi", "sosyal-pil-testi"],
    makaleler: ["toksik-arkadaslik", "arkadaslikta-sinir-koymak", "sosyal-enerji-rehberi"],
    hediyeRehberleri: ["arkadasa-hediye"],
    digerBaglantilar: [{ href: "/bunu-mu-o-mu", label: "Bunu mu O mu? (arkadaşlarla oyna)" }],
    sss: [
      {
        q: "Toksik arkadaş nasıl anlaşılır?",
        a: "Görüşmelerden sonra sürekli yorgun ya da değersiz hissediyorsan, başarılarına sevinmiyor, sırlarını başkalarına anlatıyor ya da hep kendi ihtiyaçlarını öne koyuyorsa dikkat etmekte fayda var. Toksik arkadaşlık rehberimiz işaretleri tek tek anlatıyor.",
      },
      {
        q: "Arkadaşıma kırmadan nasıl hayır derim?",
        a: "Kısa, net ve suçlamadan konuşmak işe yarar: “Bu hafta yapamayacağım ama seni görmek isterim, gelecek hafta olur mu?” gibi. Sınır koymak arkadaşlığı bitirmez, çoğu zaman uzun vadede korur.",
      },
      {
        q: "Arkadaşlarımla sonuçları karşılaştırabilir miyim?",
        a: "Evet. Test sonucunda oluşturduğun karşılaştırma linkini arkadaşına gönder; o da testi çözdüğünde iki sonucu yan yana görürsünüz.",
      },
    ],
  },
  {
    slug: "kisilik-testleri",
    baslik: "Kişilik testleri: kendini tanı",
    kisaAd: "Kişilik testleri",
    emoji: "🧠",
    renk: "#e9d5ff",
    metaTitle: "Kişilik Testleri: Kendini Tanımak İçin",
    metaDescription:
      "Bağlanma stilin, sosyal enerjin, flört tarzın, ne kadar inatçı ya da dramatik olduğun. Kendini tanımak için kişilik testleri ve rehberleri.",
    ozet: "Bağlanma stilinden sosyal enerjine, seni birkaç açıdan ölçen testler ve arkalarındaki fikirler.",
    giris: [
      "Kendini tanımak, çoğu zaman tek bir büyük soruyla değil küçük sorularla olur: Neden hep aynı tip insana çekiliyorum? Kalabalıktan sonra neden bu kadar yoruluyorum? Kavgada neden son sözü söylemeden duramıyorum? Bu sayfadaki testler tam olarak bu küçük sorulardan yola çıkıyor.",
      "Testlerimiz tek bir puan vermek yerine seni birkaç boyutta ölçer ve sonunda güçlü yanlarını, zorlandığın noktaları ve kimlerle iyi anlaştığını anlatır. Gerçek hayattan senaryolarla ilerledikleri için “Ben genelde ne yaparım?” diye düşünerek cevap vermen yeterli; doğru ya da yanlış şık yok.",
      "Bağlanma stili testi ilişkilerdeki yakınlık ve mesafe ihtiyacına, sosyal pil testi enerjini neyin doldurup neyin tükettiğine, flört tarzı testi ise ilk adımlardaki tavrına bakıyor. İnatçılık, dramatiklik, sevgi dili ve kavga tarzı testleri de gündelik davranışlarını mercek altına alıyor. Sonuçlarının arkasındaki fikri merak edersen bağlanma stilleri, sosyal enerji ve sevgi dilleri rehberlerini okuyabilirsin. Unutma: bunlar eğlenceli ve düşündürücü testler, bir psikolojik değerlendirmenin yerini tutmaz. Ama kendine dair küçük bir şey fark etmen için çoğu zaman yeterli olurlar.",
    ],
    testler: [
      "baglanma-stili-testi",
      "sosyal-pil-testi",
      "flort-tarzi-testi",
      "sevgi-dili-testi",
      "kavga-tarzi-testi",
      "ne-kadar-inatcisin-testi",
      "ne-kadar-dramatiksin-testi",
    ],
    makaleler: ["baglanma-stilleri-nedir", "sosyal-enerji-rehberi", "5-sevgi-dili"],
    elemeler: ["kariyer-ruyan"],
    digerBaglantilar: [{ href: "/burclar", label: "Burçlar ve burç uyumu" }],
    sss: [
      {
        q: "Bu kişilik testleri bilimsel mi?",
        a: "Testlerimiz bağlanma stilleri ya da sevgi dilleri gibi bilinen fikirlerden ilham alır ve sonuçları gerçekçi cevaplarla dengelenir, ama klinik ya da bilimsel bir ölçek değildir. Kendini düşünmek için eğlenceli bir başlangıç noktası olarak görmek en doğrusu.",
      },
      {
        q: "Sonucum her seferinde aynı mı çıkar?",
        a: "Benzer cevaplar verirsen benzer bir sonuç alırsın. Ama hayatındaki dönem, ruh hâlin ya da ilişkin değiştikçe cevapların da değişebilir; bu yüzden aylar sonra yeniden çözmek ilginç olabilir.",
      },
      {
        q: "Hangi testle başlamalıyım?",
        a: "İlişkilerini anlamak istiyorsan bağlanma stili testi, sosyal hayatını merak ediyorsan sosyal pil testi iyi bir başlangıç. Kısa ve hafif bir şey istiyorsan eğlenceli testlerimize de göz atabilirsin.",
      },
    ],
  },
  {
    slug: "eglenceli-testler",
    baslik: "Eğlenceli ve komik testler",
    kisaAd: "Eğlenceli testler",
    emoji: "🎉",
    renk: "#ffe066",
    metaTitle: "Eğlenceli ve Komik Testler, Eleme Oyunları",
    metaDescription:
      "Kahve siparişinle ruh yaşın, sofranla şehrin, ne kadar delulu ya da boomer olduğun. Arkadaşlarla paylaşmalık eğlenceli testler ve eleme oyunları.",
    ozet: "Ruh yaşın, ruhundaki şehir, delulu seviyen: kısa, komik ve paylaşmalık testler ile eleme oyunları.",
    giris: [
      "Bazen kendini derinlemesine sorgulamak değil, sadece gülmek istersin. Kahve siparişinin ruh yaşını ele verdiğini, kurduğun sofranın seni hangi şehre yakıştırdığını ya da bir “günaydın” mesajından düğün planı çıkarıp çıkarmadığını öğrenmek için bu sayfa tam yeri.",
      "Burada iki tür eğlence var. Seçim testlerinde soru yerine emoji kartları arasından seçim yapıyorsun: bir gün planlıyor, sofra kuruyor ya da tatil çantası hazırlıyorsun, sonucu biz tahmin ediyoruz. Senaryo testlerinde ise ne kadar delulu, boomer ya da mağara adamı olduğunu gündelik durumlarla ölçüyoruz. Hepsi birkaç dakikada bitiyor ve sonunda paylaşabileceğin bir kart çıkıyor.",
      "Eleme oyunları ise başka bir keyif: seçenekler ikişer ikişer karşılaşıyor, sen her turda birini seçiyorsun ve sonunda tek bir şampiyon kalıyor. Türk mutfağının, Türk tatlılarının ya da kahvaltılıkların şampiyonunu seçmek, arkadaş grubunda dakikalarca süren tartışmalar başlatabilir. Bir grup oyunu arıyorsan çiftler için hazırladığımız doğruluk mu cesaret mi de arkadaşlarla gayet iyi oynanıyor. Her gün yeni bir ikilem soran günün sorusu da kısa bir mola için birebir. Sonuçları ciddiye alma, ama arkadaşlarına göndermeyi de unutma.",
    ],
    testler: [
      "kahve-siparisi-ruh-yasi-testi",
      "sofra-kur-sehir-testi",
      "gun-planla-mevsim-testi",
      "tatil-cantasi-ask-testi",
      "ne-kadar-delulusun-testi",
      "boomer-testi",
      "magara-adami-testi",
      "hangi-tip-sevgilisin-testi",
    ],
    makaleler: ["delulu-ne-demek"],
    ciftOyunlari: ["dogruluk-mu-cesaret-mi"],
    elemeler: ["hangi-super-guc", "turk-mutfaginin-sampiyonu", "turk-tatlilarinin-sampiyonu", "en-iyi-kahvaltilik"],
    digerBaglantilar: [
      { href: "/bunu-mu-o-mu", label: "Bunu mu O mu?" },
      { href: "/gunun-sorusu", label: "Günün sorusu" },
      { href: "/ask-testi", label: "İsimle aşk testi" },
    ],
    sss: [
      {
        q: "En kısa test hangisi?",
        a: "Seçim testleri (ruh yaşı, mevsim, şehir ve tatil çantası) emoji kartlarla ilerlediği için birkaç dakikada bitiyor. Her test kartında soru sayısını ve tahmini süreyi görebilirsin.",
      },
      {
        q: "Eleme oyunu nasıl oynanır?",
        a: "Her turda iki seçenek karşına çıkar, birini seçersin. Seçtiğin bir sonraki tura geçer ve sonunda tek bir şampiyon kalır. Sonucu kartla paylaşıp arkadaşlarının şampiyonuyla karşılaştırabilirsin.",
      },
      {
        q: "Bu testlerin sonuçları ciddi mi?",
        a: "Hayır, bu sayfadaki testler eğlence için hazırlandı. Kendini daha derinlemesine tanımak istersen kişilik testleri sayfasına göz atabilirsin.",
      },
    ],
  },
  {
    slug: "flort-ve-ilk-bulusma",
    baslik: "Flört ve ilk buluşma",
    kisaAd: "Flört ve ilk buluşma",
    emoji: "☕",
    renk: "#fde2c7",
    metaTitle: "Flört ve İlk Buluşma: Testler ve İpuçları",
    metaDescription:
      "Flört tarzın ne, yeni bir ilişkiye hazır mısın? İlk buluşmada ne konuşulur, situationship ve ghosting nedir? Flört testleri ve rehberleri burada.",
    ozet: "Flört tarzını öğren, ilk buluşmaya hazırlan, belirsiz ilişkileri ve ghosting'i anla.",
    giris: [
      "Flört, ilişkinin en heyecanlı ve en belirsiz dönemi. Mesaja ne zaman cevap vermeli, ilk buluşmada ne konuşulmalı, birkaç haftadır görüştüğünüz kişiyle tam olarak ne oluyorsunuz? Bu sorular çoğu zaman bir arkadaşa atılan ekran görüntüleriyle cevaplanmaya çalışılır. Bu sayfa biraz daha düzenli bir yol sunuyor.",
      "Önce kendine bak: flört tarzı testi ilk adımı atan mı yoksa attıran mı olduğunu, ilişkiye hazır mısın testi kalbinin gerçekten yeni birine açık olup olmadığını gösteriyor. Delulu testi bir bakıştan koca bir hikâye kurup kurmadığını, situationship testi de içinde bulunduğun belirsiz ilişkinin nereye gittiğini anlamana yardım ediyor.",
      "Rehberlerde ilk buluşmada sohbeti akıtan soruları, situationship'ten nasıl çıkılacağını, ghosting'le nasıl başa çıkılacağını ve ilk haftalarda fark edilmesi gereken kırmızı bayrakları anlattık. Hayalindeki ilk buluşmayı ya da bir partnerde seni en çok çeken özelliği eleme oyunlarıyla seçebilir, buluşmada sessizlik çökerse sohbet kartlarından birkaç soru ödünç alabilirsin. Unutma, iyi bir ilk buluşmanın sırrı mükemmel cümleler değil; merak etmek ve karşındakini gerçekten dinlemek.",
    ],
    testler: ["flort-tarzi-testi", "iliskiye-hazir-misin-testi", "ne-kadar-delulusun-testi", "situationship-testi"],
    makaleler: [
      "ilk-bulusmada-ne-konusulur",
      "situationship-nedir",
      "ghosting-nedir",
      "delulu-ne-demek",
      "iliskide-red-flagler",
    ],
    ciftOyunlari: ["sohbet-kartlari"],
    elemeler: ["hayalindeki-ilk-bulusma", "partnerde-en-cekici-ozellik"],
    sss: [
      {
        q: "İlk buluşmada ne konuşulur?",
        a: "Evet ya da hayır ile bitmeyen açık uçlu sorular sohbeti akıtır: son zamanlarda heyecanlandığı bir şey, çocukken hayal ettiği meslek, en sevdiği şehir gibi. İlk buluşmada ne konuşulur rehberimizde 20 soru ve sessizlikle başa çıkma önerileri var.",
      },
      {
        q: "Situationship nedir?",
        a: "Sevgili olmadığınız ama sadece arkadaş da sayılmadığınız, adı konmamış ilişkiye situationship deniyor. Belirsizlik bir süre rahat gelebilir; ama biriniz daha fazlasını istiyorsa konuşmak gerekir.",
      },
      {
        q: "Ghosting'e uğradığımı nasıl anlarım?",
        a: "Düzenli konuştuğun biri açıklama yapmadan mesajlarına cevap vermeyi tamamen bırakıyorsa ghosting yaşıyor olabilirsin. Ghosting rehberimiz bunun neden yapıldığını ve kendini nasıl toparlayacağını anlatıyor.",
      },
      {
        q: "Flörtte ilk mesajı kim atmalı?",
        a: "Bunun bir kuralı yok. İlgilendiğini göstermek ilk adımı atanın değil, ikinizin de işi. Flört tarzı testi bu konuda nasıl davrandığını görmene yardımcı olabilir.",
      },
    ],
  },
  {
    slug: "ayrilik-ve-ex",
    baslik: "Ayrılık ve ex",
    kisaAd: "Ayrılık ve ex",
    emoji: "💔",
    renk: "#cdeffd",
    metaTitle: "Ayrılık ve Ex: Unutmak, Toparlanmak, Testler",
    metaDescription:
      "Ex'ini gerçekten unuttun mu, ona yazar mısın, yeni ilişkiye hazır mısın? Ayrılık sonrası testler ve toparlanmak için uygulanabilir rehberler.",
    ozet: "Ex'ini unutup unutmadığını test et, ayrılıktan sonra hayatını yeniden kurmak için rehberleri oku.",
    giris: [
      "Ayrılık, en çok gece yarısı hatırlanır. Profiline bir kez daha bakmak, eski mesajları okumak, “Bir kere yazsam ne olur?” diye düşünmek: bunların çoğu ayrılığın doğal bir parçası. Zor olan, ne zaman normal bir yasın ne zaman iyileşmeyi geciktiren bir alışkanlığın içinde olduğunu ayırt etmek.",
      "Bu sayfadaki testler o soruya biraz mizahla yaklaşıyor. Ex'ini unuttun mu testi story izleyenler listesine kadar uzanan küçük işaretlere bakıyor; ex'ine yazar mısın testi gece yarısı dürtülerini ölçüyor. Yeni bir ilişkiye hazır mısın testi ise kalbinin gerçekten yeni bir sayfaya açık olup olmadığını gösteriyor. Bağlanma stili testi de neden hep benzer ayrılıklar yaşadığını anlamana yardımcı olabilir.",
      "Rehberlerde iki farklı ihtiyaca cevap veriyoruz. Ex'i unutmak yazısı ayrılıktan sonra hangi duyguların normal olduğunu ve neyin iyileşmeyi geciktirdiğini anlatıyor. Ayrılık sonrası toparlanma rehberi ise daha pratik: sabah kalktığında ne yapacağını, günlük hayatı ve kendini yeniden nasıl kuracağını adım adım ele alıyor. İlişki açıklama yapılmadan bittiyse ghosting yazısı, adı hiç konmamış bir ilişkiden çıkıyorsan situationship yazısı da işine yarayabilir. Kendini çok zorlanmış hissediyorsan bir uzmandan destek almaktan çekinme.",
    ],
    testler: [
      "exini-unuttun-mu-testi",
      "exine-yazar-misin-testi",
      "iliskiye-hazir-misin-testi",
      "baglanma-stili-testi",
    ],
    makaleler: ["exi-unutmak", "ayrilik-sonrasi-toparlanma", "ghosting-nedir", "situationship-nedir"],
    sss: [
      {
        q: "Bir ex'i unutmak ne kadar sürer?",
        a: "Herkes için farklı. İlişkinin süresi, nasıl bittiği ve hayatındaki destek bu süreyi etkiler. Önemli olan zamanla daha az aklına gelmesi; aylar geçmesine rağmen günlük hayatını hâlâ zorluyorsa destek almayı düşünebilirsin.",
      },
      {
        q: "Ex'ime yazmalı mıyım?",
        a: "Yazmadan önce ne beklediğini kendine sor: gerçekten konuşulması gereken bir şey mi var, yoksa yalnızlık ya da merak mı? Gece yarısı verilen kararları sabaha bırakmak çoğu zaman iyi bir fikirdir.",
      },
      {
        q: "Ayrılıktan sonra yeni bir ilişkiye ne zaman hazır olurum?",
        a: "Eski ilişkiyi sürekli karşılaştırma ölçüsü olarak kullanmadığında ve yeni birini yalnızlığı doldurmak için değil, gerçekten tanımak için istediğinde. Yeni bir ilişkiye hazır mısın testi bu konuda fikir verebilir.",
      },
    ],
  },
  {
    slug: "aile-ve-evlilik",
    baslik: "Aile, evlilik ve kayınvalide",
    kisaAd: "Aile ve evlilik",
    emoji: "🏡",
    renk: "#fef3c7",
    metaTitle: "Aile, Evlilik ve Kayınvalide: Testler, Rehberler",
    metaDescription:
      "Kayınvalidenle ne kadar anlaşırsın, evlilik öncesi neler konuşulmalı? Partnerin ailesi, düğün, yeni ev ve aileye hediye üzerine testler ve rehberler.",
    ozet: "Kayınvalide uyumundan evlilik öncesi konuşmalara, düğün hayallerinden yeni eve hediyeye.",
    giris: [
      "Bir ilişki ciddileştikçe ikiden fazla kişiyi ilgilendirmeye başlar. Partnerin ailesiyle ilk tanışma, bayram ziyaretleri, bitmeyen tavsiyeler ve “Ne zaman evleniyorsunuz?” soruları bu dönemin tanıdık sahneleri. Bu sayfa, ilişkinin aileyle ve ortak bir hayatla kesiştiği noktaları bir araya getiriyor.",
      "Kayınvalide uyumu testi, partnerinin ailesiyle ilişkinde nasıl bir tavır takındığını mizahla ölçüyor. İlişkide ne kadar boomer olduğun ve kimin baskın olduğu testleri de geleneksel beklentilerle kendi tercihlerin arasında nerede durduğunu gösteriyor. Rehber tarafında partnerin ailesiyle hem saygılı hem sınırları olan bir ilişki kurmanın yollarını ve evlilik ya da birlikte yaşama öncesinde konuşulması gereken konuları anlattık: para, ev işleri, aileyle görüşme sıklığı ve gelecek planları. İlişkide kişisel alan yazısı da birlikte yaşamaya hazırlananlar için iyi bir tamamlayıcı.",
      "Daha hafif bir şey istersen hayalindeki düğünü, gelecekteki evini ve balayı rotanı eleme oyunlarıyla seçebilirsin; partnerinle ayrı ayrı oynayıp sonuçları karşılaştırmak oldukça eğlenceli. Anneye, babaya ya da yeni eve taşınan bir yakına hediye arıyorsan hediye rehberleri de burada.",
    ],
    testler: ["kayinvalide-uyumu-testi", "boomer-testi", "iliskide-kim-baskin-testi"],
    makaleler: ["partnerin-ailesiyle-tanisma", "evlilik-oncesi-konusulacaklar", "iliskide-kisisel-alan"],
    elemeler: ["hayalindeki-dugun", "gelecekteki-evini-sec", "balayi-rotani-sec"],
    hediyeRehberleri: ["anneye-hediye", "babaya-hediye", "ev-hediyesi"],
    sss: [
      {
        q: "Kayınvalideyle iyi geçinmenin yolu nedir?",
        a: "Saygılı ama net olmak. Küçük jestler ve ilgi ilişkiyi yumuşatır; sınır gerektiren konularda ise konuşmayı partnerinin kendi ailesiyle yapması genellikle daha iyi sonuç verir.",
      },
      {
        q: "Evlenmeden önce neler konuşulmalı?",
        a: "Para yönetimi, ev işlerinin paylaşımı, çocuk isteyip istemediğiniz, ailelerle görüşme sıklığı ve nerede yaşamak istediğiniz en sık atlanan konular. Evlilik öncesi konuşulacaklar rehberimiz bu konuşmaları kavgaya çevirmeden yapmanın yollarını anlatıyor.",
      },
      {
        q: "Partnerin ailesiyle ilk tanışmada nelere dikkat etmeli?",
        a: "Önceden partnerinden ailenin hassasiyetlerini öğrenmek, küçük bir hediye götürmek ve sohbette dinlemeye ağırlık vermek iyi bir başlangıç sağlar. Mükemmel olmaya çalışmak yerine samimi olmak daha çok iz bırakır.",
      },
    ],
  },
  {
    slug: "kavga-ve-iletisim",
    baslik: "İlişkide kavga ve iletişim",
    kisaAd: "Kavga ve iletişim",
    emoji: "🗯️",
    renk: "#fecaca",
    metaTitle: "İlişkide Kavga ve İletişim: Testler ve Rehberler",
    metaDescription:
      "Kavga ederken nasıl birisin, ne kadar inatçısın, ilişkide kim baskın? Kavga sonrası barışma, kişisel alan ve monotonluk üzerine testler ve rehberler.",
    ozet: "Kavga tarzını tanı, aynı tartışmayı her ay yaşamamak için iletişim rehberlerini oku.",
    giris: [
      "Kavga etmeyen çift yok. Asıl fark, kavganın nasıl yürüdüğünde ve sonrasında ne yaptığınızda. Biriniz sesini yükseltirken diğeri susuyorsa, biriniz hemen konuşmak isterken diğeri bir gün bekliyorsa, aslında aynı konuda değil, farklı kavga tarzları yüzünden tartışıyor olabilirsiniz.",
      "Bu sayfadaki testler önce kendi payını görmene yardım ediyor. Kavga tarzı testi çatışmada sesini mi yükselttiğini, konuyu mu değiştirdiğini yoksa mavi tikle mi cevap verdiğini ölçüyor. İnatçılık testi son sözü söyleme ihtiyacına, ilişkide kim baskın testi kararları kimin verdiğine, dramatiklik testi de küçük olayları ne kadar büyüttüğüne bakıyor.",
      "Rehberlerde kavga sonrası barışmanın ve sağlıklı tartışmanın yollarını, ilişkide kişisel alan ihtiyacının nasıl konuşulacağını ve rutine dönüşen ilişkiyi yeniden canlandırmanın fikirlerini anlattık. Uzak mesafe ilişkisi ve evlilik öncesi konuşmalar yazıları da iletişimin en çok sınandığı iki durumu ele alıyor. Zor bir konuyu açmakta zorlanıyorsanız sohbet kartları buz kırıcı olabilir. Hiçbir test ilişkinizi tek başına çözmez; ama aynı tartışmanın neden tekrar ettiğini fark etmek, onu bitirmenin ilk adımıdır.",
    ],
    testler: [
      "kavga-tarzi-testi",
      "ne-kadar-inatcisin-testi",
      "iliskide-kim-baskin-testi",
      "ne-kadar-dramatiksin-testi",
    ],
    makaleler: [
      "kavga-sonrasi-barisma",
      "iliskide-kisisel-alan",
      "iliskide-monotonluk",
      "uzak-mesafe-iliskisi",
      "evlilik-oncesi-konusulacaklar",
    ],
    ciftOyunlari: ["sohbet-kartlari"],
    sss: [
      {
        q: "Kavgadan sonra ilk adımı kim atmalı?",
        a: "Kim daha önce sakinleşiyorsa. İlk adımı atmak haksız olduğunu kabul etmek değil, ilişkiye öncelik verdiğini göstermektir. Kavga sonrası barışma rehberimiz bu konuşmayı nasıl açabileceğini anlatıyor.",
      },
      {
        q: "Hep aynı konuda kavga ediyoruz, ne yapmalıyız?",
        a: "Tekrar eden kavgalar genellikle yüzeydeki konudan çok altta yatan bir ihtiyaçla ilgilidir: görülmek, saygı, kişisel alan gibi. Sakin bir anda konuyu ihtiyaçlar üzerinden konuşmak döngüyü kırmaya yardımcı olur.",
      },
      {
        q: "İlişkide kişisel alan istemek sevgisizlik mi?",
        a: "Hayır. Yalnız kalmaya ihtiyaç duymak çoğu zaman enerjiyle ilgilidir, sevgiyle değil. Önemli olan bu ihtiyacı açıkça söylemek ve partnerine reddedilmiş hissettirmemek.",
      },
    ],
  },
  {
    slug: "red-flag-ve-toksik-iliski",
    baslik: "Red flag'ler ve toksik ilişkiler",
    kisaAd: "Red flag",
    emoji: "🚩",
    renk: "#fca5a5",
    metaTitle: "Red Flag ve Toksik İlişki: İşaretler, Testler",
    metaDescription:
      "İlişkideki red flag sen misin? Toksik ilişki ve toksik arkadaşlık işaretleri, kıskançlıkla kontrol arasındaki fark ve sınır koyma üzerine testler.",
    ozet: "Kendi kırmızı bayraklarına dürüstçe bak, toksik ilişkinin işaretlerini erken fark et.",
    giris: [
      "Herkes ex'inin red flag'lerini sayabilir. Kendi kırmızı bayraklarını görmek ise çok daha zor. Telefonu kontrol etmek, sessiz kalarak cezalandırmak, plan değişikliğinde kırılmak ya da her tartışmayı kazanmak zorunda hissetmek; bazen sağlıksız davranış kalıpları o kadar alışkanlık hâline gelir ki adını koymak bile güçleşir.",
      "Bu sayfada iki yönlü bakıyoruz. İlişkideki red flag sen misin testi ve toksik arkadaş testi kendi davranışlarına dürüstçe bakmanı istiyor. Mağara adamı testi sahiplenici ve eski usul tavırları mizahla ölçerken güven sorunu testi şüphenin nereden geldiğini gösteriyor. Eleme oyununda ise ghosting'den garsona kaba davranmaya kadar uzanan seçenekler arasından senin için en affedilmez kırmızı bayrağı seçiyorsun.",
      "Rehberlerde ilişkide erken fark edilmesi gereken on iki işareti ve sarı bayraklarla farklarını, toksik arkadaşlığın belirtilerini, kıskançlıkla kontrol arasındaki çizgiyi ve arkadaşlıkta sınır koymayı anlattık. Bir ilişkide sürekli korku, baskı ya da değersizlik hissediyorsan bu bir test sonucundan daha önemlidir: güvendiğin biriyle konuşmak ve gerekirse profesyonel destek almak en doğru adım. Bu sayfadaki içerikler farkındalık içindir, bir teşhis yerine geçmez.",
    ],
    testler: ["red-flag-testi", "toksik-arkadas-testi", "magara-adami-testi", "guven-sorunu-testi"],
    makaleler: [
      "iliskide-red-flagler",
      "toksik-arkadaslik",
      "kiskanclik-mi-sevgi-mi",
      "arkadaslikta-sinir-koymak",
      "ghosting-nedir",
    ],
    elemeler: ["en-affedilmez-red-flag"],
    sss: [
      {
        q: "Red flag ile sarı bayrak arasındaki fark ne?",
        a: "Sarı bayraklar dikkat edilmesi gereken ama konuşarak çözülebilecek davranışlardır. Red flag'ler ise kontrol, aşağılama ya da sürekli yalan gibi ilişkinin güvenliğini tehdit eden, tekrar eden kalıplardır.",
      },
      {
        q: "Toksik bir ilişkide olduğumu nasıl anlarım?",
        a: "Sürekli diken üstünde hissetmek, arkadaşlarından uzaklaştırılmak, kararlarının küçümsenmesi ve özrün hep senden beklenmesi önemli işaretlerdir. Kendini güvende hissetmiyorsan bir yakınınla ya da uzmanla konuşmak ilk adım olmalı.",
      },
      {
        q: "Kendi red flag'lerimi fark edersem ne yapmalıyım?",
        a: "Fark etmek zaten en zor kısmı. Hangi durumda tetiklendiğini gözlemlemek, partnerinle bunu açıkça konuşmak ve gerekirse destek almak değişimi kalıcı hâle getirir.",
      },
    ],
  },
  {
    slug: "romantizm-ve-sevgi-dilleri",
    baslik: "Romantizm ve sevgi dilleri",
    kisaAd: "Romantizm",
    emoji: "💌",
    renk: "#fbcfe8",
    metaTitle: "Romantizm ve Sevgi Dilleri: Test, Oyun, Hediye",
    metaDescription:
      "Sevgi dilin ne, ne kadar romantiksin? Sevgi dillerine göre hediye fikirleri, randevu çarkı ve sevgiliyle oynanacak oyunlar tek sayfada.",
    ozet: "Sevgi dilini keşfet, romantikliğini ölç, sevgiline onu gerçekten mutlu edecek jesti bul.",
    giris: [
      "Kimi “Seni seviyorum” duymak ister, kimi sadece bulaşıkların yıkanmasını. İnsanların sevgiyi gösterme ve hissetme biçimleri birbirinden çok farklı; bu farkı bilmemek, iki kişinin aynı anda sevgi verip ikisinin de sevilmediğini hissetmesine yol açabilir. Romantizm de bu yüzden pahalı jestlerden çok, karşındakinin dilini konuşmakla ilgili.",
      "Sevgi dili testi beş sevgi dilinden hangisinin sende baskın olduğunu, ne kadar romantiksin testi de romantizmi nasıl yaşadığını ölçüyor. Tatil çantası testi ise aşk hayatına daha eğlenceli bir yoldan bakıyor. Sonuçlarını sevgilinin sonuçlarıyla karşılaştırdığında birbirinize sevgiyi nasıl göstermeniz gerektiği çok daha netleşir. Rehberlerde beş sevgi dilini, sevgi diline göre hediye seçmeyi ve kilometrelerce uzaktan romantik kalmanın yollarını anlattık.",
      "Sözden eyleme geçmek istersen randevu çarkı bütçenize göre bir akşam planı seçiyor; Beni Ne Kadar Tanıyorsun oyunu da birbirinizi ne kadar dinlediğinizi gösteriyor. Sevgiliden gelecek en güzel mesajı ya da birlikte gidilecek konseri eleme oyunlarıyla seçebilirsiniz. Yıldönümü, Sevgililer Günü ya da sebepsiz bir sürpriz için hediye rehberleri de burada; 14 Şubat'a özel hazırladığımız Sevgililer Günü sayfasında ise oyunları, testleri ve randevu fikirlerini bir arada bulabilirsin.",
    ],
    testler: ["sevgi-dili-testi", "ne-kadar-romantiksin-testi", "tatil-cantasi-ask-testi"],
    makaleler: ["5-sevgi-dili", "sevgiliye-ne-hediye-alinir", "uzak-mesafe-iliskisi"],
    ciftOyunlari: ["randevu-carki", "beni-ne-kadar-taniyorsun"],
    elemeler: ["sevgiliden-gelecek-en-guzel-mesaj", "sevgilinle-gidilecek-konser", "balayi-rotani-sec"],
    hediyeRehberleri: [
      "sevgililer-gunu-hediyesi",
      "yildonumu-hediyesi",
      "kiz-arkadasa-hediye",
      "erkek-arkadasa-hediye",
    ],
    digerBaglantilar: [{ href: "/sevgililer-gunu", label: "Sevgililer Günü sayfası" }],
    sss: [
      {
        q: "5 sevgi dili nedir?",
        a: "Onay sözleri, kaliteli zaman, hediye, hizmet ve fiziksel temas. Çoğu insanda bir ya da iki tanesi baskındır. Sevgi dili testiyle seninkini, 5 sevgi dili rehberiyle de partnerininkini nasıl anlayacağını öğrenebilirsin.",
      },
      {
        q: "Sevgilime romantik bir sürpriz için ne yapabilirim?",
        a: "Onun sevgi diline uygun bir şey seç: onay sözlerini seven biri için el yazısı bir mektup, kaliteli zamana önem veren biri için telefonsuz bir akşam planı. Karar veremiyorsanız randevu çarkı bütçenize uygun bir fikir seçer.",
      },
      {
        q: "Romantik olmayan biri romantik olmayı öğrenebilir mi?",
        a: "Evet. Romantizm büyük jestlerden çok dikkatle ilgilidir: karşındakinin neyi sevdiğini hatırlamak ve bunu küçük şeylerle göstermek. Bu da pratikle gelişen bir beceri.",
      },
    ],
  },
];

export function getKonu(slug: string): Konu | undefined {
  return konular.find((k) => k.slug === slug);
}

/** Konuya bağlanan içerik sayısı (diğer bağlantılar hariç) */
export function konuIcerikSayisi(k: Konu): number {
  return (
    k.testler.length +
    k.makaleler.length +
    (k.ciftOyunlari?.length ?? 0) +
    (k.elemeler?.length ?? 0) +
    (k.hediyeRehberleri?.length ?? 0)
  );
}
