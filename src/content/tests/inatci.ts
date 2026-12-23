import type { Test } from "@/lib/types";

export const inatci: Test = {
  slug: "ne-kadar-inatcisin-testi",
  title: "İlişkide Ne Kadar İnatçısın?",
  summary:
    'Navigasyona rağmen sağa dönmek, önce kimin yazacağı, 2019\'daki o olay. İlişkide "keçi" seviyeni ölçüyoruz.',
  intro:
    'Restoran seçiminden tatil planına, küslükten mobilya düzenine kadar ilişkinin her köşesinde küçük bir inat savaşı saklı. 14 senaryoda ilk içgüdünü seç; kimse "haklısın" demeni beklemiyor, sadece ölçüyoruz.',
  emoji: "🐐",
  color: "#6D4C41",
  category: "ilişki",
  eklendi: "2026-12-22",
  metaDescription:
    "İlişkide ne kadar inatçısın? Haklı çıkma ihtiyacı, geri adım atmama, bildiğini okuma ve unutmama: 14 senaryoyla inatçılık seviyeni öğren.",
  headline: {
    label: "İnatçılık seviyen",
    mode: "toplam",
    weights: { hakli: 1, gurur: 1, bildigim: 1, hafiza: 1 },
  },
  dimensions: [
    { id: "hakli", label: "Haklı çıkma", low: "Haklı olmak şart değil", high: "Son sözü ben söylerim" },
    { id: "gurur", label: "Geri adım atmama", low: "Özür dilemek kolay", high: "Önce o yazsın" },
    { id: "bildigim", label: "Bildiğini okuma", low: "Fikrini değiştirebilirsin", high: "Ben bildiğimi yaparım" },
    { id: "hafiza", label: "Kayıt defteri", low: "Kapanan konu kapanır", high: "2019'daki olayı unutmadım" },
  ],
  questions: [
    {
      text: "Arabadasınız; navigasyon sola dön diyor, sen sağın daha kısa olduğuna eminsin.",
      options: [
        { text: "Navigasyona uyarım, bir bildiği vardır.", scores: {} },
        { text: "Sağa dönerim; yanılırsam da bunu kabul etmem.", scores: { bildigim: 2, gurur: 1 } },
        { text: "Sağa döner, haklı çıkınca bunu üç kez söylerim.", scores: { hakli: 2, bildigim: 1 } },
        { text: 'Sola dönerim ama "Geçen sefer de böyle kaybolduk" derim.', scores: { hafiza: 2, hakli: 1 } },
      ],
    },
    {
      text: "Akşam ne yiyeceğinize bir türlü karar veremiyorsunuz.",
      options: [
        { text: "Onun seçtiği yere gideriz, bir dahakini ben seçerim.", scores: {} },
        { text: "İkna olana kadar kendi seçtiğim yeri anlatırım.", scores: { bildigim: 2, hakli: 1 } },
        { text: "Onun seçtiği yere gideriz; yemek kötüyse söylerim.", scores: { hakli: 2, hafiza: 1 } },
        { text: "Önerimi bir kez söylerim; reddederse aç kalırım.", scores: { gurur: 2, bildigim: 1 } },
      ],
    },
    {
      text: "Tartışmada sesini yükselttin, sonra aslında haksız olduğunu fark ettin.",
      options: [
        { text: 'Hemen "Haklısın, özür dilerim" derim.', scores: {} },
        { text: "Haksız olduğumu bilirim ama özrü ondan beklerim.", scores: { gurur: 2, hakli: 1 } },
        { text: "Konuyu başka bir noktaya çeker, yine haklı çıkarım.", scores: { hakli: 2, gurur: 1 } },
        { text: "Haksızım ama onun eski bir hatasını da hatırlatırım.", scores: { hafiza: 2, gurur: 1 } },
      ],
    },
    {
      text: "Küs kaldınız ve iki gündür ikiniz de yazmıyorsunuz.",
      options: [
        { text: "Ben yazarım; kimin önce yazdığı önemli değil.", scores: {} },
        { text: "Telefon elimde ama ilk ben yazmam, prensip meselesi.", scores: { gurur: 2, bildigim: 1 } },
        { text: 'Yazarım ama ilk cümlem "Sen haksızdın" olur.', scores: { hakli: 2, gurur: 1 } },
        { text: "Yazmam; bu küslük de deftere ayrıca not edilir.", scores: { hafiza: 2, gurur: 1 } },
      ],
    },
    {
      text: "Sevgilin mobilyaların yerini değiştirmek istiyor; sen şimdiki düzenden memnunsun.",
      options: [
        { text: "Deneyelim, beğenmezsek geri alırız.", scores: {} },
        { text: "Kabul etmem; bu ev böyle güzel, nokta.", scores: { bildigim: 2, gurur: 1 } },
        { text: 'Kabul ederim ama koltuk sığmayınca "Demiştim" derim.', scores: { hakli: 2, hafiza: 1 } },
        { text: 'Kabul ederim ama yıllarca "Eskisi daha iyiydi" derim.', scores: { hafiza: 2, bildigim: 1 } },
      ],
    },
    {
      text: "Bir filmin finalini konuşuyorsunuz: Sana göre mutlu son, ona göre hüzünlü.",
      options: [
        { text: "İkimizin de haklı olabileceği bir son, bence güzel.", scores: {} },
        { text: "İnternette yorum arar, kanıtı ekranına gönderirim.", scores: { hakli: 2, bildigim: 1 } },
        { text: "Ne söylerse söylesin kendi yorumumdan vazgeçmem.", scores: { bildigim: 2, gurur: 1 } },
        { text: 'Haklı olsa bile "Peki" demem, konuyu değiştiririm.', scores: { gurur: 2, hakli: 1 } },
      ],
    },
    {
      text: "Sevgilin bir alışkanlığından rahatsız olduğunu söyledi.",
      options: [
        { text: "Dinlerim, değiştirebileceğim bir şeyse değiştiririm.", scores: {} },
        { text: '"Ben böyleyim, beni böyle tanıdın" derim.', scores: { bildigim: 2, gurur: 1 } },
        { text: "Önce onun alışkanlıklarını sıralarım; listem hazır.", scores: { hafiza: 2, hakli: 1 } },
        { text: "Haklı olabilir ama önce söyleme şeklinden özür dilesin.", scores: { gurur: 2, hakli: 1 } },
      ],
    },
    {
      text: "Arkadaşlarınızın yanında sevgilin seni bir konuda düzeltti.",
      options: [
        { text: "Düzelttiği şey doğruysa teşekkür eder, gülerim.", scores: {} },
        { text: "Orada susarım ama kırıldığımı belli eder, özür beklerim.", scores: { gurur: 2, hakli: 1 } },
        { text: "Hemen telefondan kaynak açıp haklı olduğumu gösteririm.", scores: { hakli: 2, bildigim: 1 } },
        { text: "O anı bir kenara yazarım; sırası gelince hatırlatırım.", scores: { hafiza: 2, gurur: 1 } },
      ],
    },
    {
      text: "Birlikte bir kutu oyunu oynuyorsunuz ve sen kaybettin.",
      options: [
        { text: "Tebrik ederim, rövanşı başka bir akşama bırakırım.", scores: {} },
        { text: "Kurallarda bir hata olduğunu kanıtlamaya çalışırım.", scores: { hakli: 2, bildigim: 1 } },
        { text: 'Kaybettiğimi kabul etmem; "Şans eseri" derim.', scores: { gurur: 2, hakli: 1 } },
        { text: "Skoru not ederim; bu yenilgi unutulmayacak.", scores: { hafiza: 2, gurur: 1 } },
      ],
    },
    {
      text: "Sevgilin hafta sonu için bir plan yaptı ama sen başka bir şey istiyorsun.",
      options: [
        { text: "Bu sefer onun planına uyarım, sıradaki benim.", scores: {} },
        { text: "Kendi planımı yaparım; isterse o da gelir.", scores: { bildigim: 2, gurur: 1 } },
        { text: "Gelirim ama kendi planımın daha iyi olduğunu belli ederim.", scores: { hakli: 2, bildigim: 1 } },
        { text: "Gelirim ama bunu bir sonraki tartışmada kullanırım.", scores: { hafiza: 2, hakli: 1 } },
      ],
    },
    {
      text: 'Tartışma uzadı ve sevgilin sonunda "Tamam, sen haklısın" dedi.',
      options: [
        { text: "Rahatlarım, konuyu kapatırız.", scores: {} },
        { text: '"Gönülsüz söyledin, düzgünce tekrar et" derim.', scores: { hakli: 2, gurur: 1 } },
        { text: "Yetmez; gerçekten anladığını görmeden yumuşamam.", scores: { gurur: 2, hakli: 1 } },
        { text: "Bu itirafı kaydederim; ileride çok işe yarar.", scores: { hafiza: 2, hakli: 1 } },
      ],
    },
    {
      text: "Sevgilin yeni bir hobi denemeni öneriyor, ama sen pek hevesli değilsin.",
      options: [
        { text: "Bir kere denerim, belki severim.", scores: {} },
        { text: '"Benim hoşuma gitmez" der, denemem bile.', scores: { bildigim: 2, gurur: 1 } },
        { text: "Denerim ama kötü olduğunu kanıtlamak için.", scores: { hakli: 2, bildigim: 1 } },
        { text: "Denerim ama o da benimkini denememişti, hatırlatırım.", scores: { hafiza: 2, hakli: 1 } },
      ],
    },
    {
      text: "Tatil planı yapıyorsunuz: Sen deniz istiyorsun, o dağ evi.",
      options: [
        { text: "Yarısı deniz, yarısı dağ; ortası bulunur.", scores: {} },
        { text: "Deniz olmadan tatil mi olur? Burada pazarlık yok.", scores: { bildigim: 2, gurur: 1 } },
        { text: "Denizin neden daha mantıklı olduğunu tablo yapıp anlatırım.", scores: { hakli: 2, bildigim: 1 } },
        { text: "Geçen yıl onun dediği olmuştu; bu yıl sıra bende.", scores: { hafiza: 2, bildigim: 1 } },
      ],
    },
    {
      text: "Sevgilin, aylar önce yaptığın bir şey yüzünden hâlâ kırgın olduğunu söylüyor.",
      options: [
        { text: "Tekrar özür dilerim, ne hissettiğini dinlerim.", scores: {} },
        { text: "O konu kapandı; bir daha özür dilemem.", scores: { gurur: 2, bildigim: 1 } },
        { text: "Kırgınlığını anlarım ama o gün de aynısını yapardım.", scores: { bildigim: 2, gurur: 1 } },
        { text: "O eski bir konuyu açtıysa ben de onunkileri açarım.", scores: { hafiza: 2, gurur: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "esnek-bambu",
      name: "Esnek Bambu",
      emoji: "🎋",
      tagline: "Rüzgâr nereden eserse es, sen eğilirsin ama kırılmazsın.",
      profile: { hakli: 10, gurur: 10, bildigim: 10, hafiza: 10 },
      color: "#2F7D6D",
      description: [
        'Senin için ilişki bir kazanma yarışı değil. Haksız olduğunda "Haklısın" demek, küslükte ilk yazan olmak ya da navigasyona güvenmek sana zor gelmiyor. Tartışmalar seninle uzamıyor, kapanan konular da gerçekten kapanıyor.',
        "Bu esneklik ilişkiye büyük bir huzur katıyor. Sevgilin seninle konuşurken savunmaya geçmek zorunda kalmıyor; fikirlerini rahatça söyleyebiliyor. Uzlaşma senin doğal hâlin.",
        'Yalnız dikkat: Her seferinde eğilen taraf olmak zamanla seni görünmez kılabilir. Gerçekten önemsediğin konularda "Bu benim için önemli" demek inat değil, kendine saygıdır.',
      ],
      strengths: [
        "Tartışmaları uzatmadan çözebiliyorsun",
        "Özür dilemekte ve fikir değiştirmekte zorlanmıyorsun",
        "Kin tutmuyor, temiz sayfa açabiliyorsun",
      ],
      watchOut: [
        "Hep sen geri adım atarsan ihtiyaçların ihmal edilebilir",
        "Önemli konularda bile kendi fikrini geri çekebilirsin",
      ],
      bestMatch: "bildigini-okuyan",
    },
    {
      id: "son-soz-bende",
      name: "Son Söz Bende",
      emoji: "🎤",
      tagline: "Tartışma bitmez; sen haklı çıkınca biter.",
      profile: { hakli: 80, gurur: 30, bildigim: 30, hafiza: 25 },
      color: "#C62828",
      description: [
        'Sen tartışmanın avukatısın. Kaynak açarsın, kanıt sunarsın, tablolar yaparsın; ve haklı çıktığın an bunu en az üç kez dile getirirsin. "Demiştim" cümlesi senin için küçük bir zafer marşı.',
        "Bu, keskin bir zekâya ve adalet duygusuna işaret ediyor. Mantıklı düşünüyor, yanlış bilgiye göz yummuyorsun. Ama ilişkide haklı çıkmak ile mutlu olmak her zaman aynı şey değil. Her tartışmayı kazanan taraf, bazen ilişkiyi kaybedebilir.",
        'Bir dahaki sefere haklı olduğun bir konuda "Demiştim" demeden önce bir saniye dur ve "Bunu söylemek bize ne kazandırır?" diye sor. Bazen en güçlü hamle, haklıyken sessiz kalmaktır.',
      ],
      strengths: [
        "Mantıklı ve ikna edicisin",
        "Doğruyu söylemekten çekinmiyorsun",
        "Fikirlerini sağlam gerekçelerle savunuyorsun",
      ],
      watchOut: [
        "Haklı çıkmak, sevgilinin duygularının önüne geçebilir",
        "Tartışmalar kazanılacak bir maça dönüşebilir",
      ],
      bestMatch: "esnek-bambu",
    },
    {
      id: "once-o-yazsin",
      name: "Önce O Yazsın",
      emoji: "🏰",
      tagline: "Telefon elinde, mesaj taslakta, ama ilk adım asla senden gelmez.",
      profile: { hakli: 30, gurur: 80, bildigim: 25, hafiza: 30 },
      color: "#4A148C",
      description: [
        'Gururun senin kalen. Haksız olduğunu bilsen bile ilk özrü dilemek, küslükte ilk yazmak ya da "Peki" demek sana neredeyse imkânsız geliyor. İçinden barışmak istesen de dışarıdan hiç belli etmiyorsun.',
        "Bunun arkasında çoğu zaman kırılganlık var: Geri adım atmak sana zayıflık gibi geliyor. Ama ilişkide kimin önce yazdığını kimse saymaz; asıl sayılan, kimin ne kadar süre sessiz kaldığıdır. Uzayan küslükler, çözülebilecek küçük sorunları büyütüyor.",
        'Küçük bir deneme: Bir sonraki küslükte ilk mesajı sen at, ama sadece "Konuşalım mı?" yaz. Gururun zarar görmeyecek; hatta muhtemelen sevgilin sana daha çok değer verecek.',
      ],
      strengths: [
        "Öz saygın yüksek, kolay ezilmiyorsun",
        "Sınırlarını koruyabiliyorsun",
        "Duygusal krizlerde dışarıdan sakin görünüyorsun",
      ],
      watchOut: ["Küslükler gereğinden uzun sürebilir", "Özür dileyememek sevgilini yalnız hissettirebilir"],
      bestMatch: "esnek-bambu",
    },
    {
      id: "bildigini-okuyan",
      name: "Bildiğini Okuyan",
      emoji: "🧭",
      tagline: "Harita, navigasyon, sevgilinin önerisi: Hepsi saygıdeğer, ama yol senin yolun.",
      profile: { hakli: 30, gurur: 25, bildigim: 80, hafiza: 30 },
      color: "#1565C0",
      description: [
        'Kararlarında kendi pusulana güveniyorsun. Restoran, tatil, ev düzeni ya da hafta sonu planı fark etmez; neyi sevdiğini biliyorsun ve kolay kolay vazgeçmiyorsun. "Ben böyleyim" senin için bir slogan değil, bir yaşam biçimi.',
        "Bu netlik, kararsız birinin yanında harika bir denge yaratıyor. Ne istediğini bilen biriyle olmak çoğu zaman güven verici. Ama her konuda kendi yolunda yürüdüğünde sevgilin kendi fikirlerinin önemsizleştiğini hissedebilir.",
        'Bir hafta boyunca küçük bir deney yap: Önemsiz kararlarda ilk teklifi sevgiline bırak ve "Olur, deneyelim" de. Hiç denemediğin bir yemeğin, bir yolun ya da bir hobinin hoşuna gitmesi seni şaşırtabilir.',
      ],
      strengths: ["Kararlı ve netsin", "Ne istediğini biliyor ve söylüyorsun", "Baskı altında kolay savrulmuyorsun"],
      watchOut: ["Sevgilinin fikirleri ikinci planda kalabilir", "Yeni deneyimlere kapıyı erkenden kapatabilirsin"],
      bestMatch: "esnek-bambu",
    },
    {
      id: "kara-kapli-defter",
      name: "Kara Kaplı Defter",
      emoji: "📒",
      tagline: "Affedersin, ama unutmazsın; 2019'daki o olay hâlâ sayfa 47'de.",
      profile: { hakli: 25, gurur: 30, bildigim: 30, hafiza: 80 },
      color: "#37474F",
      description: [
        "Hafızan ilişkinin en iyi arşivi. Kimin hangi gün ne dediği, hangi planın kimin yüzünden bozulduğu, hangi restoranı kimin seçtiği; hepsi kayıtlı. Bir tartışmada eski bir olayı tam zamanında hatırlatmak senin özel yeteneğin.",
        "Bu, ayrıntılara verdiğin önemi ve adalet duygunu gösteriyor. Ama ilişkide bir hesap defteri tutmak, her yeni tartışmanın eski yüklerle birlikte gelmesi demek. Sevgilin bir kez yaptığı hatanın yıllarca peşini bırakmayacağını hissederse, açılmak yerine kapanmayı seçebilir.",
        "Defterini tamamen yakmana gerek yok; sadece bazı sayfaları kapatmayı dene. Bir konu konuşulup çözüldüyse, bir sonraki tartışmada onu masaya koymamaya söz ver. Bu senin için bir kayıp değil, bir rahatlama olacak.",
      ],
      strengths: [
        "Ayrıntıları ve önemli anları hatırlıyorsun",
        "Örüntüleri fark edip tekrar eden sorunları görebiliyorsun",
        "Adalet duygun güçlü",
      ],
      watchOut: ["Eski konular her tartışmayı büyütebilir", "Sevgilin hatalarının hiç silinmeyeceğini hissedebilir"],
      bestMatch: "esnek-bambu",
    },
    {
      id: "tam-keci",
      name: "Tam Keçi",
      emoji: "🐐",
      tagline: "Haklısın, geri adım atmazsın, bildiğini okursun ve hiçbir şeyi unutmazsın.",
      profile: { hakli: 72, gurur: 72, bildigim: 70, hafiza: 70 },
      color: "#5D4037",
      description: [
        "Bu testin şampiyonu sensin. Haklı çıkana kadar tartışıyor, ilk özrü asla dilemiyor, kararlarda bildiğini okuyor ve eski hesapları da özenle saklıyorsun. Keçiler bile senin karşında bir an duraksar.",
        "Bunun iyi bir yanı var: Kolay kolay pes etmiyor, inandığın şey için sonuna kadar duruyorsun. Ama ilişkide bu kararlılık, karşındakinin her konuda duvara tosladığını hissetmesine yol açabilir. İki kişinin olduğu yerde sürekli tek kişinin dediği olunca, diğeri sessizce uzaklaşır.",
        'Hepsini birden bırakman gerekmiyor. Bu hafta tek bir şey dene: Bir kez "Haklısın" de, bir kez ilk mesajı sen at ya da bir kez eski bir konuyu açmadan tartışmayı bitir. Keçiler de bazen yokuş aşağı iner.',
      ],
      strengths: [
        "Kararlısın ve kolay pes etmiyorsun",
        "İnandığın şeyin arkasında duruyorsun",
        "Ayrıntıları ve gerekçeleri iyi takip ediyorsun",
      ],
      watchOut: ["Sevgilin her tartışmada kaybettiğini hissedebilir", "Küçük anlaşmazlıklar gereksiz yere büyüyebilir"],
      bestMatch: "esnek-bambu",
    },
  ],
};
