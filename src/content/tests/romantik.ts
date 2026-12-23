import type { Test } from "@/lib/types";

export const romantik: Test = {
  slug: "ne-kadar-romantiksin-testi",
  title: "Ne Kadar Romantiksin?",
  summary:
    "Yağmur altında öpüşme, saklanan sinema biletleri, gece yarısı uzun mesajlar. İçindeki romantik komedi karakterinin dozunu ölçüyoruz.",
  intro:
    'Kimi için romantizm gül yaprakları ve havai fişek, kimi için zamanında gelen bir "Eve vardın mı?" mesajı. 14 ilişki senaryosunda ilk içgüdünü seç; doğru cevap yok, sadece hangi tür romantik olduğunu ölçüyoruz.',
  emoji: "💘",
  color: "#D81B60",
  category: "ilişki",
  eklendi: "2026-12-22",
  metaDescription:
    "Ne kadar romantiksin? Sürprizler, saklanan anılar, film gibi hayaller ve uzun mesajlar: 14 senaryoyla romantiklik seviyeni ve tarzını öğren.",
  headline: {
    label: "Romantiklik seviyen",
    mode: "toplam",
    weights: { jest: 1, ani: 1, hayal: 1, soz: 1 },
  },
  dimensions: [
    { id: "jest", label: "Büyük jestler", low: "Sürpriz gereksiz telaş", high: "Gül yaprakları, havai fişek" },
    { id: "ani", label: "Anı biriktirme", low: "Geçmişi saklamazsın", high: "Sinema biletleri bile arşivde" },
    { id: "hayal", label: "Film senaryosu", low: "Ayakların yere basar", high: "Hayatın bir romantik komedi" },
    { id: "soz", label: "Sözle ifade", low: "Sevgi söylenmez, yapılır", high: "Uzun mesajlar, el yazısı notlar" },
  ],
  questions: [
    {
      text: "İlk yıl dönümünüz yaklaşıyor ve takvimde hâlâ bir plan yok.",
      options: [
        { text: "Güzel bir akşam yemeği ayarlarım, gerisi sohbet.", scores: {} },
        { text: "İlk buluştuğumuz mekânı gizlice ayarlar, masayı süsletirim.", scores: { jest: 2, ani: 1 } },
        { text: "Evde Paris temalı bir akşam kurarım; akordeon dahil.", scores: { hayal: 2, jest: 1 } },
        { text: "Ona bütün bir yılı anlatan uzun bir mektup yazarım.", scores: { soz: 2, ani: 1 } },
      ],
    },
    {
      text: "Yağmur bastırdı, şemsiyeniz yok ve eve yürüyorsunuz.",
      options: [
        { text: "En yakın kafeye girip yağmurun dinmesini bekleriz.", scores: {} },
        { text: "Yağmurun altında durup onu öperim; film gibi olsun.", scores: { hayal: 2, jest: 1 } },
        { text: '"Yağmurlu gün" diye bu anı notlarıma kaydederim.', scores: { ani: 2, hayal: 1 } },
        { text: "Islanırken ona bu anı neden sevdiğimi anlatırım.", scores: { soz: 2, hayal: 1 } },
      ],
    },
    {
      text: 'Sevgilin sıradan bir öğleden sonra "Canım çok sıkkın" diye yazdı.',
      options: [
        { text: "Ne olduğunu sorar, çözmek için ne lazımsa yaparım.", scores: {} },
        { text: "Haber vermeden en sevdiği tatlıyla kapısına giderim.", scores: { jest: 2, hayal: 1 } },
        { text: "Onu ne kadar sevdiğimi anlatan uzun bir mesaj atarım.", scores: { soz: 2, jest: 1 } },
        { text: "Birlikte gülmekten öldüğümüz eski bir videoyu yollarım.", scores: { ani: 2, soz: 1 } },
      ],
    },
    {
      text: "Bir düğündesiniz ve DJ birden slow bir şarkıya geçti.",
      options: [
        { text: "Dans etmeyi pek sevmem, masada sohbete devam ederim.", scores: {} },
        { text: "Elinden tutup pistin ortasına çıkarırım, ışıklar bizde.", scores: { hayal: 2, jest: 1 } },
        { text: 'Bu şarkıyı "bizim şarkımız" ilan edip listeme eklerim.', scores: { ani: 2, hayal: 1 } },
        { text: "Dans ederken kulağına sevdiğim yanlarını fısıldarım.", scores: { soz: 2, jest: 1 } },
      ],
    },
    {
      text: "Sevgilinin doğum günü yaklaşıyor, hediye bakıyorsun.",
      options: [
        { text: "Neye ihtiyacı varsa çaktırmadan öğrenir, onu alırım.", scores: {} },
        { text: "Arkadaşlarını toplayıp sürpriz bir parti organize ederim.", scores: { jest: 2, hayal: 1 } },
        { text: "Birlikte geçen yılın fotoğraflarıyla bir defter yaparım.", scores: { ani: 2, jest: 1 } },
        { text: "Hediyeyi hazine avına çevirir, ipuçlarını şehre saklarım.", scores: { hayal: 2, jest: 1 } },
      ],
    },
    {
      text: "Bir arkadaşın, sevgilisiyle market kuyruğunda tanıştığını anlattı.",
      options: [
        { text: "Güzel; demek ki her yerde tanışılabiliyormuş.", scores: {} },
        { text: 'İçimden "Tanışma dediğin biraz daha film gibi olmalı" derim.', scores: { hayal: 2, ani: 1 } },
        { text: "Hemen kendi tanışma hikâyemizi baştan anlatmaya başlarım.", scores: { ani: 2, soz: 1 } },
        { text: "Bu hafta sonu ilk buluşmamızı yeniden yaşayalım derim.", scores: { jest: 2, ani: 1 } },
      ],
    },
    {
      text: "Yorucu bir haftanın sonunda cuma akşamı ikiniz evdesiniz.",
      options: [
        { text: "Pijamalar, dizi ve sipariş yemek; romantizm budur.", scores: {} },
        { text: "Mumlar yakar, evde iki kişilik bir akşam yemeği kurarım.", scores: { jest: 2, hayal: 1 } },
        { text: "İlk zamanlarımızda izlediğimiz filmi yeniden açarım.", scores: { ani: 2, hayal: 1 } },
        { text: "Bu hafta onu neden düşündüğümü tek tek anlatırım.", scores: { soz: 2, ani: 1 } },
      ],
    },
    {
      text: "Tatildesiniz ve deniz kenarında gün batımını izliyorsunuz.",
      options: [
        { text: "Güzel manzara; birkaç fotoğraf çeker, yemeğe geçeriz.", scores: {} },
        { text: "Tam o anda diz çöküp bir şey söylemeyi hayal ederim.", scores: { hayal: 2, jest: 1 } },
        { text: "Küçük bir kavanoza kum doldurur, hatıra diye saklarım.", scores: { ani: 2, hayal: 1 } },
        { text: "Sessizliği bozup ona çok güzel bir şey söylerim.", scores: { soz: 2, hayal: 1 } },
      ],
    },
    {
      text: "Sevgilin sabah aceleyle, kahvaltı bile etmeden işe çıktı.",
      options: [
        { text: '"İyi günler" derim, akşam görüşürüz.', scores: {} },
        { text: "Çantasına fark etmeyeceği küçük bir not bırakırım.", scores: { soz: 2, jest: 1 } },
        { text: "Öğle arasında iş yerine çiçek göndertirim.", scores: { jest: 2, soz: 1 } },
        { text: "Filmlerdeki gibi kapıya koşup bir kez daha öperim.", scores: { hayal: 2, jest: 1 } },
      ],
    },
    {
      text: "Telefonunun hafızası doldu, bir şeyleri silmen lazım.",
      options: [
        { text: "Buluta yedek alır, gerisini düşünmeden silerim.", scores: {} },
        { text: "İkimizin fotoğraflarına dokunmam; ilk mesajlarımız bile duruyor.", scores: { ani: 2, soz: 1 } },
        { text: 'Silmeden önce fotoğraflarımızdan bir "hikâyemiz" klibi yaparım.', scores: { hayal: 2, ani: 1 } },
        { text: "En sevdiğim fotoğrafımıza uzun bir not yazıp paylaşırım.", scores: { soz: 2, jest: 1 } },
      ],
    },
    {
      text: "Sevgilinle tartıştınız, artık barışma zamanı geldi.",
      options: [
        { text: "Oturup ne olduğunu konuşur, konuyu kapatırız.", scores: {} },
        { text: "Elimde bir buket çiçekle kapısında beklerim.", scores: { jest: 2, hayal: 1 } },
        { text: "Penceresinin altında, filmlerdeki gibi şarkı söylerim.", scores: { hayal: 2, jest: 1 } },
        { text: "Gönlünü almak için içimi döken bir mesaj yazarım.", scores: { soz: 2, ani: 1 } },
      ],
    },
    {
      text: 'Bir arkadaşın "Romantik komediler hiç gerçekçi değil" dedi.',
      options: [
        { text: "Haklı; gerçek ilişki daha sade, bence daha güzel.", scores: {} },
        { text: "İtiraz ederim; havalimanına koşma sahnesi bir gün olur.", scores: { hayal: 2, jest: 1 } },
        { text: "Bizim hikâyemizde de film gibi anlar var, derim.", scores: { ani: 2, hayal: 1 } },
        { text: "Gerçekçi değil ama o cümleleri ben de kuruyorum, derim.", scores: { soz: 2, hayal: 1 } },
      ],
    },
    {
      text: "Sevgilin bir aylığına başka bir şehre gidiyor.",
      options: [
        { text: "Her akşam görüntülü konuşuruz, bir ay çabuk geçer.", scores: {} },
        { text: "Haber vermeden bir hafta sonu yanına giderim.", scores: { jest: 2, hayal: 1 } },
        { text: "Her gün için ayrı bir mektup yazıp önceden veririm.", scores: { soz: 2, jest: 1 } },
        { text: "Kokusunu unutmamak için tişörtünü yastığıma koyarım.", scores: { ani: 2, hayal: 1 } },
      ],
    },
    {
      text: 'Sevgilin bir akşam sana "Beni neden seviyorsun?" diye sordu.',
      options: [
        { text: '"Çünkü seninle her şey kolay" der, sarılırım.', scores: {} },
        { text: 'Telefonumda bir "Seni sevme nedenlerim" listesi var, okurum.', scores: { soz: 2, ani: 1 } },
        { text: "Onu ilk gördüğüm anı saniye saniye anlatırım.", scores: { ani: 2, soz: 1 } },
        { text: "Cevabı söylemem; yarın bir sürprizle gösteririm.", scores: { jest: 2, hayal: 1 } },
      ],
    },
  ],
  results: [
    {
      id: "pratik-kalp",
      name: "Pratik Kalp",
      emoji: "🧰",
      tagline: "Senin romantizmin bir fincan kahve ve zamanında gelen bir mesaj.",
      profile: { jest: 10, ani: 10, hayal: 10, soz: 10 },
      color: "#2F7D6D",
      description: [
        "Gül yaprakları, havai fişekler, gizli planlar senin tarzın değil. Sen sevgini sabah hazırlanan kahvede, bozulan musluğu tamir etmekte, zor bir günün sonunda sessizce yanında olmakta gösteriyorsun.",
        'Bu, romantik olmadığın anlamına gelmiyor; senin romantizmin gündelik ve güvenilir. Filmlerdeki büyük sahneler yerine, her gün tekrar eden küçük "buradayım"ları seçiyorsun. Uzun vadede çoğu ilişkiyi ayakta tutan da tam olarak bu.',
        'Yine de sevgilin arada bir sürpriz, bir not ya da "Seni seviyorum"un uzun bir versiyonunu bekleyebilir. Yılda birkaç kez kendi alanının dışına çıkmak, ona görünmeyen sevgini görünür kılar.',
      ],
      strengths: [
        "Sevgini istikrarlı ve güvenilir biçimde gösteriyorsun",
        "Beklentileri gerçekçi tutuyor, hayal kırıklığı yaratmıyorsun",
        "Gündelik hayatı birlikte kolaylaştırıyorsun",
      ],
      watchOut: [
        "Duygularını söylemediğinde sevgilin onları göremeyebilir",
        "Özel günleri sıradan bir güne çevirmek kırgınlık yaratabilir",
      ],
      bestMatch: "sair-ruh",
    },
    {
      id: "surpriz-ustasi",
      name: "Sürpriz Ustası",
      emoji: "🎉",
      tagline: "Kapı çalıyorsa ya kargo gelmiştir ya da sen bir şey hazırlamışsındır.",
      profile: { jest: 80, ani: 30, hayal: 30, soz: 25 },
      color: "#E65100",
      description: [
        "Senin sevgi dilin eylem. Habersiz ziyaretler, iş yerine gelen çiçekler, arkadaşlarla gizlice kurulan parti planları: Sevgilinin yüzündeki o şaşkın ifadeyi görmek için her şeyi göze alıyorsun.",
        "Bu enerji ilişkiye müthiş bir canlılık katıyor. Seninle sıradan bir salı bile özel bir güne dönüşebiliyor. Ama her jest bir beklenti de yaratıyor: Bir gün sürpriz yapmadığında karşı taraf bunu fark edebilir, sen de jestlerinin karşılıksız kaldığını düşünebilirsin.",
        'Sürprizlerini sevgilinin gerçekten neyi sevdiğine göre ayarla; herkes kalabalık bir partiden hoşlanmaz. Arada bir büyük jest yerine "Bugün nasılsın, gerçekten?" diye sormak da en az bir buket kadar etkili.',
      ],
      strengths: [
        "Sıradan günleri unutulmaz anlara çeviriyorsun",
        "Sevgini cesurca ve görünür biçimde gösteriyorsun",
        "Plan yapmak ve organize etmek senin işin",
      ],
      watchOut: [
        "Jestlerin bir gün karşılık bekleyen bir yarışa dönüşebilir",
        "Büyük sürprizler bazen konuşulması gereken şeylerin yerini tutamaz",
      ],
      bestMatch: "pratik-kalp",
      giftLink: { href: "/hediye/yildonumu-hediyesi", label: "Sürpriz sevenler için yıl dönümü hediyeleri" },
    },
    {
      id: "ani-koleksiyoncusu",
      name: "Anı Koleksiyoncusu",
      emoji: "📸",
      tagline: "İlk sinema biletiniz hâlâ cüzdanında, ilk mesajınız ekran görüntüsünde.",
      profile: { jest: 30, ani: 80, hayal: 25, soz: 30 },
      color: "#8E6C3A",
      description: [
        'Sen ilişkinin arşivcisisin. İlk buluşmanın tarihi, o akşam çalan şarkı, tatilde toplanan kum, ilk "günaydın" mesajı; hepsi bir yerde, özenle saklanıyor. Senin için romantizm, birlikte biriktirilen hikâyenin ta kendisi.',
        "Bu, ilişkine derin bir süreklilik duygusu veriyor. Sevgilin, seninle yaşadığı her anın değerli olduğunu hissediyor. Zor zamanlarda o anıları hatırlatmak, ikinizi de yeniden aynı yere getirebiliyor.",
        "Tek risk, geçmişin bugünün önüne geçmesi. Eski güzel günleri anmak kadar yeni anılar biriktirmeye de alan aç. Ve ayrılıklar olursa, saklanan her şeyin seni biraz daha uzun süre tutabileceğini unutma.",
      ],
      strengths: [
        "Küçük ayrıntıları hatırlıyor, sevgilini özel hissettiriyorsun",
        "İlişkinize ortak bir hikâye ve aidiyet duygusu katıyorsun",
        "Zor zamanlarda güzel günleri hatırlatabiliyorsun",
      ],
      watchOut: ["Geçmişe fazla bağlanıp bugünü kaçırabilirsin", "Ayrılıkları atlatman daha uzun sürebilir"],
      bestMatch: "surpriz-ustasi",
      giftLink: { href: "/hediye/yildonumu-hediyesi", label: "Anı biriktirenler için yıl dönümü hediyeleri" },
    },
    {
      id: "romantik-komedi-basrolu",
      name: "Romantik Komedi Başrolü",
      emoji: "🎬",
      tagline: "Yağmur başlarsa durursun, çünkü bu sahne seni bekliyordu.",
      profile: { jest: 30, ani: 25, hayal: 80, soz: 30 },
      color: "#7B1FA2",
      description: [
        "Kafanın içinde sürekli bir film çekiliyor. Yağmurda öpüşme, havalimanına koşma, pencere altında şarkı: Gerçek hayat sana bazen fazla sade geliyor, sen de onu biraz senaryolaştırmayı seviyorsun.",
        "Bu hayal gücü ilişkiye büyü katıyor. Sıradan bir akşamı Paris'e, bir yürüyüşü film sahnesine çevirebiliyorsun. Ancak senaryo kafanda yazılıp karşı tarafa okutulmadığında, sevgilin rolünü bilmediği bir oyunda kalabiliyor.",
        "Hayallerini paylaş, ama gerçek kişiyi de senaryoya sığdırmaya çalışma. En iyi romantik komedilerde bile en güzel sahneler planlanmadan gelir; arada bir kamerayı bırakıp anın tadını çıkar.",
      ],
      strengths: [
        "Sıradan anlara büyü ve heyecan katıyorsun",
        "Yaratıcısın; birlikte zaman geçirmeyi eğlenceli kılıyorsun",
        "Aşka inanmaktan ve umut etmekten vazgeçmiyorsun",
      ],
      watchOut: [
        "Kafandaki senaryo gerçeğe uymayınca hayal kırıklığı yaşayabilirsin",
        "Sevgilinin film karakteri değil, gerçek bir insan olduğunu unutabilirsin",
      ],
      bestMatch: "ani-koleksiyoncusu",
    },
    {
      id: "sair-ruh",
      name: "Şair Ruh",
      emoji: "✍️",
      tagline: "Bir mesajın üç ekran sürüyorsa, yazan büyük ihtimalle sensin.",
      profile: { jest: 25, ani: 30, hayal: 30, soz: 80 },
      color: "#3949AB",
      description: [
        "Sen sevgini kelimelerle kuruyorsun. Çantaya bırakılan notlar, gece yarısı gelen uzun mesajlar, doğum günü kartına sığmayan cümleler: Hissettiğin her şeyin bir adı, bir cümlesi var.",
        'Bu yetenek, sevgilinin kendini anlaşılmış ve görülmüş hissetmesini sağlıyor. Çoğu insanın söylemekte zorlandığı şeyleri sen kolayca dile getirebiliyorsun. Tartışmalardan sonra bile "Ne hissettiğimi anlatayım" diyebilmek büyük bir güç.',
        "Yine de her duygunun bir paragrafa ihtiyacı yok; bazen bir sarılma bin kelimeye bedel. Sevgilin senin kadar sözlü değilse, onun sessiz jestlerini de bir tür şiir olarak okumayı dene.",
      ],
      strengths: [
        "Duygularını açık ve güzel biçimde ifade ediyorsun",
        "Sevgilini anlaşılmış ve değerli hissettiriyorsun",
        "Zor konuşmaları kelimelerle yumuşatabiliyorsun",
      ],
      watchOut: ["Aynı yoğunlukta cevap gelmeyince kırılabilirsin", "Sözlerin, davranışların yerine geçmemeli"],
      bestMatch: "pratik-kalp",
    },
    {
      id: "tam-romantik",
      name: "Tam Romantik",
      emoji: "💘",
      tagline: "Sürpriz sende, anı sende, şiir sende; aşk senin işin.",
      profile: { jest: 72, ani: 72, hayal: 70, soz: 70 },
      color: "#C2185B",
      description: [
        "Bu testin zirvesindesin. Sürpriz planlıyor, her anıyı saklıyor, hayatı bir film sahnesi gibi yaşıyor ve bunların hepsini uzun cümlelerle anlatıyorsun. Senin için aşk yarım yamalak yaşanacak bir şey değil.",
        "Sevgilin seninle asla sıkılmaz; her gün yeni bir jest, yeni bir not ya da yeni bir hayalle karşılaşır. Ama bu yoğunluk, herkes için aynı rahatlıkta taşınabilir değil. Karşı taraf senin kadar romantik değilse, kendini yetersiz hissedebilir.",
        "Romantizmini kısma; sadece karşındakinin dilini de öğren. Belki onun romantizmi sabah hazırladığı kahvede saklı. Onu da bir jest olarak görmeyi seçtiğinde, ikiniz de aynı filmin içinde olursunuz.",
      ],
      strengths: [
        "Aşkı tüm renkleriyle yaşıyor ve yaşatıyorsun",
        "Sevgilini her gün özel hissettiriyorsun",
        "İlişkiye cömertçe emek ve hayal gücü katıyorsun",
      ],
      watchOut: [
        "Aynı yoğunlukta karşılık beklemek seni yorabilir",
        "Gündelik ve sade anları romantik saymayabilirsin",
      ],
      bestMatch: "pratik-kalp",
    },
  ],
};
