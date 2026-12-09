import { FULL_DECK } from './deck.js';
import { SPREADS, getCardArtSVG } from './spreads.js';
import { fisherYatesShuffle, playShuffleAnimation } from './shuffle.js';
import { TRANSLATIONS, getSavedLang, saveLang } from './i18n.js';
import {
  getDefaultWorkerUrl,
  getSavedAccount,
  saveAccount,
  clearAccount,
  verifyPasscode,
  generateTarotReading,
  generateClarifierReading
} from './ai.js';

const state = {
  lang: getSavedLang(),
  question: '',
  mode: 3,
  allowReversed: true,
  shuffledDeck: [],
  drawnCards: [],
  clarifiers: [],
  poppedCardEl: null
};

const els = {
  btnLang: document.getElementById('btn-lang'),
  accountDot: document.getElementById('account-dot'),
  accountLabel: document.getElementById('account-label'),
  btnDisconnectAccount: document.getElementById('btn-disconnect-account'),
  btnNewReading: document.getElementById('btn-new-reading'),
  btnNewReadingBottom: document.getElementById('btn-new-reading-bottom'),

  sectionGate: document.getElementById('section-gate'),
  gateForm: document.getElementById('gate-form'),
  passcodeInput: document.getElementById('passcode-input'),
  btnUnlock: document.getElementById('btn-unlock'),
  accountError: document.getElementById('account-error'),

  sectionAsk: document.getElementById('section-ask'),
  sectionShuffle: document.getElementById('section-shuffle'),
  sectionPick: document.getElementById('section-pick'),
  sectionReading: document.getElementById('section-reading'),

  questionInput: document.getElementById('question-input'),
  modeCards: document.querySelectorAll('.mode-card'),
  toggleReversed: document.getElementById('toggle-reversed'),
  btnShuffle: document.getElementById('btn-shuffle'),

  shuffleStage: document.getElementById('shuffle-stage'),
  shuffleStatus: document.getElementById('shuffle-status'),

  pickTitle: document.getElementById('pick-title'),
  pickInstruction: document.getElementById('pick-instruction'),
  pickProgress: document.getElementById('pick-progress'),
  pickSlots: document.getElementById('pick-slots'),
  spreadTrack: document.getElementById('spread-track'),
  liveDrawnGrid: document.getElementById('live-drawn-grid'),
  btnReshuffle: document.getElementById('btn-reshuffle'),

  readingModeBadge: document.getElementById('reading-mode-badge'),
  readingProviderBadge: document.getElementById('reading-provider-badge'),
  readingQuestionDisplay: document.getElementById('reading-question-display'),
  drawnCardsGrid: document.getElementById('drawn-cards-grid'),
  synthesisBody: document.getElementById('synthesis-body'),
  btnRetryAI: document.getElementById('btn-retry-ai'),

  clarifierInput: document.getElementById('clarifier-input'),
  btnStartClarifier: document.getElementById('btn-start-clarifier'),
  clarifierPickerWrap: document.getElementById('clarifier-picker-wrap'),
  clarifierPickHint: document.getElementById('clarifier-pick-hint'),
  clarifierTrack: document.getElementById('clarifier-track'),
  clarifierResults: document.getElementById('clarifier-results')
};

function t(key) {
  return TRANSLATIONS[state.lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  els.questionInput.placeholder = t('questionPlaceholder');
  els.clarifierInput.placeholder = t('clarifierPlaceholder');
  els.passcodeInput.placeholder = t('passcodePlaceholder');

  document.querySelectorAll('[data-lang-opt]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-lang-opt') === state.lang);
  });

  refreshStatusUI();

  if (!els.sectionPick.classList.contains('hidden')) {
    const spread = SPREADS[state.mode];
    const word = spread.count > 1 ? t('cardsWord') : t('cardWord');
    els.pickTitle.textContent = `${t('spreadNames')[state.mode]} — ${t('drawPrefix')} ${spread.count} ${word}`;
    els.pickInstruction.textContent = isTouchDevice() ? t('pickHintTouch') : t('pickHintMouse');
  }
}

function isTouchDevice() {
  return window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;
}

function showSection(name) {
  els.sectionGate.classList.toggle('hidden', name !== 'gate');
  els.sectionAsk.classList.toggle('hidden', name !== 'ask');
  els.sectionShuffle.classList.toggle('hidden', name !== 'shuffle');
  els.sectionPick.classList.toggle('hidden', name !== 'pick');
  els.sectionReading.classList.toggle('hidden', name !== 'reading');
  els.btnNewReading.classList.toggle('hidden', name === 'ask' || name === 'gate');
}

function refreshStatusUI() {
  const connected = Boolean(getSavedAccount());
  els.accountDot.classList.toggle('connected', connected);
  els.accountLabel.textContent = connected ? t('connectedStatus') : t('notConnectedStatus');
  els.readingProviderBadge.textContent = t('connectedStatus');
  els.btnDisconnectAccount.classList.toggle('hidden', !connected);
}

// --- Spread Builder ---
function buildIrregularSpread(trackEl, cardsSubset, onPickCard) {
  trackEl.innerHTML = '';
  state.poppedCardEl = null;

  cardsSubset.forEach((card, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spread-card';
    btn.dataset.deckIndex = idx;
    btn.style.zIndex = idx + 1;

    // Gentle organic irregularity (subtle rotation & vertical shift)
    const seed = (card.number * 13 + idx * 7) % 100;
    const rot = ((seed % 7) - 3) * 0.85; // -2.5deg to +2.5deg
    const ty = ((seed % 5) - 2) * 1.8;   // -3.6px to +3.6px
    btn.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
    btn.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    btn.setAttribute('aria-label', `Face-down tarot card ${idx + 1}`);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (btn.classList.contains('is-drawn')) return;

      const touchFlow = isTouchDevice() || e.pointerType === 'touch';
      if (touchFlow) {
        if (!btn.classList.contains('is-popped')) {
          clearPoppedCard();
          btn.classList.add('is-popped');
          state.poppedCardEl = btn;
          return;
        }
      }

      clearPoppedCard();
      btn.classList.add('is-drawn');
      onPickCard(card, idx);
    });

    trackEl.appendChild(btn);
  });
}

function clearPoppedCard() {
  if (state.poppedCardEl) {
    state.poppedCardEl.classList.remove('is-popped');
    state.poppedCardEl = null;
  }
}

document.addEventListener('click', () => clearPoppedCard());

// --- Main Flow ---
async function startShuffleAndPick() {
  const question = els.questionInput.value.trim();
  if (!question) {
    els.questionInput.focus();
    els.questionInput.placeholder = t('questionRequired');
    return;
  }

  state.question = question;
  state.allowReversed = els.toggleReversed.checked;
  state.drawnCards = [];
  state.clarifiers = [];
  els.clarifierResults.innerHTML = '';
  els.clarifierPickerWrap.classList.add('hidden');
  els.clarifierInput.value = '';

  showSection('shuffle');
  await playShuffleAnimation(els.shuffleStage, els.shuffleStatus);

  state.shuffledDeck = fisherYatesShuffle(FULL_DECK);
  renderPickStage();
  showSection('pick');
}

function renderPickStage() {
  const spread = SPREADS[state.mode];
  const word = spread.count > 1 ? t('cardsWord') : t('cardWord');
  els.pickTitle.textContent = `${t('spreadNames')[state.mode]} — ${t('drawPrefix')} ${spread.count} ${word}`;
  els.pickInstruction.textContent = isTouchDevice() ? t('pickHintTouch') : t('pickHintMouse');

  els.liveDrawnGrid.innerHTML = '';
  els.liveDrawnGrid.classList.add('hidden');
  updatePickProgress();
  buildIrregularSpread(els.spreadTrack, state.shuffledDeck, handleMainCardPick);
}

function getPosTitle(mode, idx) {
  return TRANSLATIONS[state.lang]?.positions?.[mode]?.[idx] || SPREADS[mode]?.positions?.[idx]?.title || `${t('cardWord')} ${idx + 1}`;
}

function updatePickProgress() {
  const spread = SPREADS[state.mode];
  els.pickProgress.textContent = `${state.drawnCards.length} / ${spread.count}`;
  els.pickSlots.innerHTML = '';
  spread.positions.forEach((pos, idx) => {
    const chip = document.createElement('span');
    const drawn = state.drawnCards[idx];
    const posTitle = getPosTitle(state.mode, idx);
    chip.className = `pick-slot${drawn ? ' filled' : ''}`;
    chip.textContent = drawn ? `${posTitle}: ${drawn.card.name}` : posTitle;
    els.pickSlots.appendChild(chip);
  });
}

function isCardReversed() {
  if (!state.allowReversed) return false;
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return (arr[0] % 100) < 30;
}

function handleMainCardPick(card, deckIndex) {
  const spread = SPREADS[state.mode];
  if (state.drawnCards.length >= spread.count) return;

  const idx = state.drawnCards.length;
  const reversed = isCardReversed();
  state.drawnCards.push({
    card,
    deckIndex,
    reversed
  });

  // Immediately show & flip the drawn card right below the spread with its basic meaning
  const posTitle = getPosTitle(state.mode, idx);
  const keywords = reversed ? card.reversedKeywords : card.uprightKeywords;
  const tradMeaning = reversed ? card.reversedMeaning : card.uprightMeaning;
  els.liveDrawnGrid.classList.remove('hidden');
  const liveItem = document.createElement('div');
  liveItem.className = 'live-drawn-item';
  liveItem.innerHTML = `
    <div class="card-pos-label">${posTitle}</div>
    <div class="card-flip-scene">
      <div class="card-flip-inner">
        <div class="card-face card-face-back">✦</div>
        <div class="card-face card-face-front ${reversed ? 'is-reversed' : ''}">
          <div class="card-roman">${card.roman}</div>
          <div class="card-art-wrap">${getCardArtSVG(card)}</div>
          <div class="card-title-bar">${card.name}</div>
        </div>
      </div>
    </div>
    <div style="font-size:0.86rem;">
      <strong>${card.name}</strong>
      <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? t('reversed') : t('upright')}</span>
    </div>
    <div class="card-keywords" style="justify-content:center;">
      ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
    </div>
    <p class="card-trad-meaning" style="font-size:0.8rem;">${tradMeaning}</p>
  `;
  els.liveDrawnGrid.appendChild(liveItem);
  setTimeout(() => {
    liveItem.querySelector('.card-flip-inner')?.classList.add('is-flipped');
  }, 60);

  updatePickProgress();

  if (state.drawnCards.length === spread.count) {
    setTimeout(() => {
      revealReading();
    }, 850);
  }
}

function createCardElement(item, posTitle, idx) {
  const { card, reversed } = item;
  const wrapper = document.createElement('article');
  wrapper.className = 'drawn-card-item';
  const tilt = ((idx % 3) - 1) * 0.4;
  wrapper.style.setProperty('--card-tilt', `${tilt}deg`);

  const keywords = reversed ? card.reversedKeywords : card.uprightKeywords;
  const tradMeaning = reversed ? card.reversedMeaning : card.uprightMeaning;
  const arcanaText = t('arcanaLabel')[card.arcana] || card.arcana;
  const showEnglishTrad = state.lang === 'en';

  wrapper.innerHTML = `
    <div class="card-pos-label">${posTitle}</div>
    <div class="card-flip-scene">
      <div class="card-flip-inner">
        <div class="card-face card-face-back">✦</div>
        <div class="card-face card-face-front ${reversed ? 'is-reversed' : ''}">
          <div class="card-roman">${card.roman} · ${arcanaText}</div>
          <div class="card-art-wrap">${getCardArtSVG(card)}</div>
          <div class="card-title-bar">${card.name}</div>
        </div>
      </div>
    </div>
    <div>
      <strong>${card.name}</strong>
      <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? t('reversed') : t('upright')}</span>
    </div>
    ${showEnglishTrad ? `
      <div class="card-keywords">
        ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
      </div>
      <p class="card-trad-meaning">${tradMeaning}</p>
    ` : ''}
    <p class="card-ai-meaning" data-ai-card="${idx}"><em>${t('awaitingAI')}</em></p>
  `;

  setTimeout(() => {
    const inner = wrapper.querySelector('.card-flip-inner');
    if (inner) inner.classList.add('is-flipped');
  }, 160 + idx * 140);

  return wrapper;
}

async function revealReading() {
  const spread = SPREADS[state.mode];
  showSection('reading');

  const word = spread.count > 1 ? t('cardsWord') : t('cardWord');
  els.readingModeBadge.textContent = `${t('spreadNames')[state.mode]} (${spread.count} ${word})`;
  els.readingQuestionDisplay.textContent = `“${state.question}”`;
  els.drawnCardsGrid.innerHTML = '';

  state.drawnCards.forEach((item, idx) => {
    const posTitle = getPosTitle(state.mode, idx);
    els.drawnCardsGrid.appendChild(createCardElement(item, posTitle, idx));
  });

  await runAIReading();
}

async function runAIReading() {
  const spread = SPREADS[state.mode];
  els.btnRetryAI.classList.add('hidden');
  els.synthesisBody.innerHTML = `
    <div class="ai-loading">
      <span class="spinner"></span>
      <span>${t('aiLoading')}</span>
    </div>
  `;

  try {
    const result = await generateTarotReading({
      question: state.question,
      spread,
      drawnCards: state.drawnCards
    });

    if (Array.isArray(result.cards)) {
      result.cards.forEach((c) => {
        const el = els.drawnCardsGrid.querySelector(`[data-ai-card="${c.index}"]`);
        if (el && c.interpretation) {
          el.textContent = c.interpretation;
        }
      });
    }
    els.synthesisBody.textContent = result.readingSummary || '';
  } catch (err) {
    els.synthesisBody.innerHTML = `<div class="error-banner">${err.message}</div>`;
    els.btnRetryAI.classList.remove('hidden');
  }
}

// --- Clarifier Card Flow ---
function startClarifierPick() {
  const cQuestion = els.clarifierInput.value.trim();
  if (!cQuestion) {
    els.clarifierInput.focus();
    els.clarifierInput.placeholder = t('questionRequired');
    return;
  }

  const drawnIds = new Set(state.drawnCards.map((d) => d.card.id));
  state.clarifiers.forEach((c) => drawnIds.add(c.card.id));
  const remaining = state.shuffledDeck.filter((c) => !drawnIds.has(c.id));

  if (remaining.length === 0) return;

  els.clarifierPickHint.textContent = isTouchDevice()
    ? `${t('clarifierPickTouch')} “${cQuestion}”`
    : `${t('clarifierPickMouse')} “${cQuestion}”`;

  els.clarifierPickerWrap.classList.remove('hidden');
  buildIrregularSpread(els.clarifierTrack, remaining, async (card) => {
    els.clarifierPickerWrap.classList.add('hidden');
    els.clarifierInput.value = '';
    const reversed = isCardReversed();
    await renderClarifierResult(cQuestion, card, reversed);
  });
}

async function renderClarifierResult(cQuestion, card, reversed) {
  const itemEl = document.createElement('div');
  itemEl.className = 'clarifier-item';
  const keywords = reversed ? card.reversedKeywords : card.uprightKeywords;

  itemEl.innerHTML = `
    <div>
      <div class="card-flip-scene" style="width:128px;height:200px;margin:0 auto;">
        <div class="card-flip-inner">
          <div class="card-face card-face-back">✦</div>
          <div class="card-face card-face-front ${reversed ? 'is-reversed' : ''}">
            <div class="card-roman">${card.roman}</div>
            <div class="card-art-wrap">${getCardArtSVG(card)}</div>
            <div class="card-title-bar">${card.name}</div>
          </div>
        </div>
      </div>
    </div>
    <div>
      <div class="card-pos-label">${t('clarifierTag')} · “${cQuestion}”</div>
      <h4 style="margin:6px 0;">${card.name} <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? t('reversed') : t('upright')}</span></h4>
      ${state.lang === 'en' ? `
        <div class="card-keywords" style="margin-bottom:10px;">
          ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
        </div>
      ` : ''}
      <p class="synthesis-body" data-clarifier-body>
        <span class="ai-loading"><span class="spinner"></span><span>${t('clarifierLoading')}</span></span>
      </p>
    </div>
  `;

  els.clarifierResults.prepend(itemEl);
  setTimeout(() => {
    itemEl.querySelector('.card-flip-inner')?.classList.add('is-flipped');
  }, 120);

  state.clarifiers.push({ question: cQuestion, card, reversed });

  const bodyEl = itemEl.querySelector('[data-clarifier-body]');
  try {
    const res = await generateClarifierReading({
      originalQuestion: state.question,
      drawnCards: state.drawnCards,
      clarifierQuestion: cQuestion,
      clarifierCard: card,
      clarifierReversed: reversed
    });
    bodyEl.textContent = res.clarifierInterpretation || '';
  } catch (err) {
    bodyEl.innerHTML = `<span class="error-banner">${err.message}</span>`;
  }
}

// --- Event Listeners ---
els.btnLang.addEventListener('click', () => {
  state.lang = state.lang === 'vi' ? 'en' : 'vi';
  saveLang(state.lang);
  applyLanguage();
});

els.gateForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const passcode = els.passcodeInput.value.trim();
  const workerUrl = getDefaultWorkerUrl();
  els.accountError.classList.add('hidden');

  if (!passcode) return;

  els.btnUnlock.disabled = true;
  els.btnUnlock.textContent = '...';
  try {
    await verifyPasscode(workerUrl, passcode);
    saveAccount({ provider: 'passcode', workerUrl, passcode, model: 'gemini-flash-latest' });
    els.passcodeInput.value = '';
    refreshStatusUI();
    showSection('ask');
    els.questionInput.focus();
  } catch {
    els.accountError.textContent = t('rejectedError');
    els.accountError.classList.remove('hidden');
  } finally {
    els.btnUnlock.disabled = false;
    els.btnUnlock.textContent = t('unlockBtn');
  }
});

els.btnDisconnectAccount.addEventListener('click', () => {
  clearAccount();
  refreshStatusUI();
  showSection('gate');
  els.passcodeInput.focus();
});

els.modeCards.forEach((btn) => {
  btn.addEventListener('click', () => {
    els.modeCards.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.mode = Number(btn.dataset.mode);
  });
});

els.btnShuffle.addEventListener('click', startShuffleAndPick);
els.btnReshuffle.addEventListener('click', startShuffleAndPick);
els.btnRetryAI.addEventListener('click', runAIReading);
els.btnStartClarifier.addEventListener('click', startClarifierPick);

els.btnNewReading.addEventListener('click', () => {
  showSection('ask');
  els.questionInput.focus();
});

els.btnNewReadingBottom.addEventListener('click', () => {
  showSection('ask');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  els.questionInput.focus();
});

// --- Boot ---
(async function init() {
  applyLanguage();
  const saved = getSavedAccount();
  if (saved) {
    try {
      await verifyPasscode(saved.workerUrl, saved.passcode);
      refreshStatusUI();
      showSection('ask');
      return;
    } catch {
      clearAccount();
      refreshStatusUI();
    }
  }
  showSection('gate');
})();
