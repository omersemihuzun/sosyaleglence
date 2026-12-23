import type { Test } from "@/lib/types";

export const exeYazar: Test = {
  slug: "exine-yazar-misin-testi",
  title: "Ex'ine Yazar mısın?",
  summary:
    "Gece 02.00, ortak playlist, izlenen story, doğum günü bildirimi. Parmakların klavyeye ne kadar yakın? Ex'ine yazma ihtimalini ölçüyoruz.",
  intro:
    'Ayrılık bitti, ama telefon hâlâ orada: Story izleme listesinde tanıdık bir isim, "3 yıl önce bugün" bildirimi, taslakta bekleyen bir "Uyudun mu?" 14 senaryoda ilk içgüdünü seç. Kimse seni yargılamıyor, telefonunu da kimse elinden almıyor; sadece ölçüyoruz.',
  emoji: "📲",
  color: "#7B1FA2",
  category: "ilişki",
  eklendi: "2026-12-05",
  metaDescription:
    "Ex'ine yazar mısın? Gece mesajları, story izleme, doğum günleri ve ortak playlist: 14 senaryoyla nostalji, merak, yalnızlık ve gururunu ölç.",
  headline: {
    label: "Ex'ine yazma ihtimalin",
    mode: "toplam",
    weights: { nostalji: 1, merak: 1, yalnizlik: 1, gurur: 1 },
  },
  dimensions: [
    { id: "nostalji", label: "Nostalji", low: "Geçmiş geçmişte kaldı", high: "Her şarkıda bir anı" },
    { id: "merak", label: "Merak", low: "Ne yaptığı umurunda değil", high: "Story'ler tek tek izlenir" },
    { id: "yalnizlik", label: "Gece yalnızlığı", low: "Geceler sakin geçer", high: "Saat 02.00'de parmaklar kaşınır" },
    { id: "gurur", label: "Gurur ve ego", low: "Kanıtlayacak bir şeyin yok", high: "Son söz benim olmalı" },
  ],
  questions: [
    {
      text: "Saat 02.00, uyuyamıyorsun ve telefon elinde.",
      options: [
        { text: "Bir podcast açar, telefonu şarja bırakırım.", scores: {} },
        { text: '"Uyudun mu?" yazar, silerim; sonra yine yazarım.', scores: { yalnizlik: 2, nostalji: 1 } },
        { text: "Profiline girer, en son ne paylaşmış bakarım.", scores: { merak: 2, yalnizlik: 1 } },
        { text: "Eski fotoğraflarımıza dalarım, bir saat geçer.", scores: { nostalji: 2, yalnizlik: 1 } },
      ],
    },
    {
      text: "Ex'in story'ni izlemiş, hem de listenin en başında.",
      options: [
        { text: "Fark ederim ama bir anlam yüklemem.", scores: {} },
        { text: "Ben de onunkini izlerim; izlediğimi görsün.", scores: { gurur: 2, merak: 1 } },
        { text: "Neden izledi? Bütün gece bunu düşünürüm.", scores: { merak: 2, yalnizlik: 1 } },
        { text: "İçim ısınır; demek ki o da unutmamış.", scores: { nostalji: 2, gurur: 1 } },
      ],
    },
    {
      text: "Spotify'da ikinizin ortak playlist'i karşına çıktı.",
      options: [
        { text: "Atlarım; şarkılar güzel ama artık yeni listem var.", scores: {} },
        { text: "Baştan sona dinlerim, her şarkıda bir anı.", scores: { nostalji: 2, yalnizlik: 1 } },
        { text: "Listeye yeni şarkı eklemiş mi diye kontrol ederim.", scores: { merak: 2, nostalji: 1 } },
        { text: "Silmem; benim eklediğim şarkılar ona da kalsın.", scores: { gurur: 2, nostalji: 1 } },
      ],
    },
    {
      text: "Telefon hatırlattı: Bugün ex'inin doğum günü.",
      options: [
        { text: "İçimden iyi dileklerde bulunur, günüme bakarım.", scores: {} },
        { text: '"İyi ki doğdun" yazarım; nezaketen, başka bir şey değil.', scores: { nostalji: 2, gurur: 1 } },
        { text: "Yazmam ama kimlerin kutladığına tek tek bakarım.", scores: { merak: 2, yalnizlik: 1 } },
        { text: "O benimkinde yazmamıştı; ben de yazmam, ödeşiriz.", scores: { gurur: 2, merak: 1 } },
      ],
    },
    {
      text: 'Ortak bir arkadaşın "Ex\'in seni sordu" dedi.',
      options: [
        { text: '"Selam söyle" derim, konu orada kapanır.', scores: {} },
        { text: "Ne dedi, nasıl dedi, yüzü nasıldı? Hepsini sorarım.", scores: { merak: 2, nostalji: 1 } },
        { text: '"Çok iyiyim, hatta harikayım" diye iletmesini isterim.', scores: { gurur: 2, merak: 1 } },
        { text: "O gece biraz yalnız hissederim, mesaj kutusunu açarım.", scores: { yalnizlik: 2, nostalji: 1 } },
      ],
    },
    {
      text: "Ex'in yeni biriyle fotoğraf paylaştı.",
      options: [
        { text: "Mutlu olsun; benim de kendi hayatım var.", scores: {} },
        { text: "Yeni kişinin profilini en eski fotoğrafa kadar incelerim.", scores: { merak: 2, gurur: 1 } },
        { text: "Ben de hemen eğlenceli bir akşamdan fotoğraf atarım.", scores: { gurur: 2, yalnizlik: 1 } },
        { text: "Bizim de böyle fotoğraflarımız vardı diye galeriyi açarım.", scores: { nostalji: 2, yalnizlik: 1 } },
      ],
    },
    {
      text: "Cuma akşamı planın iptal oldu, evde tek başınasın.",
      options: [
        { text: "Sevdiğim diziyi açar, kendime güzel bir akşam yaparım.", scores: {} },
        { text: "Eskiden cuma akşamlarımız nasıldı diye düşünürüm.", scores: { nostalji: 2, yalnizlik: 1 } },
        { text: '"Naber, ne yapıyorsun?" yazmak için parmaklarım kaşınır.', scores: { yalnizlik: 2, merak: 1 } },
        { text: "Hayatımın ne kadar güzel olduğunu story'de gösteririm.", scores: { gurur: 2, yalnizlik: 1 } },
      ],
    },
    {
      text: "Telefonunun hafızası doldu; eski mesajlaşmalarınız çok yer kaplıyor.",
      options: [
        { text: "Silerim; yer açılır, ben de hafiflerim.", scores: {} },
        { text: "Silmeden önce son bir kez baştan okurum.", scores: { nostalji: 2, merak: 1 } },
        { text: "Kavgada haklı olduğum yerlerin ekran görüntüsünü saklarım.", scores: { gurur: 2, nostalji: 1 } },
        { text: "Başka şeyleri silerim; o mesajlara dokunamam.", scores: { yalnizlik: 2, nostalji: 1 } },
      ],
    },
    {
      text: 'Aylar sonra ex\'inden mesaj geldi: "Selam, nasılsın?"',
      options: [
        { text: "Kısa ve kibar bir cevap veririm, sohbeti uzatmam.", scores: {} },
        { text: "Üç saat beklerim; hemen cevap vermek bana yakışmaz.", scores: { gurur: 2, merak: 1 } },
        { text: "Neden şimdi yazdı? Cevaptan önce profiline bakarım.", scores: { merak: 2, gurur: 1 } },
        { text: "Hemen cevap veririm; sohbet sabaha kadar sürer.", scores: { yalnizlik: 2, nostalji: 1 } },
      ],
    },
    {
      text: "Oturduğun kafede sizin şarkınız çalmaya başladı.",
      options: [
        { text: "Güzel şarkı; sohbetime kaldığım yerden devam ederim.", scores: {} },
        { text: "Gözlerim dalar, o güne geri dönerim.", scores: { nostalji: 2, yalnizlik: 1 } },
        { text: "Kısa bir video çekip story'ye koyarım; görürse görsün.", scores: { gurur: 2, nostalji: 1 } },
        { text: "Onun da bu aralar bu şarkıyı dinleyip dinlemediğine bakarım.", scores: { merak: 2, yalnizlik: 1 } },
      ],
    },
    {
      text: "Bir düğünde ex'inle aynı masaya düştün.",
      options: [
        { text: "Selamlaşırım, masadaki diğerleriyle sohbet ederim.", scores: {} },
        { text: "Ne kadar iyi olduğumu göstermek için pistten inmem.", scores: { gurur: 2, merak: 1 } },
        { text: "Göz ucuyla sürekli ne yaptığını izlerim.", scores: { merak: 2, nostalji: 1 } },
        { text: 'Düğün dönüşü "Seni görmek iyi geldi" yazarım.', scores: { yalnizlik: 2, nostalji: 1 } },
      ],
    },
    {
      text: 'Instagram anı bildirimi: "3 yıl önce bugün", ikinizin fotoğrafı.',
      options: [
        { text: "Bildirimi kapatırım; geçmiş geçmişte güzel.", scores: {} },
        { text: "Bakarım, gülümserim, bir süre ekrana takılırım.", scores: { nostalji: 2, merak: 1 } },
        {
          text: 'Gece olunca "Hatırlıyor musun?" diye göndermek geçer aklımdan.',
          scores: { yalnizlik: 2, nostalji: 1 },
        },
        { text: "Onun da aynı anıyı görüp görmediğini merak ederim.", scores: { merak: 2, gurur: 1 } },
      ],
    },
    {
      text: 'Arkadaşların "Sakın yazma" deyip telefonunu elinden aldı.',
      options: [
        { text: "Gerek yoktu ama sağ olsunlar, niyetim yoktu zaten.", scores: {} },
        { text: "Haklılar; ama telefon geri gelince taslağa bakarım.", scores: { yalnizlik: 2, nostalji: 1 } },
        { text: "Yazmayacaktım zaten; ben yazan değil, yazılan tarafım.", scores: { gurur: 2, yalnizlik: 1 } },
        { text: "Yazmam ama son görülmesine bir bakmama izin verin.", scores: { merak: 2, yalnizlik: 1 } },
      ],
    },
    {
      text: "Yeni biriyle ilk buluşmadasın ve konu bir şekilde ex'ine geldi.",
      options: [
        { text: "Kısaca anlatır, konuyu bugüne getiririm.", scores: {} },
        { text: "Farkında olmadan yarım saat ondan bahsederim.", scores: { nostalji: 2, yalnizlik: 1 } },
        { text: "Ne kadar iyi atlattığımı özellikle vurgularım.", scores: { gurur: 2, nostalji: 1 } },
        { text: "Eve dönünce ex'imin bu akşam ne yaptığına bakarım.", scores: { yalnizlik: 2, merak: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "defteri-kapatmis",
      name: "Defteri Kapatmış",
      emoji: "📕",
      tagline: "Story'si izlense de, şarkınız çalsa da parmakların klavyeye uzanmıyor.",
      profile: { nostalji: 10, merak: 10, yalnizlik: 10, gurur: 10 },
      color: "#2E7D32",
      description: [
        "O defter senin için kapanmış. Ortak playlist karşına çıkınca atlıyor, doğum gününde içinden iyi dilekler geçirip gününe bakıyor, story izleme listesindeki tanıdık isme anlam yüklemiyorsun. Gece 02.00'de telefonun şarjda, sen uykudasın.",
        "Bu, hiç sevmediğin anlamına gelmiyor; sadece geçmişi geçmişte bırakabiliyorsun. Ne kanıtlayacak bir şeyin var ne de merak edecek. Kendi hayatının ana karakteri sensin ve bu çok iyi bir şey.",
        "Tek dikkat etmen gereken şey şu: Kapatılmış defterlerin bazen hiç okunmamış sayfaları olur. Ara sıra bir şarkıda takılırsan bunu kendine yasaklama; hissetmek geri dönmek demek değil.",
      ],
      strengths: [
        "Ayrılıkları sağlıklı biçimde geride bırakıyorsun",
        "Yeni ilişkilere temiz bir sayfayla başlıyorsun",
        "Gece kararlarıyla kendini zor durumda bırakmıyorsun",
      ],
      watchOut: [
        "Duyguları hızlı kapatmak bazılarını yarım bırakabilir",
        "Yeni partnerine fazla mesafeli görünebilirsin",
      ],
      bestMatch: "playlist-arkeologu",
    },
    {
      id: "playlist-arkeologu",
      name: "Playlist Arkeoloğu",
      emoji: "🎧",
      tagline: "Her şarkıda bir anı, her fotoğrafta bir sezon. Yazmasan da çok hatırlıyorsun.",
      profile: { nostalji: 80, merak: 30, yalnizlik: 30, gurur: 25 },
      color: "#C2185B",
      description: [
        "Ortak playlist'i baştan sona dinleyen, anı bildirimine bir süre takılıp kalan, eski mesajları silmeden önce son bir kez okuyan sensin. Ex'ini değil belki, ama o dönemi, o şarkıları, o cuma akşamlarını özlüyorsun.",
        'Nostalji güzel bir duygu ve sende çoğu zaman şefkatli bir hatırlama olarak kalıyor. Ama geçmişi fazla parlatmak, gerçekte neden bittiğini unutturabilir. Bir doğum günü mesajı da "nezaketen" başlayıp uzun bir sohbete dönüşebilir.',
        "Anıların seninle kalsın ama bir kutuya koy: O playlist'i arşivle, yeni bir liste başlat. Yeni şarkıların da bir gün anı olacağını unutma.",
      ],
      strengths: [
        "Yaşadıklarına değer veriyor, şefkatle hatırlıyorsun",
        "Duygusal derinliğin ilişkilerine anlam katıyor",
        "Kin tutmuyor, güzel yanları görebiliyorsun",
      ],
      watchOut: ["Geçmişi olduğundan güzel hatırlayabilirsin", "Nezaket mesajları kapıyı yeniden aralayabilir"],
      bestMatch: "defteri-kapatmis",
    },
    {
      id: "story-dedektifi",
      name: "Story Dedektifi",
      emoji: "🔍",
      tagline: "Yazmıyorsun ama her story'yi, her son görülmeyi, her yeni takipçiyi biliyorsun.",
      profile: { nostalji: 30, merak: 80, yalnizlik: 30, gurur: 25 },
      color: "#1565C0",
      description: [
        "Mesaj atmıyorsun, ama istihbarat masası açık. Kimlerin doğum gününü kutladığını, yeni kişinin en eski fotoğrafını, playlist'e eklenen şarkıları biliyorsun. Ex'in seni sorduğunda da \"Ne dedi, nasıl dedi?\" diye ayrıntıya iniyorsun.",
        "Merak çok insani; bir hikâyenin sonunu bilmek istiyorsun. Ama her bakış küçük bir yara kabuğunu kaldırıyor ve senin zihnin, onun hayatına gereğinden fazla yer ayırıyor. Üstelik bakmak bazen yazmanın ilk adımı oluyor.",
        "Bir haftalığına dene: Sessize al, profiline girme. İlk günler zor gelecek ama merakın besin bulamayınca hızla küçülüyor. Dedektiflik yeteneğini yeni hikâyelere sakla.",
      ],
      strengths: [
        "Detaycı, dikkatli ve gözlemcisin",
        "Duygularını kontrol altında tutmaya çalışıyorsun",
        "Dürtüyle mesaj atıp pişman olmuyorsun",
      ],
      watchOut: ["Sürekli bakmak ayrılığı uzatır", "Gördüklerinden yanlış hikâyeler kurabilirsin"],
      bestMatch: "defteri-kapatmis",
    },
    {
      id: "gece-yazari",
      name: "Gece 02.00 Yazarı",
      emoji: "🌙",
      tagline: 'Gündüz çok iyisin. Gece yarısından sonra ise taslakta bir "Uyudun mu?" var.',
      profile: { nostalji: 30, merak: 25, yalnizlik: 80, gurur: 30 },
      color: "#283593",
      description: [
        'Gündüz her şey yolunda: İşin, arkadaşların, planların var. Ama plan iptal olup ev sessizleşince ya da saat 02.00\'yi geçince parmakların klavyeye kayıyor. "Uyudun mu?" yazıp siliyor, sonra yeniden yazıyorsun.',
        "Bu mesajların çoğu ex'ine değil, yalnızlığa yazılıyor aslında. O an ihtiyacın olan şey bir ses, bir yakınlık; ex'in de en tanıdık numara. Ama sabah gelen cevap (ya da gelmeyen cevap) çoğu zaman geceden daha ağır oluyor.",
        "Kendine bir kural koy: Gece yarısından sonra yazmak istersen önce bir arkadaşına yaz ya da notlara yaz, sabah tekrar oku. Sabah hâlâ göndermek istiyorsan belki gerçekten söyleyecek bir şeyin vardır.",
      ],
      strengths: [
        "Duygularını bastırmıyor, hissettiğini kabul ediyorsun",
        "Bağ kurmaya ve yakınlığa değer veriyorsun",
        "Kırgınlık yerine sıcaklıkla hatırlıyorsun",
      ],
      watchOut: ["Gece mesajları sabah pişmanlığa dönebilir", "Yalnızlığı ex'le doldurmak iyileşmeyi geciktirir"],
      bestMatch: "defteri-kapatmis",
    },
    {
      id: "son-sozcu",
      name: "Son Sözcü",
      emoji: "🦚",
      tagline: "Yazan değil, yazılan tarafsın. Ama izlediğini görmesini de istersin.",
      profile: { nostalji: 25, merak: 30, yalnizlik: 30, gurur: 80 },
      color: "#00838F",
      description: [
        "Sen ex'ine yazmazsın; o yazsın. Mesajı üç saat bekletiyor, kavgada haklı olduğun yerlerin ekran görüntüsünü saklıyor, yeni fotoğrafına daha eğlenceli bir fotoğrafla cevap veriyorsun. Kazanan taraf olmak senin için önemli.",
        "Gurur seni dürtüsel mesajlardan koruyor; bu iyi bir şey. Ama dikkat: Story'leri onun görmesi için atıyor, düğünde onun izlediğini düşünerek dans ediyorsan, ex'in hâlâ hayatının seyircisi demektir.",
        "Gerçek son söz, artık izleyiciye ihtiyaç duymamaktır. Bir sonraki paylaşımında kendine sor: Bunu o görmeseydi de atar mıydım? Cevap evetse, işte o zaman gerçekten kazandın.",
      ],
      strengths: [
        "Kendine saygın yüksek, kolay boyun eğmiyorsun",
        "Dürtüsel mesajlarla kendini küçük düşürmüyorsun",
        "Ayrılıktan sonra kendine yatırım yapıyorsun",
      ],
      watchOut: ["Gurur, hâlâ önemsediğini gizleyen bir maske olabilir", "Kazanma isteği ayrılığı uzatabilir"],
      bestMatch: "playlist-arkeologu",
    },
    {
      id: "mesaj-coktan-gitti",
      name: "Mesaj Çoktan Gitti",
      emoji: "📨",
      tagline: "Nostalji, merak, gece yalnızlığı ve gurur aynı anda: Bu testi bitirmeden yazmış olabilirsin.",
      profile: { nostalji: 72, merak: 72, yalnizlik: 70, gurur: 70 },
      color: "#6A1B9A",
      description: [
        "Bu testin şampiyonu sensin. Playlist'i dinliyor, story'leri izliyor, gece 02.00'de taslak yazıyor ve bütün bunları yaparken bir yandan da \"O yazsın\" diyorsun. Bu kadar dürtü bir aradayken mesajın gitmesi an meselesi.",
        "Büyük ihtimalle bu hikâye senin için tam kapanmadı ve bunda utanılacak bir şey yok. Ama her duygunun ayrı ayrı ex'e çıkan bir kapısı olunca, iyileşme yolu da sürekli dolambaçlı hâle geliyor.",
        "Yazmadan önce tek bir soru sor: Ne istiyorum? Barışmak mı, bir cevap mı, yoksa sadece bu gece yalnız olmamak mı? Cevabını bildiğinde mesajın gerçekten gerekli olup olmadığını da bileceksin.",
      ],
      strengths: [
        "Duygularını yoğun ve dürüst yaşıyorsun",
        "İlişkilerine ciddi emek ve bağlılık katıyorsun",
        "Kolay unutmayan, sadık bir kalbin var",
      ],
      watchOut: [
        "Dürtüyle atılan mesajlar eski yaraları açabilir",
        "Kapanmamış hikâye yeni ilişkine gölge düşürebilir",
      ],
      bestMatch: "defteri-kapatmis",
    },
  ],
};
