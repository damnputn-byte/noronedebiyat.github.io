const GEMINI_STORAGE_KEY = "noro_edebiyat_gemini_key";

function getGeminiEndpoint() {
  const key = (localStorage.getItem(GEMINI_STORAGE_KEY) || "").trim();
  if (!key) {
    throw new Error("Lütfen önce Gemini API anahtarınızı (AIzaSy...) girip Kaydet'e basın.");
  }
  return `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`;
}

// Anatomical region coordinates & colors for the 100-point brain map
const BRAIN_REGIONS = {
  "Amigdala": {
    cx: 315, cy: 285, rx: 28, ry: 20,
    color: "#fb7185",
    focus: "Tehdit ve duygusal önem değerlendirmesi"
  },
  "Nükleus Akumbens": {
    cx: 255, cy: 240, rx: 30, ry: 22,
    color: "#34d399",
    focus: "Ödül, motivasyon ve haz süreçleri"
  },
  "Ön Singulat Korteks (ACC)": {
    cx: 305, cy: 135, rx: 45, ry: 28,
    color: "#818cf8",
    focus: "Duygusal acı ve empatiyle ilişkili süreçler"
  },
  "Hipokampus": {
    cx: 395, cy: 235, rx: 42, ry: 28,
    color: "#fbbf24",
    focus: "Anıların ve bağlamın hatırlanması"
  },
  "Prefrontal Korteks": {
    cx: 185, cy: 185, rx: 42, ry: 38,
    color: "#38bdf8",
    focus: "Planlama, değerlendirme ve bilişsel düzenleme"
  },
  "Hipotalamus": {
    cx: 310, cy: 220, rx: 24, ry: 18,
    color: "#f97316",
    focus: "Stres yanıtları ve duygusal tepkiler"
  }
};

const SAMPLES = {
  huzun: `Artık demir almak günü gelmişse zamandan,\nMeçhule giden bir gemi kalkar bu limandan.\nHiç yolcusu yokmuş gibi sessizce alır yol;\nSallanmaz o kalkışta ne mendil ne de bir kol.`,
  umut: `Güzel günler göreceğiz çocuklar,\ngüneşli günler göreceğiz.\nMotorları maviliklere süreceğiz çocuklar,\nışıklı maviliklere süreceğiz.`,
  osmanlica: `Hicran ile yanan gönlümde bir ahval-i perişan,\nVuslat ümidiyle beklerim mehtabı her şeb-i tar.`
};

const state = {
  activeTab: "text",
  currentPoem: "",
  analysisResult: null,
  uploadedImageBase64: null,
  uploadedImageMime: null,
  recognition: null,
  isRecording: false
};

// DOM Elements
const screens = document.querySelectorAll(".screen");
const navPills = document.querySelectorAll(".nav-pill");
const navBrain = document.getElementById("nav-brain");
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");
const poemInput = document.getElementById("poem-input");
const voiceTranscript = document.getElementById("voice-transcript");
const voiceBtn = document.getElementById("voice-btn");
const voiceStatus = document.getElementById("voice-status");
const photoInput = document.getElementById("photo-input");
const selectPhotoBtn = document.getElementById("select-photo-btn");
const uploadPrompt = document.getElementById("upload-prompt");
const uploadPreview = document.getElementById("upload-preview");
const previewImg = document.getElementById("preview-img");
const extractTextBtn = document.getElementById("extract-text-btn");
const clearPhotoBtn = document.getElementById("clear-photo-btn");
const ocrStatus = document.getElementById("ocr-status");
const analyzeBtn = document.getElementById("analyze-btn");
const analyzeSpinner = document.getElementById("analyze-spinner");
const analyzeBtnText = document.getElementById("analyze-btn-text");
const errorBanner = document.getElementById("error-banner");

// API Key UI (stored only in user's browser localStorage)
const apiKeyInput = document.getElementById("api-key-input");
const saveApiKeyBtn = document.getElementById("save-api-key-btn");
const apiKeyStatus = document.getElementById("api-key-status");

function refreshApiKeyStatus() {
  const saved = (localStorage.getItem(GEMINI_STORAGE_KEY) || "").trim();
  if (saved) {
    apiKeyStatus.textContent = "Tarayıcıda kayıtlı";
    apiKeyStatus.classList.add("saved");
    apiKeyInput.value = saved;
  } else {
    apiKeyStatus.textContent = "Kayıtlı değil";
    apiKeyStatus.classList.remove("saved");
  }
}

saveApiKeyBtn.addEventListener("click", () => {
  const val = apiKeyInput.value.trim();
  if (val) {
    localStorage.setItem(GEMINI_STORAGE_KEY, val);
  } else {
    localStorage.removeItem(GEMINI_STORAGE_KEY);
  }
  refreshApiKeyStatus();
});

refreshApiKeyStatus();

// Navigation
function showScreen(screenId) {
  screens.forEach(s => s.classList.toggle("active", s.id === screenId));
  navPills.forEach(p => p.classList.toggle("active", p.dataset.screen === screenId));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navPills.forEach(pill => {
  pill.addEventListener("click", () => {
    if (!pill.disabled) showScreen(pill.dataset.screen);
  });
});

document.getElementById("nav-home").addEventListener("click", () => showScreen("screen-1"));
document.getElementById("open-dict-btn").addEventListener("click", () => showScreen("screen-3"));
document.getElementById("back-to-brain-btn").addEventListener("click", () => showScreen("screen-2"));

// Tabs
tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    state.activeTab = btn.dataset.tab;
    tabBtns.forEach(b => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-selected", b === btn ? "true" : "false");
    });
    tabPanels.forEach(p => p.classList.toggle("active", p.id === `tab-${state.activeTab}`));
  });
});

// Sample chips
document.querySelectorAll(".chip-btn[data-sample]").forEach(btn => {
  btn.addEventListener("click", () => {
    poemInput.value = SAMPLES[btn.dataset.sample] || "";
    errorBanner.classList.add("hidden");
  });
});

// Voice Recognition (Web Speech API)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "tr-TR";
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let text = "";
    for (let i = 0; i < event.results.length; i++) {
      text += event.results[i][0].transcript + " ";
    }
    voiceTranscript.value = text.trim();
  };

  recognition.onerror = (event) => {
    voiceStatus.textContent = "Mikrofon hatası: " + event.error;
    state.isRecording = false;
    voiceBtn.classList.remove("recording");
  };

  recognition.onend = () => {
    if (state.isRecording) {
      state.isRecording = false;
      voiceBtn.classList.remove("recording");
      voiceStatus.textContent = "Konuşmaya Başla";
    }
  };

  state.recognition = recognition;
}

voiceBtn.addEventListener("click", () => {
  if (!state.recognition) {
    alert("Tarayıcınız ses algılama (Web Speech API) özelliğini desteklemiyor. Lütfen Chrome veya Edge kullanın.");
    return;
  }
  if (state.isRecording) {
    state.recognition.stop();
    state.isRecording = false;
    voiceBtn.classList.remove("recording");
    voiceStatus.textContent = "Konuşmaya Başla";
  } else {
    state.recognition.start();
    state.isRecording = true;
    voiceBtn.classList.add("recording");
    voiceStatus.textContent = "Dinleniyor... (Durdur)";
  }
});

// Photo Upload & Gemini Vision OCR
selectPhotoBtn.addEventListener("click", () => photoInput.click());

photoInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = reader.result;
    previewImg.src = dataUrl;
    state.uploadedImageBase64 = dataUrl.split(",")[1];
    state.uploadedImageMime = file.type || "image/jpeg";
    uploadPrompt.classList.add("hidden");
    uploadPreview.classList.remove("hidden");
    ocrStatus.textContent = "";
  };
  reader.readAsDataURL(file);
});

clearPhotoBtn.addEventListener("click", () => {
  photoInput.value = "";
  state.uploadedImageBase64 = null;
  state.uploadedImageMime = null;
  uploadPreview.classList.add("hidden");
  uploadPrompt.classList.remove("hidden");
  ocrStatus.textContent = "";
});

extractTextBtn.addEventListener("click", async () => {
  if (!state.uploadedImageBase64) return;
  ocrStatus.textContent = "Görseldeki metin okunuyor...";
  extractTextBtn.disabled = true;
  try {
    const text = await callGemini({
      contents: [{
        parts: [
          { text: "Bu görseldeki şiiri veya edebi metni Türkçe karakterlere dikkat ederek satır satır metin olarak çıkar. Sadece metni döndür, başka açıklama ekleme." },
          { inline_data: { mime_type: state.uploadedImageMime, data: state.uploadedImageBase64 } }
        ]
      }]
    });
    poemInput.value = text.trim();
    ocrStatus.textContent = "Metin başarıyla çıkarıldı ve Metin Yazma sekmesine aktarıldı.";
    tabBtns[0].click();
  } catch (err) {
    ocrStatus.textContent = "Görsel okunamadı: " + err.message;
  } finally {
    extractTextBtn.disabled = false;
  }
});

// Gemini API Helper
async function callGemini(payload) {
  const endpoint = getGeminiEndpoint();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API Hatası (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!candidate) {
    throw new Error("Yapay zekadan geçerli bir yanıt alınamadı.");
  }
  return candidate;
}

function parseJsonResponse(rawText) {
  const cleaned = rawText.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned);
}

// Analyze Button (Mod 1)
analyzeBtn.addEventListener("click", async () => {
  errorBanner.classList.add("hidden");
  let text = "";
  if (state.activeTab === "text") text = poemInput.value.trim();
  else if (state.activeTab === "voice") text = voiceTranscript.value.trim();
  else if (state.activeTab === "photo") text = poemInput.value.trim();

  if (!text) {
    errorBanner.textContent = "Lütfen analiz edilecek bir şiir veya metin girin (veya görselden metni çıkarın).";
    errorBanner.classList.remove("hidden");
    return;
  }

  state.currentPoem = text;
  setAnalyzeLoading(true);

  try {
    const prompt = `Sen bir Nöro-Edebiyat Asistanısın. Aşağıdaki şiiri veya edebi metni analiz et.

Kurallar:
1. Metindeki temel duyguları belirle: Hüzün/Melankoli, Mutluluk/Coşku, Korku/Kaygı, Öfke, Özlem/Nostalji, Umut/Huzur.
2. Duygu yüzdelerini tam olarak 100'e tamamla (toplam = 100). Yalnızca metinde anlamlı biçimde bulunan duygulara pay ver; bulunmayan duygulara zorla puan verme.
3. Her duyguyu aşağıdaki beyin bölgelerinden tam olarak biriyle eşleştir:
   - Korku/Kaygı -> "Amigdala"
   - Mutluluk/Coşku -> "Nükleus Akumbens"
   - Hüzün/Melankoli -> "Ön Singulat Korteks (ACC)"
   - Özlem/Nostalji -> "Hipokampus"
   - Umut/Huzur -> "Prefrontal Korteks"
   - Öfke -> "Hipotalamus"
4. Her duygu için bu ilişkinin neden seçildiğini açıklayan kısa bir Türkçe not üret.
5. Metinde geçen Eski Türkçe veya Osmanlıca kelimeler varsa en fazla 5 tanesini "bilinmeyen_kelimeler" dizisinde listele.
6. Yanıtı SADECE aşağıdaki JSON formatında döndür:
{
  "ozet": "Şiirin kısa özeti ve ana teması",
  "duygular": [
    {
      "duygu": "Duygu adı",
      "yuzde": 45,
      "beyin_bolgesi": "Bölge adı",
      "aciklama": "Kısa açıklama"
    }
  ],
  "bilinmeyen_kelimeler": ["kelime1", "kelime2"]
}

Metin:
"""
${text}
"""`;

    const raw = await callGemini({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = parseJsonResponse(raw);
    normalizePercentages(result.duygular);
    state.analysisResult = result;

    renderScreen2(result, text);
    navBrain.disabled = false;
    showScreen("screen-2");
  } catch (err) {
    errorBanner.textContent = "Analiz sırasında bir hata oluştu: " + err.message;
    errorBanner.classList.remove("hidden");
  } finally {
    setAnalyzeLoading(false);
  }
});

function setAnalyzeLoading(isLoading) {
  analyzeBtn.disabled = isLoading;
  analyzeSpinner.classList.toggle("hidden", !isLoading);
  analyzeBtnText.textContent = isLoading ? "Analiz Ediliyor..." : "Beyin Haritasını Analiz Et";
}

function normalizePercentages(emotions) {
  if (!Array.isArray(emotions) || emotions.length === 0) return;
  let sum = emotions.reduce((acc, e) => acc + Math.round(Number(e.yuzde) || 0), 0);
  emotions.forEach(e => { e.yuzde = Math.round(Number(e.yuzde) || 0); });
  if (sum !== 100 && emotions.length > 0) {
    emotions[0].yuzde += (100 - sum);
  }
}

// Render Screen 2
function renderScreen2(result, poemText) {
  document.getElementById("poem-summary").textContent = result.ozet || "";
  document.getElementById("poem-excerpt").textContent = poemText.length > 260 ? poemText.slice(0, 260) + "..." : poemText;

  const listEl = document.getElementById("emotion-list");
  listEl.innerHTML = "";

  const dotsLayer = document.getElementById("brain-dots-layer");
  dotsLayer.innerHTML = "";
  document.getElementById("dot-info-box").classList.add("hidden");

  let totalDots = 0;

  result.duygular.forEach(item => {
    const region = BRAIN_REGIONS[item.beyin_bolgesi] || BRAIN_REGIONS["Prefrontal Korteks"];
    const count = Math.max(0, item.yuzde);
    totalDots += count;

    // Breakdown card item
    const card = document.createElement("div");
    card.className = "emotion-item";
    card.innerHTML = `
      <div class="emotion-item-top">
        <span class="emotion-name">
          <span class="emotion-dot-swatch" style="background:${region.color}"></span>
          ${item.duygu}
        </span>
        <strong>%${item.yuzde} (${count} nokta)</strong>
      </div>
      <div class="emotion-meta">Bölge: ${item.beyin_bolgesi}</div>
      <div class="emotion-bar-track">
        <div class="emotion-bar-fill" style="width:${item.yuzde}%; background:${region.color}"></div>
      </div>
      <p class="emotion-reason">${item.aciklama}</p>
    `;
    listEl.appendChild(card);

    // Generate `count` glowing dots inside the region ellipse
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const x = region.cx + r * region.rx * Math.cos(angle);
      const y = region.cy + r * region.ry * Math.sin(angle);

      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", x.toFixed(1));
      dot.setAttribute("cy", y.toFixed(1));
      dot.setAttribute("r", "4.2");
      dot.setAttribute("fill", region.color);
      dot.setAttribute("class", "brain-dot");

      const showInfo = () => {
        document.getElementById("info-color").style.background = region.color;
        document.getElementById("info-emotion").textContent = item.duygu;
        document.getElementById("info-percent").textContent = `%${item.yuzde} (${count} nokta)`;
        document.getElementById("info-region").textContent = `Beyin Bölgesi: ${item.beyin_bolgesi} • ${region.focus}`;
        document.getElementById("info-desc").textContent = item.aciklama;
        document.getElementById("dot-info-box").classList.remove("hidden");
      };

      dot.addEventListener("mouseenter", showInfo);
      dot.addEventListener("click", showInfo);
      dotsLayer.appendChild(dot);
    }
  });

  document.getElementById("total-points-badge").textContent = `${totalDots}/100`;

  // Populate Screen 3 suggestions
  const sugContainer = document.getElementById("dict-suggestions");
  const sugList = document.getElementById("dict-suggestion-list");
  const backBtn = document.getElementById("back-to-brain-btn");
  backBtn.classList.remove("hidden");

  if (Array.isArray(result.bilinmeyen_kelimeler) && result.bilinmeyen_kelimeler.length > 0) {
    sugList.innerHTML = "";
    result.bilinmeyen_kelimeler.forEach(word => {
      const btn = document.createElement("button");
      btn.className = "chip-btn";
      btn.textContent = word;
      btn.addEventListener("click", () => {
        document.getElementById("dict-input").value = word;
        lookupWord(word);
      });
      sugList.appendChild(btn);
    });
    sugContainer.classList.remove("hidden");
  } else {
    sugContainer.classList.add("hidden");
  }
}

// Screen 3: Mod 2 - Eski Türkçe / Osmanlıca Kelime Sözlüğü
const dictInput = document.getElementById("dict-input");
const dictSearchBtn = document.getElementById("dict-search-btn");
const dictSpinner = document.getElementById("dict-spinner");
const dictError = document.getElementById("dict-error");
const dictResult = document.getElementById("dict-result");

dictSearchBtn.addEventListener("click", () => {
  const word = dictInput.value.trim();
  if (word) lookupWord(word);
});

dictInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const word = dictInput.value.trim();
    if (word) lookupWord(word);
  }
});

async function lookupWord(word) {
  dictError.classList.add("hidden");
  dictResult.classList.add("hidden");
  dictSearchBtn.disabled = true;
  dictSpinner.classList.remove("hidden");

  const contextInfo = state.currentPoem
    ? `Kullanıcının incelediği şiir/metin bağlamı:\n"""\n${state.currentPoem}\n"""`
    : "Bağlam verilmedi; genel edebi kullanımını açıkla.";

  const prompt = `Sen bir Eski Türkçe ve Osmanlıca Edebiyat Sözlüğü uzmanısın.
Kullanıcı "${word}" kelimesini veya kelime grubunu sordu. Duygu analizi YAPMA; doğrudan sözlük modunda yanıt ver.
Kesin olmayan bilgiyi kesinmiş gibi sunma; uydurma anlam üretme, sözlük ve edebiyat kaynaklarına sadık kal.

${contextInfo}

Yanıtı SADECE aşağıdaki JSON formatında döndür:
{
  "kelime": "${word}",
  "gunumuz_anlami": "Günümüz Türkçesindeki en uygun karşılığı",
  "koken": "Biliniyorsa kökeni (örn: Arapça, Farsça, Eski Türkçe; bilinmiyorsa 'Kesin köken bilgisi belirtilmemiştir')",
  "baglamsal_anlam": "Şiir veya cümle içindeki bağlamsal anlamı",
  "ornek_cumle": "Kısa ve anlaşılır örnek kullanım"
}`;

  try {
    const raw = await callGemini({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    });
    const data = parseJsonResponse(raw);

    document.getElementById("res-word").textContent = data.kelime || word;
    document.getElementById("res-origin").textContent = `Köken: ${data.koken || "Bilinmiyor"}`;
    document.getElementById("res-meaning").textContent = data.gunumuz_anlami || "-";
    document.getElementById("res-context").textContent = data.baglamsal_anlam || "-";
    document.getElementById("res-example").textContent = data.ornek_cumle ? `"${data.ornek_cumle}"` : "-";

    dictResult.classList.remove("hidden");
  } catch (err) {
    dictError.textContent = "Sözlük sorgusu sırasında hata oluştu: " + err.message;
    dictError.classList.remove("hidden");
  } finally {
    dictSearchBtn.disabled = false;
    dictSpinner.classList.add("hidden");
  }
}
