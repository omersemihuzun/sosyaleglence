import type { Test } from "@/lib/types";

export const boomer: Test = {
  slug: "boomer-testi",
  title: "İlişkide Ne Kadar Boomer'sın?",
  summary:
    'Ters gülen emojiye telefonla cevap, soft launch\'a itiraz, "Bizim zamanımızda..." diye başlayan cümleler. İlişkideki boomer seviyeni ölçüyoruz.',
  intro:
    'Doğum yılın kaç olursa olsun, ilişkide boomer olmak bir yaş değil, bir refleks: Sesli mesaja telefonla cevap vermek, "situationship" kelimesine kaş kaldırmak, sabah 07.00\'de çiçekli günaydın görseli atmak. 14 senaryoda ilk içgüdünü seç; kimse seni yargılamıyor, sadece ölçüyoruz.',
  emoji: "📟",
  color: "#6B5B95",
  category: "ilişki",
  eklendi: "2026-12-05",
  metaDescription:
    "İlişkide ne kadar boomer'sın? Mesajlaşma alışkanlıkları, flört kuralları, nostalji ve yeni ilişki kavramları: 14 senaryoyla kuşak farkını ölç.",
  headline: {
    label: "İlişkideki boomer seviyen",
    mode: "toplam",
    weights: { teknoloji: 1, kurallar: 1, nostalji: 1, kavram: 1 },
  },
  dimensions: [
    { id: "teknoloji", label: "Dijital mesafe", low: "Emojiyle konuşursun", high: "Yazmam, ararım" },
    { id: "kurallar", label: "Flört kuralları", low: "Akışına bırakırsın", high: "Bu işin bir usulü var" },
    { id: "nostalji", label: "Bizim zamanımızda", low: "Bugünü yaşarsın", high: "Eskiden her şey güzeldi" },
    { id: "kavram", label: "Yeni kavramlara mesafe", low: "Situationship'i bile bilirsin", high: "Bu da ne şimdi?" },
  ],
  questions: [
    {
      text: "Sevgilin sana açıklamasız tek bir 🙃 emojisi gönderdi.",
      options: [
        { text: "Tonunu çözerim; ben de uygun bir GIF'le cevap veririm.", scores: {} },
        { text: "Ters gülen surat mı? Hemen ararım, neyin var diye sorarım.", scores: { teknoloji: 2, kavram: 1 } },
        { text: "Emojiyle konuşulmaz; derdi varsa düzgün bir cümle kursun.", scores: { kurallar: 2, nostalji: 1 } },
        { text: "Eskiden insanlar duygularını mektupla anlatırdı, derim.", scores: { nostalji: 2, teknoloji: 1 } },
      ],
    },
    {
      text: "İlk buluşmanız çok güzel geçti, eve yeni vardın.",
      options: [
        { text: "Hemen yazarım, çok keyifliydi derim; oyun oynamam.", scores: {} },
        { text: "En az bir gün beklerim; hemen yazmak hevesli görünür.", scores: { kurallar: 2, nostalji: 1 } },
        { text: "Yazmam, ararım; sesini duymadan içim rahat etmez.", scores: { teknoloji: 2, kurallar: 1 } },
        { text: "Konuşuyor muyuz, çıkıyor muyuz? Önce bunu netleştiririm.", scores: { kavram: 2, kurallar: 1 } },
      ],
    },
    {
      text: 'Sevgilin ilişkinizi Instagram\'da "soft launch" yapmak istiyor: sadece elin görünecek.',
      options: [
        { text: "Olur, hatta hangi filtre olacağını ben seçerim.", scores: {} },
        { text: "Soft ne? Ya paylaşırsın ya paylaşmazsın, ortası olmaz.", scores: { kavram: 2, kurallar: 1 } },
        { text: "Fotoğraf dediğin bastırılıp albüme konur, telefonda kalmaz.", scores: { nostalji: 2, teknoloji: 1 } },
        { text: "Paylaşacaksa yüzümüz görünsün, altına da uzun bir yazı.", scores: { teknoloji: 2, kurallar: 1 } },
      ],
    },
    {
      text: "Sevgilin dört dakikalık bir sesli mesaj gönderdi.",
      options: [
        { text: "Çift hızda dinler, ben de sesli mesajla cevap veririm.", scores: {} },
        { text: "Telefon var, ses var; neden doğrudan aramıyor ki?", scores: { teknoloji: 2, kavram: 1 } },
        { text: "Eskiden bir saat telefonda konuşurduk, kimse kayıt atmazdı.", scores: { nostalji: 2, teknoloji: 1 } },
        { text: "Dinlerim ama önemli konular yüz yüze konuşulur, kural bu.", scores: { kurallar: 2, nostalji: 1 } },
      ],
    },
    {
      text: 'Sevgilin ortak arkadaşınız için "Onlar situationship\'te" dedi.',
      options: [
        { text: "Belliydi zaten; ikisi de etiketten kaçıyor.", scores: {} },
        { text: "Situation ne? Ya sevgilidirler ya değillerdir.", scores: { kavram: 2, kurallar: 1 } },
        { text: 'Bizim zamanımızda buna "oyalamak" denirdi, adı belliydi.', scores: { nostalji: 2, kavram: 1 } },
        { text: "Ciddiyse aileleriyle tanışsınlar; değilse hiç başlamasınlar.", scores: { kurallar: 2, nostalji: 1 } },
      ],
    },
    {
      text: "Birlikteliğinizin yıldönümü yaklaşıyor.",
      options: [
        { text: "Birlikte bir deneyim alırız: konser bileti ya da atölye.", scores: {} },
        { text: "Kırmızı gül, kutu çikolata ve kartpostal; klasikler şaşmaz.", scores: { nostalji: 2, kurallar: 1 } },
        {
          text: 'Sabah 07.00\'de "Nice senelere" yazan parıltılı bir görsel atarım.',
          scores: { teknoloji: 2, nostalji: 1 },
        },
        { text: '"Aylık yıldönümü" mü? Yıl dediğin on iki ayda dolar.', scores: { kavram: 2, nostalji: 1 } },
      ],
    },
    {
      text: 'Sevgilin "Biraz alana ihtiyacım var" dedi.',
      options: [
        { text: "Anlarım; birkaç gün kendi işime bakar, sonra konuşuruz.", scores: {} },
        { text: "Alan mı? Ev mi tutacak, ne demek bu şimdi?", scores: { kavram: 2, nostalji: 1 } },
        { text: "Hemen ararım; açmazsa bir daha, bir daha ararım.", scores: { teknoloji: 2, kurallar: 1 } },
        { text: "Sorun varsa oturup konuşulur; yarım cümle olmaz.", scores: { kurallar: 2, kavram: 1 } },
      ],
    },
    {
      text: 'Buluşmadan önce sevgilin "Konum atar mısın?" diye yazdı.',
      options: [
        { text: "Canlı konumu açarım, gelirken nerede olduğumu görsün.", scores: {} },
        { text: 'Konuma ne gerek; "eczanenin karşısındaki çay bahçesi" derim.', scores: { nostalji: 2, teknoloji: 1 } },
        { text: "Haritanın ekran görüntüsünü alıp fotoğraf olarak atarım.", scores: { teknoloji: 2, kavram: 1 } },
        { text: "Saat yedide, söylediğim yerde; geç kalan bekletmiş olur.", scores: { kurallar: 2, nostalji: 1 } },
      ],
    },
    {
      text: 'Sevgilin akşam için "Netflix and chill?" yazdı.',
      options: [
        { text: "Diziyi sen seç, atıştırmalıklar benden derim.", scores: {} },
        { text: "Netflix tamam da chill ne? Klimayı mı açalım?", scores: { kavram: 2, teknoloji: 1 } },
        { text: "Film sinemada izlenir, çıkışta da bir yemek yenir.", scores: { nostalji: 2, kurallar: 1 } },
        { text: "Evde mi buluşuyoruz? Önce düzgün bir yemeğe çıkalım.", scores: { kurallar: 2, kavram: 1 } },
      ],
    },
    {
      text: 'Sevgilin seni story\'de "yakın arkadaşlar" listesine ekledi.',
      options: [
        { text: "Ben de onu eklerim; bu artık resmî bir adım.", scores: {} },
        { text: "Story'leri izlerim ama nasıl cevap verilir, hiç bilmem.", scores: { teknoloji: 2, kavram: 1 } },
        { text: "Yakın arkadaş mı? Sevgili zaten en yakın arkadaştır.", scores: { kavram: 2, kurallar: 1 } },
        { text: "Gününü akşam telefonda anlatsın; eskiden böyleydi.", scores: { nostalji: 2, teknoloji: 1 } },
      ],
    },
    {
      text: "Aile yemeğinde nasıl tanıştığınız soruldu. Cevap: bir uygulamada eşleştiniz.",
      options: [
        { text: "Gülerek anlatırım: sağa kaydırdım, gerisi tarih.", scores: {} },
        { text: '"Ortak bir arkadaşın düğününde tanıştık" derim.', scores: { kurallar: 2, nostalji: 1 } },
        { text: "Uygulamayla aşk mı olur? Gerçek tanışma göz göze olur.", scores: { nostalji: 2, kavram: 1 } },
        { text: '"Eşleşmek" ne demek, hâlâ tam anlamış değilim.', scores: { kavram: 2, teknoloji: 1 } },
      ],
    },
    {
      text: "Sevgilin bütün gün hiç yazmadı, akşam olmak üzere.",
      options: [
        { text: "Normal; herkesin yoğun günü olur, akşam haber alırım.", scores: {} },
        { text: "Öğleden beri arıyorum; başına bir şey geldi sanırım.", scores: { teknoloji: 2, kurallar: 1 } },
        { text: "Sevgili dediğin günaydın ve iyi geceler mesajını atar.", scores: { kurallar: 2, nostalji: 1 } },
        { text: "Bir gün ses yok mu? Bizim zamanımızda bu ayrılık demekti.", scores: { nostalji: 2, kavram: 1 } },
      ],
    },
    {
      text: 'Sevgilin ilişkinizin ilk ayında "Seni seviyorum" dedi.',
      options: [
        { text: "Hissediyorsam ben de söylerim; takvime bakmam.", scores: {} },
        { text: "Bu kadar erken mi? Önce aileler tanışmalı, sonra bu sözler.", scores: { kurallar: 2, kavram: 1 } },
        { text: "Mesajla mı dedi? Böyle şey yüz yüze söylenir.", scores: { teknoloji: 2, kurallar: 1 } },
        { text: "Bizim zamanımızda bu cümle yıllarca beklenirdi.", scores: { nostalji: 2, teknoloji: 1 } },
      ],
    },
    {
      text: 'Sevgilinin arkadaşları senin için "Biraz cringe ama tatlı" demiş.',
      options: [
        { text: "Gülerim; biraz cringe olmak sevimlidir.", scores: {} },
        { text: "Cringe ne demek? Bakarım, öğrenince de alınırım.", scores: { kavram: 2, teknoloji: 1 } },
        { text: "Saygısızlık; insan sevgilisinin arkasından laf etmez.", scores: { kurallar: 2, kavram: 1 } },
        { text: "Bizim gençliğimizde böyle laflar yoktu, herkes efendiydi.", scores: { nostalji: 2, kurallar: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "dijital-yerli",
      name: "Dijital Yerli",
      emoji: "📱",
      tagline: "Soft launch, situationship, sesli mesaj: Hepsinin dilini akıcı konuşuyorsun.",
      profile: { teknoloji: 10, kurallar: 10, nostalji: 10, kavram: 10 },
      color: "#2E8B9A",
      description: [
        "İlişkiyi bugünün diliyle yaşıyorsun. Ters gülen emojinin tonunu çözüyor, sesli mesajı çift hızda dinliyor, story'deki yakın arkadaşlar listesinin ne anlama geldiğini biliyorsun. Sana göre bir ilişkinin kuralları önceden yazılmaz, iki kişinin arasında yazılır.",
        '"Bizim zamanımızda" diye başlayan cümleler sende pek kurulmuyor; bugünü yaşamayı, yeni kavramları merak etmeyi seviyorsun. Uygulamada tanışmak da, aylık yıldönümü kutlamak da senin için gayet doğal.',
        "Tek risk şu: Herkes senin kadar hızlı değil. Partnerin ya da ailesi telefonla aramayı, yüz yüze konuşmayı daha anlamlı buluyorsa bunu eski kafalılık diye geçiştirmek yerine bir sevgi dili olarak görmek ilişkine derinlik katar.",
      ],
      strengths: [
        "Yeni iletişim biçimlerine hızla uyum sağlıyorsun",
        "İlişkiyi kalıplara sokmadan, esnek yaşıyorsun",
        "Mizah ve emoji dilinle ortamı yumuşatıyorsun",
      ],
      watchOut: [
        "Önemli konuları mesajla geçiştirme eğilimin olabilir",
        "Geleneksel jestleri gereksiz görüp küçümseyebilirsin",
      ],
      bestMatch: "kaset-kalpli",
    },
    {
      id: "gunaydin-cicekli",
      name: "Günaydın Çiçekli",
      emoji: "🌷",
      tagline: "Mesaj yazmak yerine ararsın, sabahları da parıltılı çiçekli günaydın atarsın.",
      profile: { teknoloji: 80, kurallar: 30, nostalji: 30, kavram: 25 },
      color: "#C2185B",
      description: [
        'Telefon senin için hâlâ konuşmak içindir. Sesli mesaja arayarak, ters gülen emojiye "Neyin var?" diye cevap veriyorsun. Sevgilin bir gün yazmasa öğleden itibaren arama listesi uzuyor. Sabahları da parıltılı, çiçekli bir günaydın görseli olmadan güne başlanmıyor.',
        "Bunun güzel bir tarafı var: Sesini duymak, gerçekten orada olmak istiyorsun. Ama sevgilin mesajlaşmayı, story'yi, emojiyi bir iletişim dili olarak kullanıyorsa, cevapsız aramalar onu sıkıştırılmış hissettirebilir.",
        "Arada bir onun dilinden konuşmayı dene: Bir sesli mesaja sesli mesajla, bir emojiye emojiyle cevap ver. Karşılığında senin için bir akşam telefonda uzun uzun sohbet etmesini istemek de hakkın.",
      ],
      strengths: [
        "Sıcak, samimi ve ulaşılabilir bir partnersin",
        "Yanlış anlaşılmaları hemen telefonla çözmek istiyorsun",
        "Küçük jestlerle her gün hatırlandığını hissettiriyorsun",
      ],
      watchOut: ["Art arda aramalar partnerini bunaltabilir", "Mesaj dilini ciddiye almamak kopukluk yaratabilir"],
      bestMatch: "dijital-yerli",
    },
    {
      id: "usul-bekcisi",
      name: "Usul Bekçisi",
      emoji: "📜",
      tagline: "Üç gün kuralı, aileyle tanışma sırası, ilk ay yasakları: Flörtün yazılı anayasası sende.",
      profile: { teknoloji: 30, kurallar: 80, nostalji: 30, kavram: 25 },
      color: "#8D6E63",
      description: [
        'Sana göre flörtün bir usulü var. İlk buluşmadan sonra hemen yazılmaz, "Seni seviyorum" ilk ayda söylenmez, önemli konular mesajla değil yüz yüze konuşulur. Bu kurallar sana güven veriyor; kimin ne zaman ne yapacağı belli.',
        "Kuralların çoğu aslında özenden doğuyor: Karşındakine saygı göstermek, ilişkiyi ciddiye almak istiyorsun. Ama kurallar önceden yazıldığında, partnerinin kendi temposuna yer kalmayabiliyor. Herkesin içinden geldiği an farklı.",
        "Bir dahaki sefere bir kuralı uygulamadan önce kendine sor: Bu kural şu an ikimize iyi geliyor mu? Bazen içinden geldiği gibi hemen yazmak, bütün oyunlardan daha etkileyicidir.",
      ],
      strengths: [
        "İlişkiyi ciddiye alıyor, özen gösteriyorsun",
        "Sözünün eri, planlı ve güvenilirsin",
        "Önemli konuları yüz yüze konuşmayı biliyorsun",
      ],
      watchOut: [
        "Kurallar kendiliğindenliği öldürebilir",
        "Partnerinin temposunu kendi takvimine uydurmaya çalışabilirsin",
      ],
      bestMatch: "dijital-yerli",
    },
    {
      id: "kaset-kalpli",
      name: "Kaset Kalpli",
      emoji: "📼",
      tagline: "Sinemada film, albümde fotoğraf, kartpostalda aşk: Kalbin hâlâ kasetle çalıyor.",
      profile: { teknoloji: 30, kurallar: 30, nostalji: 80, kavram: 25 },
      color: "#D2691E",
      description: [
        '"Bizim zamanımızda" senin en sevdiğin cümle girişi. Fotoğrafların basılıp albüme konduğu, filmlerin sinemada izlendiği, sevgililerin kartpostal yazdığı günleri özlüyorsun. Romantizm sana göre biraz emek, biraz bekleme ister.',
        'Bu nostalji ilişkine sıcaklık katıyor: Kırmızı gülün, el yazısı notun değerini biliyorsun. Ama her yeni şeyi eskiyle kıyaslamak, partnerine "Bugünün hiçbir şeyi yetmiyor" gibi gelebilir.',
        "Eski güzelliklerini bugüne taşı ama kapıyı yenilere de aç. Bir akşam sinemaya, bir akşam evde dizi; bir kartpostal, bir de güzel bir GIF. İkisi bir arada çok iyi çalışıyor.",
      ],
      strengths: [
        "Romantik jestlerin değerini biliyorsun",
        "Anılara ve küçük ayrıntılara önem veriyorsun",
        "İlişkiye sabır ve emek katıyorsun",
      ],
      watchOut: ["Her şeyi geçmişle kıyaslamak yorucu olabilir", "Bugünün güzelliklerini kaçırma riskin var"],
      bestMatch: "usul-bekcisi",
    },
    {
      id: "bu-da-ne-simdi",
      name: "Bu Da Ne Şimdi?",
      emoji: "🤨",
      tagline: "Situationship, alan, cringe: Her yeni kavramda kaşın biraz daha kalkıyor.",
      profile: { teknoloji: 30, kurallar: 30, nostalji: 25, kavram: 80 },
      color: "#5C6BC0",
      description: [
        'Yeni ilişki kavramlarıyla aran pek iyi değil. "Alana ihtiyacım var" deyince ev mi tutacak diye düşünüyor, "situationship" kelimesini duyunca ya sevgilidir ya değildir diye kestirip atıyorsun. Aylık yıldönümü sana fazla, cringe kelimesi de şüpheli geliyor.',
        "Aslında bu tavrın altında netlik isteği var: Ne olduğunu, nerede durduğunu bilmek istiyorsun. Belirsizlik seni rahatsız ediyor ve bunda haksız sayılmazsın. Ama kelimelere takılınca, arkalarındaki duyguyu kaçırabiliyorsun.",
        'Bir dahaki yeni kavramda kaşını kaldırmadan önce sor: "Bu senin için ne demek?" Çoğu zaman partnerinin anlatmak istediği şey, senin de bildiğin çok eski bir duygu çıkacak.',
      ],
      strengths: [
        "Netlik istiyor, belirsizliğe göz yummuyorsun",
        "İlişkide ne istediğini açıkça söylüyorsun",
        "Moda akımlara kapılmadan kendin kalıyorsun",
      ],
      watchOut: ["Kelimelere takılıp duyguyu kaçırabilirsin", "Partnerin anlaşılmadığını hissedebilir"],
      bestMatch: "dijital-yerli",
    },
    {
      id: "tam-boomer",
      name: "Sertifikalı Boomer",
      emoji: "📠",
      tagline: "Ararsın, kural koyarsın, eskiyi anarsın ve soft launch'a hayır dersin.",
      profile: { teknoloji: 72, kurallar: 72, nostalji: 70, kavram: 70 },
      color: "#4E5B31",
      description: [
        'Bu testin şampiyonu sensin. Mesaj yerine arıyor, flörtü kurallarla yürütüyor, her yeni şeyi "bizim zamanımızla" kıyaslıyor ve situationship gibi kavramlara kaş kaldırıyorsun. Doğum yılın kaç olursa olsun, ilişkide ruhun bir fakslı ofiste çalışıyor.',
        "Bunun sevimli bir tarafı var: Özenlisin, sözünün erisin, romantizmi ciddiye alıyorsun. Çiçek, kartpostal, telefonda uzun sohbet; senin sevgin elle tutulur. Ama partnerin bugünün dilinden konuşuyorsa, aranızda kuşak farkı gibi bir mesafe açılabilir.",
        "Hepsini birden bırakmak zorunda değilsin. Bu hafta tek bir şeyi dene: Bir sesli mesaja sesli mesajla cevap ver ya da bir yeni kavramı gülerek sor. Eski usul kalbinle yeni dili konuşabildiğinde, ikisinin en iyisini sunarsın.",
      ],
      strengths: [
        "Romantizmi ve sadakati ciddiye alıyorsun",
        "Özenli, sözünün eri ve güvenilirsin",
        "İlişkiye sağlam bir düzen getiriyorsun",
      ],
      watchOut: [
        "Kuşak farkı gibi bir mesafe açılabilir",
        "Yeni şeylere kapalılığın partnerini yalnız hissettirebilir",
      ],
      bestMatch: "dijital-yerli",
    },
  ],
};
