// Modüler Nöro-Edebiyat Analiz Motoru
// Not: Yapay zeka API entegrasyonu (Adım 6) eklendiğinde `analyzeLiteraryText` fonksiyonu güncellenebilir.

const BRAIN_REGIONS = [
  {
    id: 'amigdala',
    emotion: 'Korku / Kaygı',
    region: 'Amigdala',
    focus: 'Tehdit ve duygusal önem değerlendirmesi',
    color: '#fbbf24',
    cx: 475,
    cy: 270,
    rx: 42,
    ry: 30,
    keywords: ['korku', 'kaygı', 'endişe', 'tehlike', 'karanlık', 'ürper', 'dehşet', 'vahşet', 'titrer', 'ölüm', 'mezar', 'kabus', 'uçurum', 'yalnız', 'hicran']
  },
  {
    id: 'accumbens',
    emotion: 'Mutluluk / Haz / Coşku',
    region: 'Nükleus Akumbens',
    focus: 'Ödül, motivasyon ve haz süreçleri',
    color: '#34d399',
    cx: 305,
    cy: 275,
    rx: 44,
    ry: 30,
    keywords: ['mutlu', 'sevinç', 'coşku', 'haz', 'bahar', 'çiçek', 'gül', 'aşk', 'sevda', 'neşe', 'şen', 'bayram', 'ışık', 'güneş', 'cennet', 'visal']
  },
  {
    id: 'acc',
    emotion: 'Hüzün / Acı / Empati',
    region: 'Ön Singulat Korteks (ACC)',
    focus: 'Duygusal acı ve empatiyle ilişkili süreçler',
    color: '#818cf8',
    cx: 365,
    cy: 175,
    rx: 60,
    ry: 38,
    keywords: ['hüzün', 'acı', 'keder', 'gam', 'elem', 'ağla', 'gözyaşı', 'yaş', 'dert', 'hasret', 'yara', 'ah', 'figan', 'matem', 'solgun', 'veda']
  },
  {
    id: 'hipokampus',
    emotion: 'Özlem / Geçmiş Anılar',
    region: 'Hipokampus',
    focus: 'Anıların ve bağlamın hatırlanması',
    color: '#c084fc',
    cx: 535,
    cy: 205,
    rx: 54,
    ry: 36,
    keywords: ['özlem', 'anı', 'hatıra', 'geçmiş', 'mazi', 'eski', 'çocukluk', 'dün', 'zaman', 'hatırla', 'unutma', 'iz', 'yıllar', 'gemi', 'liman']
  },
  {
    id: 'prefrontal',
    emotion: 'Umut / Farkındalık',
    region: 'Prefrontal Korteks',
    focus: 'Planlama, değerlendirme ve bilişsel düzenleme',
    color: '#38bdf8',
    cx: 220,
    cy: 185,
    rx: 58,
    ry: 44,
    keywords: ['umut', 'yarın', 'gelecek', 'sabır', 'akıl', 'düşün', 'farkında', 'anlam', 'yol', 'ufuk', 'şafak', 'aydınlık', 'inan', 'direniş', 'bekle']
  },
  {
    id: 'hipotalamus',
    emotion: 'Öfke / Stres',
    region: 'Hipotalamus',
    focus: 'Stres yanıtları ve duygusal tepkiler',
    color: '#f87171',
    cx: 400,
    cy: 300,
    rx: 40,
    ry: 28,
    keywords: ['öfke', 'kin', 'nefret', 'stres', 'isyan', 'fırtına', 'ateş', 'yanar', 'zulüm', 'kırgın', 'hiddet', 'çığlık', 'kavga', 'sert', 'savaş']
  }
];

const OTTOMAN_DICTIONARY = [
  { word: 'gam', origin: 'Arapça / Osmanlıca', meaning: 'Keder, tasa, üzüntü, kaygı.' },
  { word: 'hicran', origin: 'Arapça / Osmanlıca', meaning: 'Ayrılık, birinden veya bir yerden ayrı kalmanın verdiği derin acı.' },
  { word: 'visal', origin: 'Arapça / Osmanlıca', meaning: 'Sevgiliye kavuşma, ulaşma.' },
  { word: 'elem', origin: 'Arapça / Osmanlıca', meaning: 'Acı, ağrı, üzüntü, keder.' },
  { word: 'figan', origin: 'Farsça / Osmanlıca', meaning: 'Inleme, feryat etme, acı ile bağırma.' },
  { word: 'mazi', origin: 'Arapça / Osmanlıca', meaning: 'Geçmiş zaman, geride kalan yıllar.' },
  { word: 'matem', origin: 'Arapça / Osmanlıca', meaning: 'Yas, ölümden veya büyük bir acıdan duyulan derin üzüntü.' },
  { word: 'seher', origin: 'Arapça / Osmanlıca', meaning: 'Tan yeri ağarmadan önceki vakit, sabahın ilk ışıkları.' },
  { word: 'bade', origin: 'Farsça / Osmanlıca', meaning: 'Şarap, içki; tasavvufta ilahi aşk.' },
  { word: 'saki', origin: 'Arapça / Osmanlıca', meaning: 'İçki sunan kimse; tasavvufta feyiz ve aşk sunan mürşit.' },
  { word: 'dil', origin: 'Farsça / Osmanlıca', meaning: 'Gönül, kalp, yürek.' },
  { word: 'canan', origin: 'Farsça / Osmanlıca', meaning: 'Gönülden sevilen, sevgili.' },
  { word: 'biçare', origin: 'Farsça / Osmanlıca', meaning: 'Çaresiz, zavallı, umarsız.' },
  { word: 'ahval', origin: 'Arapça / Osmanlıca', meaning: 'Haller, durumlar, vaziyetler.' },
  { word: 'efkar', origin: 'Arapça / Osmanlıca', meaning: 'Düşünceler, fikirler; halk dilinde keder, tasa.' },
  { word: 'hüzün', origin: 'Arapça / Osmanlıca', meaning: 'Gönül kırıklığı, keder, içli üzüntü.' },
  { word: 'hasret', origin: 'Arapça / Osmanlıca', meaning: 'Özlem, birine veya bir şeye duyulan kavuşma arzusu.' },
  { word: 'mehtap', origin: 'Farsça / Osmanlıca', meaning: 'Ay ışığı, dolunay.' },
  { word: 'şafak', origin: 'Arapça / Osmanlıca', meaning: 'Güneş doğmadan önce ufukta beliren kızıllık.' },
  { word: 'ufuk', origin: 'Arapça / Osmanlıca', meaning: 'Gökyüzü ile yeryüzünün birleşir gibi göründüğü çizgi; görüş açısı.' },
  { word: 'zulmet', origin: 'Arapça / Osmanlıca', meaning: 'Karanlık, koyu karanlık; haksızlık.' },
  { word: 'nur', origin: 'Arapça / Osmanlıca', meaning: 'Işık, aydınlık, parıltı.' },
  { word: 'kader', origin: 'Arapça / Osmanlıca', meaning: 'Alın yazısı, yazgı.' },
  { word: 'felek', origin: 'Arapça / Osmanlıca', meaning: 'Gökyüzü, dünya, talih, kader.' },
  { word: 'devran', origin: 'Arapça / Osmanlıca', meaning: 'Zaman, çağ, dönüş, talih.' },
  { word: 'yad', origin: 'Farsça / Osmanlıca', meaning: 'Anma, hatırlama, hatır.' },
  { word: 'serap', origin: 'Arapça / Osmanlıca', meaning: 'Çölde uzaktan su gibi görünen ışık yanılması; boş hayal.' },
  { word: 'nihan', origin: 'Farsça / Osmanlıca', meaning: 'Gizli, saklı, görünmeyen.' },
  { word: 'aşikar', origin: 'Farsça / Osmanlıca', meaning: 'Açık, belli, ortada olan.' }
];

const SAMPLE_POEMS = {
  siyah: `Bende Mecnûn'dan füzûn âşıklık isti'dâdı var
Âşık-ı sâdık menem Mecnûn'un ancak adı var
Gam u hicran ile geçer ömrüm, dil biçare
Bir seher vakti visal umuduyla yanar pare pare`,
  umut: `Güzel günler göreceğiz çocuklar,
Güneşli günler göreceğiz.
Motorları maviliklere süreceğiz çocuklar,
Işıklı maviliklere süreceğiz.
Yarınlar umutla, sabırla ve ışıkla gelecek.`,
  ozlem: `Artık demir almak günü gelmişse zamandan,
Meçhule giden bir gemi kalkar bu limandan.
Hiç yolcusu yokmuş gibi sessizce alır yol;
Sallanmaz o kalkışta ne mendil ne de bir kol.
Mazi ve hatıralar kalır geride hüzünle.`
};

/**
 * Yüzdeleri toplamı tam 100 olacak şekilde normalize eder (Largest Remainder Method).
 */
function normalizeTo100(rawScores) {
  const total = rawScores.reduce((acc, v) => acc + v, 0);
  if (total === 0) {
    // Varsayılan dengeli dağılım (toplam 100)
    return [18, 16, 22, 18, 16, 10];
  }

  const exact = rawScores.map((v) => (v / total) * 100);
  const floored = exact.map((v) => Math.floor(v));
  let remainder = 100 - floored.reduce((acc, v) => acc + v, 0);

  const indices = exact
    .map((v, i) => ({ i, frac: v - floored[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k++) {
    floored[indices[k].i] += 1;
  }

  return floored;
}

/**
 * Metni analiz ederek 100 puanlık duygu dağılımı, özet ve Osmanlıca sözlük çıkarır.
 */
function analyzeLiteraryText(text) {
  const clean = text.trim();
  const lower = clean.toLocaleLowerCase('tr-TR');

  const rawScores = BRAIN_REGIONS.map((region) => {
    let score = 2; // Her bölge için temel taban puanı
    region.keywords.forEach((kw) => {
      if (lower.includes(kw)) {
        score += 6;
      }
    });
    return score;
  });

  const percentages = normalizeTo100(rawScores);

  const distribution = BRAIN_REGIONS.map((region, idx) => ({
    ...region,
    percent: percentages[idx]
  }));

  // Metin özeti oluştur
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const preview = lines.slice(0, 2).join(' / ');
  const summary =
    preview.length > 140 ? preview.slice(0, 137) + '...' : preview || clean.slice(0, 140);

  // Metinde geçen Eski Türkçe / Osmanlıca kelimeleri bul
  const foundWords = OTTOMAN_DICTIONARY.filter((entry) => {
    const regex = new RegExp(`(^|[^a-zçğıöşüâîû])${entry.word}([^a-zçğıöşüâîû]|$)`, 'i');
    return regex.test(lower);
  });

  // Eğer metinde hiç eşleşme yoksa örnek/temel sözlükten birkaç kelime göster
  const dictionary = foundWords.length > 0 ? foundWords : OTTOMAN_DICTIONARY.slice(0, 6);

  return {
    summary,
    distribution,
    dictionary,
    matchedCount: foundWords.length
  };
}