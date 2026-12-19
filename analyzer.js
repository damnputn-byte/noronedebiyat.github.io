// Nöro-Edebiyat Asistanı — Yapay Zeka Analiz Mantığı (Mod 1 & Mod 2)

const AI_SYSTEM_PROMPT = `
Sen bir Nöro-Edebiyat Asistanısın.
Mod 1 (Şiir Duygu Analizi):
- Temel duygular: Hüzün/Melankoli, Mutluluk/Coşku, Korku/Kaygı, Öfke, Özlem/Nostalji, Umut/Huzur.
- Yalnızca metinde anlamlı biçimde bulunan duygulara pay ver; bulunmayan duygulara zorla puan verme (0 bırak).
- Duygu yüzdelerini tam olarak 100'e tamamla.
- Her duygu için ilgili beyin bölgesini ve neden seçildiğini açıklayan kısa bir not üret.
- Sonucu JSON biçiminde döndür.

Mod 2 (Eski Türkçe / Osmanlıca Kelime Çevirisi):
- Tek kelime veya kelime grubu sorulursa duygu analizi yapma, doğrudan sözlük moduna geç.
- Günümüz Türkçesindeki karşılığı, kökeni, bağlamsal anlamı ve örnek cümleyi ver.
- Kesin olmayan bilgiyi kesinmiş gibi sunma, uydurma anlam üretme.
`.trim();

const SCIENTIFIC_NOTE =
  'Bu eşleştirmeler eğitim ve görselleştirme amacıyla kullanılan yaklaşık ilişkilendirmelerdir. Duygular tek bir beyin bölgesinde oluşmaz; birden fazla bölgenin ve sinir ağının etkileşimiyle ortaya çıkar. Uygulamadaki noktalar gerçek nöronların ölçümü veya beyin taraması sonucu değildir; metin analizinin temsili görselleştirmesidir.';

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
    keywords: ['korku', 'kaygı', 'endişe', 'tehlike', 'karanlık', 'ürper', 'dehşet', 'vahşet', 'titrer', 'ölüm', 'mezar', 'kabus', 'uçurum', 'yalnız', 'hicran', 'zulmet']
  },
  {
    id: 'accumbens',
    emotion: 'Mutluluk / Coşku',
    region: 'Nükleus Akumbens',
    focus: 'Ödül, motivasyon ve haz süreçleri',
    color: '#34d399',
    cx: 305,
    cy: 275,
    rx: 44,
    ry: 30,
    keywords: ['mutlu', 'sevinç', 'coşku', 'haz', 'bahar', 'çiçek', 'gül', 'aşk', 'sevda', 'neşe', 'şen', 'bayram', 'ışık', 'güneş', 'cennet', 'visal', 'güzel']
  },
  {
    id: 'acc',
    emotion: 'Hüzün / Melankoli',
    region: 'Ön Singulat Korteks (ACC)',
    focus: 'Duygusal acı ve empatiyle ilişkili süreçler',
    color: '#818cf8',
    cx: 365,
    cy: 175,
    rx: 60,
    ry: 38,
    keywords: ['hüzün', 'melankoli', 'acı', 'keder', 'gam', 'elem', 'ağla', 'gözyaşı', 'yaş', 'dert', 'yara', 'ah', 'figan', 'matem', 'solgun', 'veda', 'biçare']
  },
  {
    id: 'hipokampus',
    emotion: 'Özlem / Nostalji',
    region: 'Hipokampus',
    focus: 'Anıların ve bağlamın hatırlanması',
    color: '#c084fc',
    cx: 535,
    cy: 205,
    rx: 54,
    ry: 36,
    keywords: ['özlem', 'nostalji', 'anı', 'hatıra', 'geçmiş', 'mazi', 'eski', 'çocukluk', 'dün', 'zaman', 'hatırla', 'unutma', 'iz', 'yıllar', 'gemi', 'liman', 'hasret', 'yad']
  },
  {
    id: 'prefrontal',
    emotion: 'Umut / Huzur',
    region: 'Prefrontal Korteks',
    focus: 'Planlama, değerlendirme ve bilişsel düzenleme',
    color: '#38bdf8',
    cx: 220,
    cy: 185,
    rx: 58,
    ry: 44,
    keywords: ['umut', 'huzur', 'yarın', 'gelecek', 'sabır', 'akıl', 'düşün', 'farkında', 'anlam', 'yol', 'ufuk', 'şafak', 'aydınlık', 'inan', 'direniş', 'bekle', 'seher']
  },
  {
    id: 'hipotalamus',
    emotion: 'Öfke',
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
  {
    word: 'gam',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Keder, tasa, üzüntü, kaygı.',
    contextMeaning: 'Şiirde ayrılık veya dünyanın geçiciliği karşısında duyulan iç sıkıntısını ifade eder.',
    example: 'Gam u hicran ile geçen gecelerin ardından seher beklenir.'
  },
  {
    word: 'hicran',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Ayrılık, birinden veya bir yerden ayrı kalmanın verdiği derin acı.',
    contextMeaning: 'Sevgiliden veya vatandan uzak düşmenin yarattığı yakıcı özlem anlamında kullanılır.',
    example: 'Hicran yarası, zaman geçse de gönülde tazeliğini korur.'
  },
  {
    word: 'visal',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Sevgiliye kavuşma, ulaşma.',
    contextMeaning: 'Divan şiirinde ayrılığın (hicran) zıddı olarak vuslat ve kavuşma umudunu simgeler.',
    example: 'Âşık, bir ömür visal gününün hayaliyle yaşar.'
  },
  {
    word: 'elem',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Acı, ağrı, üzüntü, keder.',
    contextMeaning: 'Ruhsal veya bedensel derin acıyı anlatmak için kullanılır.',
    example: 'Şairin dizelerinde yılların biriktirdiği elem hissediliyordu.'
  },
  {
    word: 'figan',
    origin: 'Farsça / Osmanlıca',
    meaning: 'İnleme, feryat etme, acı ile bağırma.',
    contextMeaning: 'Dayanılmaz bir kederin dışa vurumu olan feryadı betimler.',
    example: 'Bülbülün gül dalındaki figanı sabaha kadar sürdü.'
  },
  {
    word: 'mazi',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Geçmiş zaman, geride kalan yıllar.',
    contextMeaning: 'Hatıralarla yüklü eski günlere duyulan nostaljik bakışı ifade eder.',
    example: 'Maziye baktıkça çocukluk anıları bir bir canlanır.'
  },
  {
    word: 'matem',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Yas, ölümden veya büyük bir acıdan duyulan derin üzüntü.',
    contextMeaning: 'Kayıp sonrası yaşanan ağır yas atmosferini anlatır.',
    example: 'Şehir, büyük şairin ardından derin bir mateme büründü.'
  },
  {
    word: 'seher',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Tan yeri ağarmadan önceki vakit, sabahın ilk ışıkları.',
    contextMeaning: 'Karanlıktan aydınlığa geçişi, umudu ve uyanışı simgeler.',
    example: 'Seher vakti esen rüzgâr, yeni bir günün müjdecisidir.'
  },
  {
    word: 'dil',
    origin: 'Farsça / Osmanlıca',
    meaning: 'Gönül, kalp, yürek.',
    contextMeaning: 'Klasik edebiyatta duyguların ve aşkın merkezi olan gönül anlamındadır.',
    example: 'Dil biçare kaldığında teselliyi yine şiirde bulur.'
  },
  {
    word: 'biçare',
    origin: 'Farsça / Osmanlıca',
    meaning: 'Çaresiz, zavallı, umarsız.',
    contextMeaning: 'Dert karşısında çare bulamayan âşığın hâlini betimler.',
    example: 'Biçare yolcu, fırtınanın dinmesini bekledi.'
  },
  {
    word: 'hasret',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Özlem, birine veya bir şeye duyulan kavuşma arzusu.',
    contextMeaning: 'Uzakta olana duyulan yoğun özlem duygusunu vurgular.',
    example: 'Yıllar süren hasret, limanda son buldu.'
  },
  {
    word: 'şafak',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Güneş doğmadan önce ufukta beliren kızıllık.',
    contextMeaning: 'Yeni başlangıçları ve aydınlık yarınlara duyulan umudu temsil eder.',
    example: 'Şafak sökerken ufukta umut dolu bir aydınlık belirdi.'
  },
  {
    word: 'ufuk',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Gökyüzü ile yeryüzünün birleşir gibi göründüğü çizgi; görüş açısı.',
    contextMeaning: 'Geleceğe dair beklentiyi ve geniş bakış açısını simgeler.',
    example: 'Gözlerini ufka dikip gelecek güzel günleri düşündü.'
  },
  {
    word: 'zulmet',
    origin: 'Arapça / Osmanlıca',
    meaning: 'Karanlık, koyu karanlık; haksızlık.',
    contextMeaning: 'Umutsuzluk, korku veya baskı ortamını simgeleyen karanlık anlamındadır.',
    example: 'Zulmet ne kadar koyu olursa olsun, bir kıvılcım onu dağıtır.'
  },
  {
    word: 'yad',
    origin: 'Farsça / Osmanlıca',
    meaning: 'Anma, hatırlama, hatır.',
    contextMeaning: 'Geçmişteki bir kişiyi veya anıyı sevgiyle anmak için kullanılır.',
    example: 'Eski dostları her buluşmada saygıyla yad ederiz.'
  }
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
 * Yalnızca puanı > 0 olan duyguları tam 100'e tamamlar; bulunmayan duygular 0 kalır.
 */
function normalizeActiveTo100(rawScores) {
  const total = rawScores.reduce((acc, v) => acc + v, 0);
  if (total === 0) return rawScores.map(() => 0);

  const exact = rawScores.map((v) => (v > 0 ? (v / total) * 100 : 0));
  const floored = exact.map((v) => Math.floor(v));
  let remainder = 100 - floored.reduce((acc, v) => acc + v, 0);

  const indices = exact
    .map((v, i) => ({ i, frac: v - floored[i], active: rawScores[i] > 0 }))
    .filter((item) => item.active)
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder && k < indices.length; k++) {
    floored[indices[k].i] += 1;
  }

  return floored;
}

/**
 * Girdinin Mod 2 (kelime/kelime grubu) mu yoksa Mod 1 (şiir/metin) mi olduğunu belirler.
 */
function detectInputMode(text) {
  const clean = text.trim();
  const hasNewline = /\r?\n/.test(clean);
  const words = clean.split(/\s+/).filter(Boolean);
  if (!hasNewline && words.length <= 3) {
    return 'dictionary_lookup';
  }
  return 'poem_analysis';
}

// Buraya kendi Gemini API anahtarınızı yazın (ör. 'AIzaSy...')
const GEMINI_API_KEY = 'AQ.Ab8RN6LZdKBNbhNyr7Q84b28AzgkNIRz1Mrc5dSaeFsGWxWzYQ';

function getGeminiApiKey() {
  return GEMINI_API_KEY.trim();
}

async function analyzeWithGemini(text, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const schemaInstruction = `
Yanıtını YALNIZCA geçerli bir JSON nesnesi olarak döndür.
Eğer girdi tek kelime veya kısa kelime grubu (sözlük sorgusu) ise Mod 2 formatını kullan:
{
  "mode": "dictionary_lookup",
  "query": "aranan kelime",
  "dictionary": [
    {
      "word": "kelime",
      "origin": "kökeni (ör. Arapça / Osmanlıca)",
      "meaning": "günümüz Türkçesindeki karşılığı",
      "contextMeaning": "bağlamsal anlamı",
      "example": "örnek cümle"
    }
  ]
}

Eğer girdi şiir veya edebi metin ise Mod 1 formatını kullan:
{
  "mode": "poem_analysis",
  "summary": "metnin kısa özeti veya ilk iki dizesi",
  "emotions": [
    { "id": "amigdala", "percent": 0, "reason": "kısa gerekçe" },
    { "id": "accumbens", "percent": 0, "reason": "kısa gerekçe" },
    { "id": "acc", "percent": 0, "reason": "kısa gerekçe" },
    { "id": "hipokampus", "percent": 0, "reason": "kısa gerekçe" },
    { "id": "prefrontal", "percent": 0, "reason": "kısa gerekçe" },
    { "id": "hipotalamus", "percent": 0, "reason": "kısa gerekçe" }
  ],
  "dictionary": [
    {
      "word": "metindeki eski/osmanlıca kelime",
      "origin": "kökeni",
      "meaning": "günümüz Türkçesi",
      "contextMeaning": "şiirdeki bağlamsal anlamı",
      "example": "örnek cümle"
    }
  ]
}
Not: emotions dizisindeki id değerleri tam olarak amigdala (Korku/Kaygı), accumbens (Mutluluk/Coşku), acc (Hüzün/Melankoli), hipokampus (Özlem/Nostalji), prefrontal (Umut/Huzur), hipotalamus (Öfke) olmalıdır ve percent değerleri toplamı 100 olmalıdır.`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: `${AI_SYSTEM_PROMPT}\n\n${schemaInstruction}` }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API hatası: ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API boş yanıt döndürdü.');
  }

  const parsed = JSON.parse(rawText);

  if (parsed.mode === 'dictionary_lookup' && Array.isArray(parsed.dictionary) && parsed.dictionary.length > 0) {
    return {
      mode: 'dictionary_lookup',
      query: parsed.query || text.trim(),
      dictionary: parsed.dictionary
    };
  }

  if (parsed.mode === 'poem_analysis' && Array.isArray(parsed.emotions)) {
    const rawPercents = BRAIN_REGIONS.map((region) => {
      const found = parsed.emotions.find((e) => e.id === region.id);
      const val = found ? Number(found.percent) : 0;
      return Number.isFinite(val) && val > 0 ? val : 0;
    });

    const normalized = normalizeActiveTo100(
      rawPercents.every((p) => p === 0) ? [0, 0, 60, 0, 40, 0] : rawPercents
    );

    const emotions = BRAIN_REGIONS.map((region, idx) => {
      const found = parsed.emotions.find((e) => e.id === region.id);
      const percent = normalized[idx];
      const reason =
        (found && found.reason) ||
        (percent > 0
          ? `Metnin anlatım tonu ${region.focus.toLocaleLower('tr-TR')} ile ilişkilendirildi.`
          : 'Metinde bu duyguya dair belirgin bir gösterge bulunmadığı için puan verilmedi.');

      return {
        ...region,
        percent,
        points: percent,
        reason
      };
    });

    const dictList =
      Array.isArray(parsed.dictionary) && parsed.dictionary.length > 0
        ? parsed.dictionary
        : OTTOMAN_DICTIONARY.slice(0, 6);

    return {
      mode: 'poem_analysis',
      summary: parsed.summary || text.trim().slice(0, 140),
      emotions,
      totalPoints: emotions.reduce((acc, e) => acc + e.points, 0),
      scientificNote: SCIENTIFIC_NOTE,
      dictionary: dictList,
      matchedWordCount: Array.isArray(parsed.dictionary) ? parsed.dictionary.length : 0
    };
  }

  throw new Error('Gemini API yanıtı beklenen şemayla eşleşmedi.');
}

/**
 * Mod 1 & Mod 2 birleşik analiz motoru (Gemini API + yerel yedek analiz).
 */
async function analyzeLiteraryText(text) {
  const apiKey = getGeminiApiKey();
  if (apiKey) {
    try {
      return await analyzeWithGemini(text, apiKey);
    } catch (err) {
      console.warn('Gemini API kullanılamadı, yerel analiz motoruna geçiliyor:', err);
    }
  }
  return analyzeLocalHeuristic(text);
}

function analyzeLocalHeuristic(text) {
  const clean = text.trim();
  const lower = clean.toLocaleLowerCase('tr-TR');
  const mode = detectInputMode(clean);

  // MOD 2: Tek kelime veya kelime grubu -> Doğrudan Sözlük Modu
  if (mode === 'dictionary_lookup') {
    const tokens = lower.split(/\s+/).map((t) => t.replace(/[.,!?;:"'()]/g, ''));
    const matched = OTTOMAN_DICTIONARY.filter((entry) =>
      tokens.some((t) => entry.word === t || entry.word.includes(t) || t.includes(entry.word))
    );

    const results =
      matched.length > 0
        ? matched
        : [
          {
            word: clean,
            origin: 'Bilinmiyor (Yerel Sözlükte Doğrulanamadı)',
            meaning: 'Bu kelime mevcut yerel sözlükte doğrulanamadı. Kesin olmayan bilgi üretilmemiştir.',
            contextMeaning: 'Doğrulanmış bir Osmanlıca/Eski Türkçe sözlük kaynağından kontrol edilmesi önerilir.',
            example: '—'
          }
        ];

    return {
      mode: 'dictionary_lookup',
      query: clean,
      dictionary: results
    };
  }

  // MOD 1: Şiir / Metin Duygu Analizi
  const matchedKeywordsByRegion = BRAIN_REGIONS.map((region) =>
    region.keywords.filter((kw) => lower.includes(kw))
  );

  let rawScores = matchedKeywordsByRegion.map((kws) => kws.length * 10);

  // Hiçbir anahtar kelime eşleşmezse, metnin genel bağlamı için yalnızca 1 baskın varsayılan duyguya pay ver
  if (rawScores.every((s) => s === 0)) {
    rawScores = [0, 0, 60, 0, 40, 0];
  }

  const percentages = normalizeActiveTo100(rawScores);

  const emotions = BRAIN_REGIONS.map((region, idx) => {
    const kws = matchedKeywordsByRegion[idx];
    const percent = percentages[idx];
    const reason =
      percent > 0
        ? kws.length > 0
          ? `Metindeki "${kws.slice(0, 3).join('", "')}" ifadeleri ${region.focus.toLocaleLower('tr-TR')} ile ilişkilendirildi.`
          : `Metnin genel anlatım tonu ${region.focus.toLocaleLower('tr-TR')} ile ilişkilendirildi.`
        : 'Metinde bu duyguya dair belirgin bir gösterge bulunmadığı için puan verilmedi.';

    return {
      ...region,
      percent,
      points: percent,
      reason
    };
  });

  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const preview = lines.slice(0, 2).join(' / ');
  const summary =
    preview.length > 140 ? preview.slice(0, 137) + '...' : preview || clean.slice(0, 140);

  const foundWords = OTTOMAN_DICTIONARY.filter((entry) => {
    const regex = new RegExp(`(^|[^a-zçğıöşüâîû])${entry.word}([^a-zçğıöşüâîû]|$)`, 'i');
    return regex.test(lower);
  });

  return {
    mode: 'poem_analysis',
    summary,
    emotions,
    totalPoints: emotions.reduce((acc, e) => acc + e.points, 0),
    scientificNote: SCIENTIFIC_NOTE,
    dictionary: foundWords.length > 0 ? foundWords : OTTOMAN_DICTIONARY.slice(0, 6),
    matchedWordCount: foundWords.length
  };
}
