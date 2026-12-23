import type { Test } from "@/lib/types";

export const dramatik: Test = {
  slug: "ne-kadar-dramatiksin-testi",
  title: "Ne Kadar Dramatiksin?",
  summary:
    'Yanlış gelen kahve, noktalı "Tamam.", hafif bir soğuk algınlığı. Sıradan olaylar sende kaç bölümlük diziye dönüşüyor? Drama seviyeni ölçüyoruz.',
  intro:
    "Kimi için yanlış gelen kahve sadece yanlış gelen kahvedir, kimi için sezon finali. 14 gündelik senaryoda ilk içgüdünü seç; kimse seni yargılamıyor, sadece hayatının kaç bölümlük bir dizi olduğunu ölçüyoruz.",
  emoji: "🎭",
  color: "#4527A0",
  category: "kişilik",
  eklendi: "2026-12-22",
  metaDescription:
    "Ne kadar dramatiksin? Abartma, story ile dertleşme, alınganlık ve kapı çarpma: 14 gündelik senaryoyla drama seviyeni ve tarzını öğren.",
  headline: {
    label: "Drama seviyen",
    mode: "toplam",
    weights: { abarti: 1, sahne: 1, alinganlik: 1, kriz: 1 },
  },
  dimensions: [
    { id: "abarti", label: "Abartma", low: "Olayı olduğu gibi anlatırsın", high: "Kedi kustu, kıyamet koptu" },
    { id: "sahne", label: "Sahne ışığı", low: "Dertler evde kalır", high: "Her duygu bir story" },
    { id: "alinganlik", label: "Alınganlık", low: "Kolay kolay kırılmazsın", high: "Mesajdaki nokta bile kırar" },
    { id: "kriz", label: "Ani patlama", low: "Önce ona kadar sayarsın", high: "Kapı çarpar, çıkarsın" },
  ],
  questions: [
    {
      text: "Sabah kahve siparişin yanlış geldi.",
      options: [
        { text: "Baristaya söylerim, düzeltir, olay biter.", scores: {} },
        { text: '"Bugün de hiçbir şey yolunda gitmeyecek" diye yazarım.', scores: { abarti: 2, sahne: 1 } },
        { text: 'Fotoğrafını çekip story\'ye "Harika başladı gün" yazarım.', scores: { sahne: 2, alinganlik: 1 } },
        { text: "Bir şey demem ama o kafeye bir daha adım atmam.", scores: { alinganlik: 2, kriz: 1 } },
      ],
    },
    {
      text: 'Sevgilin uzun mesajına sadece "Tamam." diye, noktalı cevap verdi.',
      options: [
        { text: "Tamam demiş; işi vardır diye düşünürüm.", scores: {} },
        { text: "O noktayı görünce kalbim kırılır, saatlerce düşünürüm.", scores: { alinganlik: 2, abarti: 1 } },
        { text: '"Bu nokta ne demek?" diye hemen arar, hesap sorarım.', scores: { kriz: 2, alinganlik: 1 } },
        { text: "Ekran görüntüsünü alıp arkadaş grubuna analize atarım.", scores: { sahne: 2, abarti: 1 } },
      ],
    },
    {
      text: "Arkadaş grubu sensiz bir plan yapmış, fotoğraflardan öğrendin.",
      options: [
        { text: "Aceleyle olmuştur; bir dahakine ben de gelirim derim.", scores: {} },
        { text: '"Demek ki kimse beni sevmiyormuş" sonucuna varırım.', scores: { abarti: 2, alinganlik: 1 } },
        { text: 'Gruptan çıkıp "Herkese iyi eğlenceler" yazarım.', scores: { kriz: 2, sahne: 1 } },
        { text: "Hüzünlü şarkılı bir story atarım; görenler anlar.", scores: { sahne: 2, alinganlik: 1 } },
      ],
    },
    {
      text: 'Tartışmanın ortasında sevgilin "Abartıyorsun" dedi.',
      options: [
        { text: "Durup düşünürüm; belki gerçekten abartıyorumdur.", scores: {} },
        { text: '"Ben mi abartıyorum?!" der, konuyu daha da büyütürüm.', scores: { abarti: 2, kriz: 1 } },
        { text: "Bu cümle beni öyle kırar ki susup gözlerim dolar.", scores: { alinganlik: 2, abarti: 1 } },
        { text: "Ceketimi alır, kapıyı çarparak çıkarım.", scores: { kriz: 2, sahne: 1 } },
      ],
    },
    {
      text: "Hafif bir soğuk algınlığı geçiriyorsun.",
      options: [
        { text: "Bir ıhlamur içer, erken yatarım.", scores: {} },
        { text: "Vasiyetimi hazırlayacak kadar kötü hissederim.", scores: { abarti: 2, sahne: 1 } },
        { text: "Yorganın altından burnu kızarmış bir selfie paylaşırım.", scores: { sahne: 2, abarti: 1 } },
        { text: "Sevgilim yeterince ilgilenmezse çok alınırım.", scores: { alinganlik: 2, abarti: 1 } },
      ],
    },
    {
      text: "Yakın bir arkadaşın, saçını yeni kestirdiğini fark etmedi.",
      options: [
        { text: "Fark etmemiş, önemli değil; ben söylerim.", scores: {} },
        { text: '"Zaten kimse beni görmüyor" diye içten içe kırılırım.', scores: { alinganlik: 2, abarti: 1 } },
        { text: 'Gece "Bazı insanlar hiçbir şeyi fark etmez" diye story atarım.', scores: { sahne: 2, alinganlik: 1 } },
        { text: 'Hemen "Bir şey fark etmedin mi?" diye çıkışırım.', scores: { kriz: 2, alinganlik: 1 } },
      ],
    },
    {
      text: "Sevgilin doğum gününü bir gün geç kutladı.",
      options: [
        { text: "Üzülürüm ama söyler, geçerim.", scores: {} },
        { text: "Bunu ilişkimizin bittiğinin işareti olarak görürüm.", scores: { abarti: 2, alinganlik: 1 } },
        { text: "O gün telefonu kapatır, kimseye cevap vermem.", scores: { kriz: 2, alinganlik: 1 } },
        { text: "Herkesin kutlamasını story'de paylaşırım, onunki hariç.", scores: { sahne: 2, kriz: 1 } },
      ],
    },
    {
      text: "İş yerinde toplantıda önerdiğin fikir reddedildi.",
      options: [
        { text: "Gerekçelerini dinler, bir sonrakine hazırlanırım.", scores: {} },
        { text: 'Akşam eve gelip "Kariyerim bitti" derim.', scores: { abarti: 2, sahne: 1 } },
        { text: "Toplantıdan erken çıkar, kapıyı biraz sert kapatırım.", scores: { kriz: 2, sahne: 1 } },
        { text: 'Bütün gün "Kimse beni ciddiye almıyor" diye surat asarım.', scores: { alinganlik: 2, abarti: 1 } },
      ],
    },
    {
      text: "Beklediğin kargonun iki gün gecikeceğine dair mesaj geldi.",
      options: [
        { text: "İki gün daha beklerim, dünyanın sonu değil.", scores: {} },
        { text: "Kargo firmasını arayıp telefonda sesimi yükseltirim.", scores: { kriz: 2, abarti: 1 } },
        { text: '"Hayatımda hiçbir şey yolunda gitmiyor" diye düşünürüm.', scores: { abarti: 2, alinganlik: 1 } },
        { text: "Firmayı etiketleyip sitem dolu bir paylaşım yaparım.", scores: { sahne: 2, kriz: 1 } },
      ],
    },
    {
      text: "Sevgilin arkadaşlarıyla dışarıda ve üç saattir sana yazmadı.",
      options: [
        { text: "Eğleniyordur; dönünce konuşuruz.", scores: {} },
        { text: "Başına bir şey geldi diye herkesi aramaya başlarım.", scores: { abarti: 2, kriz: 1 } },
        { text: "Arka arkaya ararım; açmazsa ben de bir daha açmam.", scores: { kriz: 2, alinganlik: 1 } },
        { text: '"Demek ki onun için önemli değilim" diye kırılırım.', scores: { alinganlik: 2, abarti: 1 } },
      ],
    },
    {
      text: "Yıllardır izlediğin dizinin finali beklediğin gibi bitmedi.",
      options: [
        { text: "Biraz söylenir, sonra başka bir diziye geçerim.", scores: {} },
        { text: "Senaristlere sitem dolu uzun bir yorum yazarım.", scores: { sahne: 2, kriz: 1 } },
        { text: "Kumandayı fırlatırım; o akşam kimse benimle konuşmasın.", scores: { kriz: 2, abarti: 1 } },
        { text: "Günlerce yas tutarım; bu benim için gerçek bir kayıp.", scores: { abarti: 2, alinganlik: 1 } },
      ],
    },
    {
      text: 'Annen, emek emek yaptığın yemeği "biraz tuzsuz" buldu.',
      options: [
        { text: "Tuzluk masada, eklesin.", scores: {} },
        { text: '"Hiçbir şeyimi beğenmiyorsun zaten" der, kırılırım.', scores: { alinganlik: 2, kriz: 1 } },
        { text: 'Tabakları toplar, "Bir daha yemek yapmıyorum" derim.', scores: { kriz: 2, abarti: 1 } },
        { text: 'Yemeğin fotoğrafını "Emeğe saygı" notuyla paylaşırım.', scores: { sahne: 2, alinganlik: 1 } },
      ],
    },
    {
      text: "Eski sevgilini yeni sevgilisiyle bir kafede gördün.",
      options: [
        { text: "Selam verir, kahvemi alıp çıkarım.", scores: {} },
        { text: 'Eve gelip "Herkes mutlu, bir ben kaldım" diye ağlarım.', scores: { abarti: 2, alinganlik: 1 } },
        { text: "Arkadaşlara sesli mesajla canlı anlatım yaparım.", scores: { sahne: 2, abarti: 1 } },
        { text: "Kahveyi masada bırakıp hışımla kafeden çıkarım.", scores: { kriz: 2, sahne: 1 } },
      ],
    },
    {
      text: 'Sevgilin gülerek "Sen de tam bir dramasın" dedi.',
      options: [
        { text: "Gülerim; biraz drama hayatı renklendirir.", scores: {} },
        { text: "Gülmem; bu cümle beni gerçekten yaralar.", scores: { alinganlik: 2, kriz: 1 } },
        { text: 'Bunu story\'de alıntılayıp "Hayatımın filmi" yazarım.', scores: { sahne: 2, abarti: 1 } },
        { text: '"Drama görmek istiyorsan gör!" der, odadan çıkarım.', scores: { kriz: 2, abarti: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "sakin-gol",
      name: "Sakin Göl",
      emoji: "🧘",
      tagline: "Kahve yanlış gelse de, mesaj noktalı gelse de yüzeyinde dalga yok.",
      profile: { abarti: 10, sahne: 10, alinganlik: 10, kriz: 10 },
      color: "#2F7D6D",
      description: [
        "Olaylar sende olduğu boyutta kalıyor. Yanlış gelen kahve düzeltiliyor, geciken kargo bekleniyor, noktalı bir mesaj sadece noktalı bir mesaj olarak okunuyor. Çevrendekiler seninle olmanın ne kadar rahatlatıcı olduğunu çoktan fark etmiştir.",
        "Bu sakinlik kriz anlarında büyük bir avantaj. Herkes panik yaparken sen soğukkanlı kalıp çözüm üretebiliyorsun. Sevgilin de seninle tartışırken bir fırtınanın ortasında kalmayacağını biliyor.",
        'Ama bir uyarı: Her şeyi "Önemli değil" diye geçiştirmek, gerçekten önemli olan şeyleri de sessizce yutmana yol açabilir. Arada bir "Bu beni üzdü" demek drama değil, sağlıklı bir ifade.',
      ],
      strengths: [
        "Kriz anlarında soğukkanlı kalabiliyorsun",
        "Olayları olduğu gibi görüp orantılı tepki veriyorsun",
        "Çevrene huzur ve güven veriyorsun",
      ],
      watchOut: ["Gerçekten seni üzen şeyleri de bastırabilirsin", "Çevrendekiler duygularını anlamakta zorlanabilir"],
      bestMatch: "abarti-ustasi",
    },
    {
      id: "abarti-ustasi",
      name: "Abartı Ustası",
      emoji: "📢",
      tagline: "Hafif bir nezle mi? Sen buna vasiyet hazırlığı diyorsun.",
      profile: { abarti: 80, sahne: 30, alinganlik: 30, kriz: 25 },
      color: "#EF6C00",
      description: [
        'Senin hikâyelerinde ses hep bir ton yüksek. Geciken kargo "hayatımda hiçbir şey yolunda gitmiyor"a, reddedilen bir fikir "kariyerim bitti"ye, hafif bir soğuk algınlığı neredeyse vasiyete dönüşüyor. Anlattığın her şey dinlemeye değer, çünkü sen her şeyi bir destan gibi anlatıyorsun.',
        "Bu, güçlü bir hayal gücü ve duygusal yoğunluk demek. Arkadaş ortamlarında en eğlenceli hikâyeler genelde senden çıkıyor. Ama her olay büyük anlatıldığında, gerçekten büyük bir şey olduğunda çevren bunu ayırt etmekte zorlanabilir.",
        'Bir dahaki sefere bir şey canını sıktığında kendine şunu sor: "Bu bir hafta sonra hâlâ önemli olacak mı?" Cevap hayırsa, hikâyeyi yine anlat ama sonunu kıyamete bağlama.',
      ],
      strengths: [
        "Hikâye anlatmada ve ortamı canlandırmada ustasın",
        "Duygularını yoğun ve içten yaşıyorsun",
        "Mizah duygun güçlü, kendine de gülebiliyorsun",
      ],
      watchOut: [
        "Küçük sorunlar gereğinden fazla enerjini alabilir",
        "Gerçekten önemli anlarda çevren seni ciddiye almakta zorlanabilir",
      ],
      bestMatch: "sakin-gol",
    },
    {
      id: "story-yildizi",
      name: "Story Yıldızı",
      emoji: "📱",
      tagline: "Duygun mu var? Önce story, sonra ilgili kişi.",
      profile: { abarti: 30, sahne: 80, alinganlik: 25, kriz: 30 },
      color: "#AD1457",
      description: [
        "Senin duyguların seyircili yaşanıyor. Kırıldığında hüzünlü şarkılı bir story, sinirlendiğinde imalı bir paylaşım, şaşırdığında arkadaş grubuna ekran görüntüsü: Hissettiğin her şeyin bir yayın planı var.",
        "Bu, aslında görülmek ve anlaşılmak istediğin anlamına geliyor. Paylaşmak sana iyi geliyor, çevrenin desteği seni toparlıyor. Ama dolaylı mesajlar asıl muhataba ulaşmayabilir; ulaştığında da genellikle istediğin etkiyi değil, savunmayı tetikler.",
        "Bir sonraki imalı story'den önce, aynı cümleyi doğrudan ilgili kişiye yazmayı dene. İlk başta sahneden inmek gibi gelebilir; ama birebir konuşmalar, en kalabalık izleyici kitlesinden daha hızlı sonuç verir.",
      ],
      strengths: [
        "Duygularını saklamıyor, ifade ediyorsun",
        "Sosyal çevrenle güçlü bağlar kuruyorsun",
        "Yaratıcı ve eğlenceli bir anlatımın var",
      ],
      watchOut: [
        "İmalı paylaşımlar sorunları çözmek yerine büyütebilir",
        "Özel konular gereğinden fazla kişiye ulaşabilir",
      ],
      bestMatch: "sakin-gol",
    },
    {
      id: "alingan-kalp",
      name: "Alıngan Kalp",
      emoji: "🥀",
      tagline: 'Mesajın sonundaki nokta bile sende üç gün sürecek bir "Neden?" bırakır.',
      profile: { abarti: 30, sahne: 25, alinganlik: 80, kriz: 30 },
      color: "#6A1B9A",
      description: [
        'Duyarlı bir kalbin var. Noktalı bir "Tamam.", fark edilmeyen bir saç kesimi, geç gelen bir kutlama; başkalarının dikkat etmediği küçük ayrıntılar seni derinden etkileyebiliyor. Bunu dışarıya pek belli etmesen de içinde uzun süre yankılanıyor.',
        "Bu hassasiyet aynı zamanda büyük bir empati yeteneği. Başkalarının ne hissettiğini kolayca sezebiliyor, onlara karşı özenli davranıyorsun. Ama her ayrıntıyı kişisel algıladığında, aslında hiçbir kötü niyet taşımayan insanlarla aranda görünmez duvarlar örülebiliyor.",
        'Bir şey seni kırdığında bunu tahmin yürüterek değil, sorarak çöz: "Bunu şöyle anladım, öyle mi demek istedin?" Çoğu zaman cevap, kafanda kurduğun hikâyeden çok daha sade çıkacak.',
      ],
      strengths: [
        "Empatin güçlü, başkalarının duygularını sezebiliyorsun",
        "İnsanlara karşı özenli ve düşüncelisin",
        "Duygularını derin yaşıyorsun",
      ],
      watchOut: [
        "Kötü niyet olmayan yerde kırgınlık biriktirebilirsin",
        "Söylenmeyen kırgınlıklar ilişkileri sessizce yıpratabilir",
      ],
      bestMatch: "sakin-gol",
    },
    {
      id: "kapi-carpan",
      name: "Kapı Çarpan",
      emoji: "🚪",
      tagline: "Sahneden çıkışların, sahneye girişlerinden daha akılda kalıcı.",
      profile: { abarti: 25, sahne: 30, alinganlik: 30, kriz: 80 },
      color: "#B71C1C",
      description: [
        "Senin dramın sessiz değil, sesli. Bir şey canını sıktığında hemen tepki veriyorsun: telefonu kapatıyor, gruptan çıkıyor, kapıyı çarpıp gidiyorsun. Duyguların hızlı yükseliyor, ama çoğu zaman aynı hızla da sönüyor.",
        "Bu, duygularını içinde tutmadığın anlamına geliyor; seninle ne düşündüğünü tahmin etmek gerekmiyor. Ama ani çıkışlar, karşındakinin kendini ifade edemeden konuşmanın bitmesine yol açabiliyor. Sonradan pişman olacağın cümleler en çok bu anlarda kuruluyor.",
        'Bir sonraki "kapı çarpma" anında kendine on saniye ver; kapıdan çıkmak yerine "Biraz sakinleşip döneceğim" de. Aynı duyguyu yaşıyorsun, ama arkanda kırık bir kapı yerine açık bir konuşma bırakıyorsun.',
      ],
      strengths: [
        "Duygularını içinde biriktirmiyorsun",
        "Dürüst ve doğrudansın, ne hissettiğin belli",
        "Öfken çabuk geçiyor, kin tutmuyorsun",
      ],
      watchOut: [
        "Ani tepkiler sonradan pişman olacağın sözlere yol açabilir",
        "Konuşmayı yarıda kesmek sorunları çözümsüz bırakabilir",
      ],
      bestMatch: "sakin-gol",
    },
    {
      id: "dizi-basrolu",
      name: "Dizi Başrolü",
      emoji: "🎭",
      tagline: "Hayatın 140 bölümlük bir akşam dizisi ve her bölüm sezon finali.",
      profile: { abarti: 72, sahne: 72, alinganlik: 70, kriz: 70 },
      color: "#4527A0",
      description: [
        "Bu testin başrolü sensin. Olayları büyütüyor, duygularını story'lerle yayınlıyor, en küçük ayrıntıdan kırılıyor ve gerektiğinde kapıyı çarpıp çıkıyorsun. Seninle geçen bir gün asla sıradan olmuyor; her an bir sonraki sahneye hazırız.",
        "Bu yoğunluk, hayatı tüm renkleriyle yaşadığını gösteriyor. Tutkulu, canlı ve unutulmazsın. Ama çevrendekiler her gün bir sezon finali izlemekten yorulabilir; özellikle sevgilin, hangi bölümde olduğunu kestirememekten bunalabilir.",
        'Dramayı tamamen bırakmana gerek yok; o senin enerjin. Sadece arada bir "reklam arası" ver: Tepki vermeden önce bir nefes al, story yerine doğrudan konuş, büyük sonuçlara varmadan önce bir soru sor.',
      ],
      strengths: [
        "Duygularını tutkuyla ve içtenlikle yaşıyorsun",
        "Hayata renk ve enerji katıyorsun",
        "Asla sıkıcı değilsin",
      ],
      watchOut: [
        "Çevrendekiler duygusal iniş çıkışlardan yorulabilir",
        "Küçük olaylar ilişkilerinde büyük krizlere dönüşebilir",
      ],
      bestMatch: "sakin-gol",
    },
  ],
};
