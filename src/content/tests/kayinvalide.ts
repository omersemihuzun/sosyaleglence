import type { Test } from "@/lib/types";

export const kayinvalide: Test = {
  slug: "kayinvalide-uyumu-testi",
  title: "Kayınvalidenle Ne Kadar Anlaşırsın?",
  summary:
    "Habersiz pazar ziyareti, bayram sırası, tuzu az yemek, aile WhatsApp grubu. Partnerinin ailesiyle aranızdaki gerilim seviyesini ölçüyoruz.",
  intro:
    'Partnerini seviyorsun, peki onun ailesi? Kapıda börekle beliren kayınvalide, bayram sabahı "önce kime gidiyoruz" krizi, mutfakta yeri değişen tencereler... 14 aile senaryosunda ilk içgüdünü seç. Kimse seni yargılamıyor; kayınvaliden de sonucu görmeyecek, söz.',
  emoji: "🫖",
  color: "#B5651D",
  category: "ilişki",
  eklendi: "2026-12-05",
  metaDescription:
    "Kayınvalidenle ne kadar anlaşırsın? Aile ziyaretleri, bayramlar, mutfak, sınırlar ve hediyeler: 14 senaryoyla partnerinin ailesiyle uyumunu öğren.",
  headline: {
    label: "Aile cephesindeki gerilim seviyen",
    mode: "toplam",
    weights: { sinir: 1, alingan: 1, mesafe: 1, rekabet: 1 },
  },
  dimensions: [
    { id: "sinir", label: "Sınır çizgisi", low: "Kapın herkese açık", high: "Önce haber verilir" },
    { id: "alingan", label: "Alınganlık", low: "Lafı üstüne almazsın", high: "Her cümlede ima ararsın" },
    { id: "mesafe", label: "Mesafe", low: "Pazar kahvaltısı müdavimi", high: "Bayramdan bayrama" },
    { id: "rekabet", label: "Rekabet", low: "Herkes kendi alanında", high: "Benim sarmam daha güzel" },
  ],
  questions: [
    {
      text: "Pazar sabahı, haber vermeden kapı çaldı: Kayınvaliden elinde börekle kapıda.",
      options: [
        { text: "Çayı demlerim; börek varsa misafir başımın üstünde.", scores: {} },
        { text: 'Buyur ederim ama partnerime "Bir dahakine haber verilsin" derim.', scores: { sinir: 2, alingan: 1 } },
        { text: "Kapıyı partnerim açsın; ben tam o sırada duşa girerim.", scores: { mesafe: 2, sinir: 1 } },
        { text: "Börek güzel ama benim yaptığım keki de mutlaka tadacak.", scores: { rekabet: 2, alingan: 1 } },
      ],
    },
    {
      text: "Bayram sabahı geldi. Önce hangi aileye gidilecek?",
      options: [
        { text: "Hangisi yakınsa oradan başlarız, sırası dert değil.", scores: {} },
        { text: "Geçen bayram onlara gittik, bu sefer sıra bizimkilerde.", scores: { rekabet: 2, sinir: 1 } },
        { text: "Kısa bir el öpmeye uğrarız, öğlene kalmadan kalkarız.", scores: { mesafe: 2, sinir: 1 } },
        { text: "Önce onlara gidersek ailem ne düşünür diye kırılırım.", scores: { alingan: 2, rekabet: 1 } },
      ],
    },
    {
      text: 'Davet ettiğin akşam yemeğinde kayınvaliden tadına bakıp "Tuzu biraz az olmuş" dedi.',
      options: [
        { text: "Haklıymış; tuzluğu uzatırım, olur böyle şeyler.", scores: {} },
        { text: "Bütün akşam o cümleyi kafamda evirip çeviririm.", scores: { alingan: 2, mesafe: 1 } },
        { text: "Bir dahaki yemekte onunkini geçecek bir tarif bulurum.", scores: { rekabet: 2, alingan: 1 } },
        { text: 'Gülümseyip "Biz evde az tuzlu yiyoruz" derim.', scores: { sinir: 2, rekabet: 1 } },
      ],
    },
    {
      text: "Partnerinin ailesinin WhatsApp grubuna eklendin.",
      options: [
        { text: "Her sabah gelen çiçekli günaydınlara kalp atarım.", scores: {} },
        { text: "Grubu sessize alırım, haftada bir göz gezdiririm.", scores: { mesafe: 2, sinir: 1 } },
        { text: "Paylaştığım fotoğrafa kimse tepki vermezse bozulurum.", scores: { alingan: 2, rekabet: 1 } },
        { text: "Özel konularımız gruba taşınmasın diye baştan konuşurum.", scores: { sinir: 2, mesafe: 1 } },
      ],
    },
    {
      text: 'Kayınpederin yeni evinizi gezdi: "Bu kiraya bu ev mi? Kazıklanmışsınız" dedi.',
      options: [
        { text: "Gülerim; belki haklıdır, bir dahakine onunla bakarız.", scores: {} },
        { text: "Bozulurum; evimize sevinmek yerine kusur buldu.", scores: { alingan: 2, mesafe: 1 } },
        { text: '"Biz memnunuz" der, ev konusunu nazikçe kapatırım.', scores: { sinir: 2, alingan: 1 } },
        { text: "Hemen ne kadar iyi pazarlık ettiğimizi anlatırım.", scores: { rekabet: 2, sinir: 1 } },
      ],
    },
    {
      text: "Kayınvaliden size geldiğinde mutfaktaki tencerelerin yerini değiştirmiş.",
      options: [
        { text: "Daha mantıklı olmuş; o düzende kalabilir.", scores: {} },
        { text: "Gittikten sonra hepsini sessizce eski yerine koyarım.", scores: { mesafe: 2, sinir: 1 } },
        { text: "Bir dahaki gelişinde mutfağa ben girerim, ona yer kalmaz.", scores: { rekabet: 2, sinir: 1 } },
        { text: 'Bir şey demem ama "Beceremiyor mu sandı?" diye içerlerim.', scores: { alingan: 2, rekabet: 1 } },
      ],
    },
    {
      text: "Her pazar kahvaltısı partnerinin ailesinde yapılıyor; artık adet oldu.",
      options: [
        { text: "Severim; hazır sofra, sıcak çay, kim hayır der?", scores: {} },
        { text: "Ayda bire indirmeyi teklif ederim, bizim de pazarımız olsun.", scores: { sinir: 2, mesafe: 1 } },
        { text: '"İşim var" diye bazı haftalar bahane bulup kaçarım.', scores: { mesafe: 2, alingan: 1 } },
        { text: "Giderim ama ben de bir şey yaparım; sofrada benimki de olsun.", scores: { rekabet: 2, alingan: 1 } },
      ],
    },
    {
      text: 'Kayınvaliden partnerine "Zayıflamışsın, iyi bakılmıyor musun?" dedi.',
      options: [
        { text: '"O zaman daha sık gelelim" der, gülüp geçerim.', scores: {} },
        { text: "Bu laf bana; günlerce aklımdan çıkmaz.", scores: { alingan: 2, rekabet: 1 } },
        { text: 'Partnerime "Annene sen cevap ver" derim, ben karışmam.', scores: { mesafe: 2, sinir: 1 } },
        { text: "Ertesi hafta partnerime iki kat yemek yaparım, görsün.", scores: { rekabet: 2, alingan: 1 } },
      ],
    },
    {
      text: "Doğum gününde kayınvaliden sana bir kazak aldı; hiç tarzın değil.",
      options: [
        { text: "Teşekkür ederim; onlara giderken giyerim, kalp kırılmasın.", scores: {} },
        { text: "Tarzımı bu kadar mı tanımıyor diye içten içe bozulurum.", scores: { alingan: 2, mesafe: 1 } },
        { text: "Fişini rica ederim; değiştirmek benim tercihim.", scores: { sinir: 2, alingan: 1 } },
        { text: "Onun doğum gününde öyle bir hediye alırım ki fark anlaşılır.", scores: { rekabet: 2, mesafe: 1 } },
      ],
    },
    {
      text: 'Akraba toplantısında herkesin önünde "Torun ne zaman?" sorusu geldi.',
      options: [
        { text: '"Önce bir kedi alalım, bakalım" der, gülerek geçiştiririm.', scores: {} },
        { text: '"Bu bizim kararımız" der, nazik ama net konuşurum.', scores: { sinir: 2, rekabet: 1 } },
        { text: "Mutfağa çay koymaya gider, konu kapanana kadar dönmem.", scores: { mesafe: 2, alingan: 1 } },
        { text: "Kuzenle kıyaslanınca bozulur, yol boyunca konuşmam.", scores: { alingan: 2, rekabet: 1 } },
      ],
    },
    {
      text: "Yaz tatili planlıyorsunuz; partnerinin annesi ve babası da gelmek istiyor.",
      options: [
        { text: "Gelsinler; kalabalık daha eğlenceli olur.", scores: {} },
        { text: "Bir hafta değil, iki gün gelsinler; otel de ayrı olsun.", scores: { sinir: 2, mesafe: 1 } },
        { text: "Kırılmasınlar diye kabul eder, tatil boyunca gerilirim.", scores: { alingan: 2, mesafe: 1 } },
        { text: "Gelsinler ama rotayı ben çizerim; tatilin patronu benim.", scores: { rekabet: 2, sinir: 1 } },
      ],
    },
    {
      text: "Düğün hazırlığında partnerinin ailesi salonu kendileri seçmek istiyor.",
      options: [
        { text: "Onlar için önemliyse seçsinler, benim için sorun değil.", scores: {} },
        { text: "Bu bizim düğünümüz; kararı ikimiz veririz.", scores: { sinir: 2, rekabet: 1 } },
        { text: "Salon onlardan, menü bizden; her şey yarı yarıya.", scores: { rekabet: 2, sinir: 1 } },
        { text: "Fikrimi soran olmadı diye küser, hazırlıklardan çekilirim.", scores: { mesafe: 2, alingan: 1 } },
      ],
    },
    {
      text: "Kayınvaliden telefonla seni hiç aramıyor, hep partnerini arıyor.",
      options: [
        { text: "Normal, çocuğunu arıyor; selamımı iletsin yeter.", scores: {} },
        { text: "Beni hiç aramıyor; demek ki beni pek sevmiyor.", scores: { alingan: 2, mesafe: 1 } },
        { text: "İyi ki; telefonda uzun sohbet bana göre değil.", scores: { mesafe: 2, sinir: 1 } },
        { text: "Bayramda ilk ben ararım; ilgide kimse beni geçemez.", scores: { rekabet: 2, alingan: 1 } },
      ],
    },
    {
      text: "Bayram sofrasında kayınpederin tuttuğun takıma laf attı, masa güldü.",
      options: [
        { text: "Ben de onun takımına takılırım; sofrada maç olur.", scores: {} },
        { text: "Sofrada futbol konuşulmaz derim, konuyu değiştiririm.", scores: { sinir: 2, mesafe: 1 } },
        { text: "Tartışmayı kazanmadan o masadan kalkmam.", scores: { rekabet: 2, sinir: 1 } },
        { text: "Gülmüş gibi yaparım ama eve dönerken suratım asıktır.", scores: { alingan: 2, mesafe: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "ailenin-gozbebegi",
      name: "Ailenin Gözbebeği",
      emoji: "🥰",
      tagline: "Börekle gelen misafire çay, tuzsuz yemeğe tuzluk: Seninle anlaşmamak imkânsız.",
      profile: { sinir: 10, alingan: 10, mesafe: 10, rekabet: 10 },
      color: "#2E7D5B",
      description: [
        "Partnerinin ailesi seni çoktan evlat edinmiş olabilir. Habersiz gelen misafire çay demliyor, yemeğine yapılan yorumu gülümseyerek karşılıyor, aile grubundaki çiçekli günaydınlara kalp atıyorsun. Laflar senin üstünde iz bırakmıyor.",
        "Bu rahatlık sana da ailene de iyi geliyor: Bayram sofrasında gerilim yok, pazar kahvaltıları keyifli, bayram sırası dert değil. Sen aileyi bir kalabalık değil, ilişkinin sıcak bir uzantısı olarak görüyorsun.",
        "Dikkat etmen gereken tek şey: Hiç hayır dememek bir gün yorabilir. Kendi pazarına, kendi düzenine ihtiyaç duyduğunda bunu söylemek ayıp değil. Sevilmek için her şeye evet demek zorunda değilsin.",
      ],
      strengths: [
        "Aile ortamına kolayca uyum sağlıyorsun",
        "Lafları üstüne almadan, gülerek geçebiliyorsun",
        "Aileler arasında köprü kuruyorsun",
      ],
      watchOut: ["Kendi ihtiyaçlarını sürekli erteleyebilirsin", "Hayır diyememek zamanla içinde birikebilir"],
      bestMatch: "sinir-muhafizi",
    },
    {
      id: "sinir-muhafizi",
      name: "Sınır Muhafızı",
      emoji: "🚧",
      tagline: "Kapın açık, ama zili çalmadan değil. Sevgiyle çizilmiş net sınırların var.",
      profile: { sinir: 80, alingan: 30, mesafe: 30, rekabet: 25 },
      color: "#3F51B5",
      description: [
        "Partnerinin ailesini seviyorsun ama kendi evinin, kendi kararlarının sahibi olduğunu da unutmuyorsun. Ziyaretten önce haber, düğün kararı ikinizde, torun sorusuna nazik ama net bir cevap. Senin için sınır, saygının ta kendisi.",
        "Bu netlik uzun vadede ilişkini koruyor: Kimse neyin beklendiğini tahmin etmek zorunda kalmıyor. Ama bazı aileler için kapının zille açılması mesafe gibi algılanabilir; özellikle sıcak, kalabalık ailelerde.",
        "Sınırlarını korurken arada bir sürpriz kapı aç: Sen davet et, sen ara, sen börek götür. Sınırı olan birinin kendiliğinden gelen sıcaklığı, aileler tarafından çok daha değerli bulunur.",
      ],
      strengths: [
        "Evinin ve ilişkinin sınırlarını sağlıklı koruyorsun",
        "Gerginliği büyümeden, net konuşarak çözüyorsun",
        "Partnerinle aynı takımda durmayı biliyorsun",
      ],
      watchOut: ["Netliğin soğukluk gibi algılanabilir", "Sıcak ailelerde kurallar mesafe yaratabilir"],
      bestMatch: "ailenin-gozbebegi",
    },
    {
      id: "ima-dedektifi",
      name: "İma Dedektifi",
      emoji: "🔎",
      tagline: '"Tuzu az olmuş" dendi, sen bütün gece satır arası okudun.',
      profile: { sinir: 30, alingan: 80, mesafe: 30, rekabet: 25 },
      color: "#AD1457",
      description: [
        'Kayınvalidenin her cümlesinin altında bir ima arıyorsun. "Tuzu az olmuş" sadece tuz değil, "Zayıflamışsın" sadece kilo değil, aramamak da sadece unutmak değil. Söylenenler bir gün geçiyor ama sende bir hafta kalıyor.',
        "Bu hassasiyet aslında kabul görme isteğinden geliyor: Bu ailede yerinin olduğunu hissetmek istiyorsun. Ama her lafı kişisel almak seni yoruyor ve karşı tarafı da ne diyeceğini bilemez hâle getirebiliyor.",
        'Bir dahaki sefere bir laf canını sıktığında, kafanda çevirmeden önce partnerine sor: "Annen bunu nasıl kastetti?" Çoğu zaman ima sandığın şey, sadece bir annenin beceriksiz ilgi cümlesi çıkacak.',
      ],
      strengths: [
        "İnsanların duygularına karşı çok hassassın",
        "Aile içinde yerine önem veriyor, emek harcıyorsun",
        "Ortamdaki gerilimi herkesten önce fark ediyorsun",
      ],
      watchOut: ["Her lafı kişisel almak seni yıpratabilir", "Söylenmeyen kırgınlıklar mesafeye dönüşebilir"],
      bestMatch: "ailenin-gozbebegi",
    },
    {
      id: "bayramdan-bayrama",
      name: "Bayramdan Bayrama Misafir",
      emoji: "🧳",
      tagline: "Grup sessizde, el öpmeye kısa ziyaret: Aileyi seviyorsun, ama uzaktan.",
      profile: { sinir: 30, alingan: 25, mesafe: 80, rekabet: 30 },
      color: "#607D8B",
      description: [
        "Partnerinin ailesiyle aran kötü değil, sadece pek yakın değil. WhatsApp grubu sessizde, bayram ziyareti kısa, telefon görüşmeleri partnerinde. Kapı çaldığında duşa girmek de senin klasik hamlen.",
        "Bu mesafe sana huzur veriyor; çatışma çıkmıyor, kimse kimseye karışmıyor. Ama aile tarafı bunu ilgisizlik olarak okuyabilir ve bütün yük partnerinin omzuna kalabilir. Aradaki köprüyü tek başına o taşıyor olabilir.",
        "Küçük adımlar yeter: Ayda bir kısa bir telefon, bir bayram sofrasında biraz daha uzun oturmak, gruba ara sıra bir fotoğraf. Mesafeni korurken var olduğunu göstermek, ilişkine düşündüğünden çok iyi gelir.",
      ],
      strengths: [
        "Gereksiz tartışmalara girmiyorsun",
        "Kendi hayatını ve düzenini koruyorsun",
        "Aile işlerine karışmayarak huzur sağlıyorsun",
      ],
      watchOut: ["Mesafen ilgisizlik olarak okunabilir", "Aile yükünün tamamı partnerine kalabilir"],
      bestMatch: "ailenin-gozbebegi",
    },
    {
      id: "mutfak-rakibi",
      name: "Mutfak Rakibi",
      emoji: "🍲",
      tagline: "Onun sarması güzel, ama seninki daha güzel. Bunu herkes bilmeli.",
      profile: { sinir: 30, alingan: 30, mesafe: 25, rekabet: 80 },
      color: "#E65100",
      description: [
        "Kayınvalidenle aranızda tatlı (bazen pek de tatlı olmayan) bir yarış var. Börekle gelirse sen kekle karşılık veriyorsun, tuz yorumu yapılırsa bir sonraki yemekte rövanş alıyorsun. Bayram sırasından düğün menüsüne kadar skor tabelası hep açık.",
        "Bu rekabet aslında partnerin için en iyisini sunma isteğinden geliyor ve çoğu zaman sofraya güzel yemekler olarak yansıyor. Ama yarışın ortasında kalan partnerin, iki taraftan birini seçmek zorundaymış gibi hissedebilir.",
        "Skor tutmayı bir akşamlığına bırak ve kayınvalidenden bir tarif iste. Onu ustan ilan etmek, yarışı kazanmaktan çok daha fazla kapı açar. Üstelik sarmanın sırrını da öğrenmiş olursun.",
      ],
      strengths: [
        "Emek veriyor, partnerin için en iyisini sunmak istiyorsun",
        "Enerjin ve hevesin aile ortamını canlandırıyor",
        "Haksızlığa uğradığında sesini çıkarabiliyorsun",
      ],
      watchOut: ["Partnerin iki taraf arasında sıkışabilir", "Yarış dili gerginliği kalıcı hâle getirebilir"],
      bestMatch: "sinir-muhafizi",
    },
    {
      id: "soguk-savas",
      name: "Soğuk Savaş Cephesi",
      emoji: "⚔️",
      tagline: "Sınır sende, alınganlık sende, mesafe ve rekabet de sende. Bayramlar biraz gergin.",
      profile: { sinir: 72, alingan: 72, mesafe: 70, rekabet: 70 },
      color: "#5D4037",
      description: [
        "Partnerinin ailesiyle aranızda ilan edilmemiş bir soğuk savaş var. Sınırlarını keskin çiziyor, lafları üstüne alıyor, mesafeyi koruyor ve gerektiğinde mutfakta rövanşı alıyorsun. Bayram sofrası senin için biraz diplomasi masası.",
        "Bunun altında büyük ihtimalle kendi yerini, evini ve ilişkini koruma isteği var. Haksız da sayılmazsın; bazı aileler gerçekten zor. Ama her cephede aynı anda savaşmak en çok seni ve partnerini yoruyor.",
        "Tek bir cepheden ateşkes ilan ederek başla: Bu hafta bir lafı üstüne alma ya da bir kahvaltıya gönüllü git. Soğuk savaşlar çoğu zaman büyük zaferlerle değil, küçük jestlerle biter.",
      ],
      strengths: [
        "Kendini ve ilişkini korumayı biliyorsun",
        "Haksızlık karşısında sessiz kalmıyorsun",
        "Partnerinle kendi düzeninizi kurmaya kararlısın",
      ],
      watchOut: ["Her cephede savaşmak partnerini yıpratır", "Gerginlik bayramları sınav hâline getirebilir"],
      bestMatch: "ailenin-gozbebegi",
    },
  ],
};
