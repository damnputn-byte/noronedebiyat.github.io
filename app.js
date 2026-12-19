document.addEventListener('DOMContentLoaded', () => {
  // Ekranlar ve Gezinme
  const screens = document.querySelectorAll('.screen');
  const stepPills = document.querySelectorAll('.step-pill');
  const navStep2 = document.getElementById('nav-step-2');
  const navStep3 = document.getElementById('nav-step-3');

  // Ekran 1 Elemanları
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const poemInput = document.getElementById('poem-input');
  const voiceTranscript = document.getElementById('voice-transcript');
  const photoTextOutput = document.getElementById('photo-text-output');
  const btnAnalyze = document.getElementById('btn-analyze');

  // Ses Algılama
  const btnMic = document.getElementById('btn-mic');
  const micLabel = document.getElementById('mic-label');
  const voiceStatus = document.getElementById('voice-status');

  // Fotoğraf Yükleme
  const photoUpload = document.getElementById('photo-upload');
  const photoPreviewWrap = document.getElementById('photo-preview-wrap');
  const photoPreview = document.getElementById('photo-preview');

  // Ekran 2 Elemanları
  const poemSummaryText = document.getElementById('poem-summary-text');
  const brainDotsLayer = document.getElementById('brain-dots-layer');
  const emotionList = document.getElementById('emotion-list');
  const emotionTableBody = document.getElementById('emotion-table-body');
  const totalPointsBadge = document.getElementById('total-points-badge');
  const infoRegionBadge = document.getElementById('info-region-badge');
  const infoEmotionTitle = document.getElementById('info-emotion-title');
  const infoPercent = document.getElementById('info-percent');
  const infoFocus = document.getElementById('info-focus');

  // Ekran 3 Elemanları
  const dictGrid = document.getElementById('dict-grid');
  const dictSearch = document.getElementById('dict-search');
  const dictCount = document.getElementById('dict-count');

  let activeTab = 'tab-text';
  let currentAnalysis = null;

  function showScreen(screenId) {
    screens.forEach((s) => s.classList.toggle('active', s.id === screenId));
    stepPills.forEach((p) => p.classList.toggle('active', p.dataset.screen === screenId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  stepPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      if (!pill.disabled) showScreen(pill.dataset.screen);
    });
  });

  document.getElementById('btn-back-1').addEventListener('click', () => showScreen('screen-1'));
  document.getElementById('btn-back-2').addEventListener('click', () => showScreen('screen-2'));
  document.getElementById('btn-open-dict').addEventListener('click', () => showScreen('screen-3'));

  // Sekme Geçişleri
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      tabPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === activeTab);
      });
    });
  });

  // Örnek Şiir Butonları
  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.sample;
      if (SAMPLE_POEMS[key]) {
        poemInput.value = SAMPLE_POEMS[key];
      }
    });
  });

  // Ses Algılama (Web Speech API)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isRecording = false;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'tr-TR';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      voiceTranscript.value = transcript.trim();
    };

    recognition.onerror = () => {
      isRecording = false;
      btnMic.classList.remove('recording');
      micLabel.textContent = 'Mikrofonu Başlat (Türkçe)';
      voiceStatus.textContent = 'Ses algılama sırasında bir hata oluştu. Lütfen mikrofon iznini kontrol edin.';
    };

    recognition.onend = () => {
      isRecording = false;
      btnMic.classList.remove('recording');
      micLabel.textContent = 'Mikrofonu Başlat (Türkçe)';
    };
  }

  btnMic.addEventListener('click', () => {
    if (!recognition) {
      voiceStatus.textContent = 'Tarayıcınız Web Speech API ses algılamayı desteklemiyor. Metni aşağıya manuel yazabilirsiniz.';
      return;
    }
    if (isRecording) {
      recognition.stop();
    } else {
      isRecording = true;
      btnMic.classList.add('recording');
      micLabel.textContent = 'Dinleniyor... Durdurmak için tıklayın';
      voiceStatus.textContent = 'Şiiri okuyun veya dinletin, sözcükler anlık olarak aktarılacaktır.';
      recognition.start();
    }
  });

  // Fotoğraf Yükleme
  photoUpload.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      photoPreview.src = ev.target.result;
      photoPreviewWrap.classList.remove('hidden');
      if (!photoTextOutput.value.trim()) {
        photoTextOutput.value = SAMPLE_POEMS.siyah;
      }
    };
    reader.readAsDataURL(file);
  });

  // Aktif Sekmeden Metni Al
  function getActiveText() {
    if (activeTab === 'tab-text') return poemInput.value.trim();
    if (activeTab === 'tab-voice') return voiceTranscript.value.trim();
    if (activeTab === 'tab-photo') return photoTextOutput.value.trim();
    return '';
  }

  // Analiz Et Butonu
  btnAnalyze.addEventListener('click', async () => {
    const text = getActiveText();
    if (!text) {
      alert('Lütfen analiz etmek için bir şiir veya edebi metin girin.');
      return;
    }

    const originalLabel = btnAnalyze.textContent;
    btnAnalyze.disabled = true;
    btnAnalyze.textContent = 'Analiz Ediliyor...';

    try {
      currentAnalysis = await analyzeLiteraryText(text);

      if (currentAnalysis.mode === 'dictionary_lookup') {
        renderDictionary(currentAnalysis.dictionary);
        navStep3.disabled = false;
        showScreen('screen-3');
        return;
      }

      renderScreen2(currentAnalysis);
      renderDictionary(currentAnalysis.dictionary);

      navStep2.disabled = false;
      navStep3.disabled = false;
      showScreen('screen-2');
    } finally {
      btnAnalyze.disabled = false;
      btnAnalyze.textContent = originalLabel;
    }
  });

  // Bilgi Kutusunu Güncelle
  function updateInfoBox(regionData) {
    infoRegionBadge.textContent = regionData.region;
    infoRegionBadge.style.color = regionData.color;
    infoRegionBadge.style.background = `${regionData.color}22`;
    infoEmotionTitle.textContent = regionData.emotion;
    infoPercent.textContent = `%${regionData.percent}`;
    infoFocus.textContent = `${regionData.reason} (${regionData.points} nokta • Odak: ${regionData.focus})`;
  }

  // Ekran 2: 100 Noktalı Beyin Haritası Çizimi
  function renderScreen2(analysis) {
    poemSummaryText.textContent = analysis.summary;
    totalPointsBadge.textContent = `Toplam: ${analysis.totalPoints}/100 nokta`;
    brainDotsLayer.innerHTML = '';
    emotionList.innerHTML = '';
    emotionTableBody.innerHTML = '';

    // 100 noktayı bölgelere dağıt
    analysis.emotions.forEach((item) => {
      for (let i = 0; i < item.points; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random());
        const x = item.cx + Math.cos(angle) * item.rx * radius;
        const y = item.cy + Math.sin(angle) * item.ry * radius;

        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x.toFixed(1));
        dot.setAttribute('cy', y.toFixed(1));
        dot.setAttribute('r', '4');
        dot.setAttribute('fill', item.color);
        dot.setAttribute('filter', 'url(#glow-dot)');
        dot.setAttribute('class', 'brain-dot');

        dot.addEventListener('mouseenter', () => updateInfoBox(item));
        dot.addEventListener('click', () => updateInfoBox(item));

        brainDotsLayer.appendChild(dot);
      }

      // Sağ paneldeki liste öğesi
      const li = document.createElement('li');
      li.className = 'emotion-item';
      li.innerHTML = `
        <div class="emotion-row">
          <span><strong>${item.emotion}</strong> (${item.region})</span>
          <span style="color:${item.color}; font-weight:600;">%${item.percent}</span>
        </div>
        <div class="emotion-bar-bg">
          <div class="emotion-bar-fill" style="width:${item.percent}%; background:${item.color};"></div>
        </div>
      `;
      li.addEventListener('click', () => updateInfoBox(item));
      emotionList.appendChild(li);

      // Standart Duygu Dağılımı Tablosu satırı
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color:${item.color};">${item.emotion}</strong></td>
        <td>%${item.percent}</td>
        <td>${item.points}</td>
        <td>${item.region}</td>
        <td>${item.reason}</td>
      `;
      emotionTableBody.appendChild(tr);
    });

    // Varsayılan olarak en yüksek yüzdeli duyguyu bilgi kutusunda göster
    const topRegion = [...analysis.emotions].sort((a, b) => b.percent - a.percent)[0];
    if (topRegion) updateInfoBox(topRegion);
  }

  // Ekran 3: Sözlük Render
  function renderDictionary(items) {
    dictGrid.innerHTML = '';
    dictCount.textContent = `${items.length} kelime listeleniyor`;

    items.forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'dict-card';
      card.innerHTML = `
        <div class="dict-word">${entry.word}</div>
        <div class="dict-origin">Kökeni: ${entry.origin}</div>
        <p class="dict-meaning"><strong>Günümüz Türkçesi:</strong> ${entry.meaning}</p>
        <p class="dict-context"><strong>Bağlamsal Anlamı:</strong> ${entry.contextMeaning || '—'}</p>
        <p class="dict-example"><strong>Örnek Cümle:</strong> ${entry.example || '—'}</p>
      `;
      dictGrid.appendChild(card);
    });
  }

  dictSearch.addEventListener('input', () => {
    if (!currentAnalysis) return;
    const q = dictSearch.value.trim().toLocaleLowerCase('tr-TR');
    const filtered = currentAnalysis.dictionary.filter(
      (item) =>
        item.word.toLocaleLowerCase('tr-TR').includes(q) ||
        item.meaning.toLocaleLowerCase('tr-TR').includes(q)
    );
    renderDictionary(filtered);
  });
});
