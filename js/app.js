import { FULL_DECK } from './deck.js';
import { SPREADS, getCardArtSVG } from './spreads.js';
import { fisherYatesShuffle, playShuffleAnimation } from './shuffle.js';
import { TRANSLATIONS, getSavedLang, saveLang } from './i18n.js';
import {
  PROVIDERS,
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
  poppedCardEl: null,
  pendingActionAfterAuth: null
};

const els = {
  btnLang: document.getElementById('btn-lang'),
  btnAccount: document.getElementById('btn-account'),
  accountDot: document.getElementById('account-dot'),
  accountLabel: document.getElementById('account-label'),
  btnNewReading: document.getElementById('btn-new-reading'),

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
  clarifierResults: document.getElementById('clarifier-results'),

  modalAccount: document.getElementById('modal-account'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  providerSelect: document.getElementById('provider-select'),
  passcodeFields: document.getElementById('passcode-fields'),
  workerUrlField: document.getElementById('worker-url-field'),
  workerUrlInput: document.getElementById('worker-url-input'),
  passcodeInput: document.getElementById('passcode-input'),
  apikeyFields: document.getElementById('apikey-fields'),
  modelSelect: document.getElementById('model-select'),
  apikeyInput: document.getElementById('apikey-input'),
  accountError: document.getElementById('account-error'),
  btnDisconnectAccount: document.getElementById('btn-disconnect-account'),
  btnSaveAccount: document.getElementById('btn-save-account'),
  btnSkipAI: document.getElementById('btn-skip-ai')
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
  els.apikeyInput.placeholder = t('apiKeyPlaceholder');
  els.passcodeInput.placeholder = t('passcodePlaceholder');

  document.querySelectorAll('[data-lang-opt]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-lang-opt') === state.lang);
  });

  refreshAccountUI();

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
  els.sectionAsk.classList.toggle('hidden', name !== 'ask');
  els.sectionShuffle.classList.toggle('hidden', name !== 'shuffle');
  els.sectionPick.classList.toggle('hidden', name !== 'pick');
  els.sectionReading.classList.toggle('hidden', name !== 'reading');
  els.btnNewReading.classList.toggle('hidden', name === 'ask');
}

// --- AI Account UI (Gemini & OpenAI GPT only) ---
function refreshAccountUI() {
  const account = getSavedAccount();
  if (account) {
    els.accountDot.classList.add('connected');
    if (account.provider === 'passcode') {
      els.accountLabel.textContent = 'Family AI · Connected';
      els.readingProviderBadge.textContent = 'Family AI (Gemini)';
    } else {
      const provName = account.provider === 'openai' ? 'GPT' : 'Gemini';
      els.accountLabel.textContent = `${provName} · ${account.model}`;
      els.readingProviderBadge.textContent = `${provName}: ${account.model}`;
    }
    els.btnDisconnectAccount.classList.remove('hidden');
  } else {
    els.accountDot.classList.remove('connected');
    els.accountLabel.textContent = t('connectAI');
    els.readingProviderBadge.textContent = t('aiRequiredBadge');
    els.btnDisconnectAccount.classList.add('hidden');
  }
}

function populateModelOptions(providerId, selectedModel) {
  const isPasscode = providerId === 'passcode';
  els.passcodeFields.classList.toggle('hidden', !isPasscode);
  els.apikeyFields.classList.toggle('hidden', isPasscode);
  if (isPasscode) {
    // Hide Worker URL input automatically if hardcoded in js/config.js
    els.workerUrlField.classList.toggle('hidden', Boolean(getDefaultWorkerUrl()));
    return;
  }
  const prov = PROVIDERS[providerId] || PROVIDERS.gemini;
  els.modelSelect.innerHTML = '';
  prov.models.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.label;
    if (m.id === selectedModel) opt.selected = true;
    els.modelSelect.appendChild(opt);
  });
}

function openAccountModal(errorMsg = '') {
  const account = getSavedAccount();
  const providerId = account?.provider || 'passcode';
  els.providerSelect.value = providerId;
  populateModelOptions(providerId, account?.model);
  els.workerUrlInput.value = account?.workerUrl || getDefaultWorkerUrl() || '';
  els.passcodeInput.value = account?.passcode || '';
  els.apikeyInput.value = account?.apiKey || '';
  if (errorMsg) {
    els.accountError.textContent = errorMsg;
    els.accountError.classList.remove('hidden');
  } else {
    els.accountError.classList.add('hidden');
  }
  els.modalAccount.classList.remove('hidden');
}

function closeAccountModal() {
  els.modalAccount.classList.add('hidden');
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

    const seed = (card.number * 13 + idx * 7) % 100;
    const rot = ((seed % 13) - 6) * 1.1;
    const ty = ((seed % 9) - 4) * 2.2;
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
          const pill = document.createElement('span');
          pill.className = 'pop-confirm-pill';
          pill.textContent = t('tapAgain');
          btn.appendChild(pill);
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
    const pill = state.poppedCardEl.querySelector('.pop-confirm-pill');
    if (pill) pill.remove();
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

  updatePickProgress();
  buildIrregularSpread(els.spreadTrack, state.shuffledDeck, handleMainCardPick);
}

function updatePickProgress() {
  const spread = SPREADS[state.mode];
  els.pickProgress.textContent = `${state.drawnCards.length} / ${spread.count}`;
  els.pickSlots.innerHTML = '';
  spread.positions.forEach((pos, idx) => {
    const chip = document.createElement('span');
    const drawn = state.drawnCards[idx];
    chip.className = `pick-slot${drawn ? ' filled' : ''}`;
    chip.textContent = drawn ? `${pos.title}: ${drawn.card.name}` : pos.title;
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

  state.drawnCards.push({
    card,
    deckIndex,
    reversed: isCardReversed()
  });

  updatePickProgress();

  if (state.drawnCards.length === spread.count) {
    setTimeout(() => {
      revealReading();
    }, 320);
  }
}

function createCardElement(item, posTitle, idx) {
  const { card, reversed } = item;
  const wrapper = document.createElement('article');
  wrapper.className = 'drawn-card-item';
  const tilt = ((idx % 5) - 2) * 0.7;
  wrapper.style.setProperty('--card-tilt', `${tilt}deg`);

  const keywords = reversed ? card.reversedKeywords : card.uprightKeywords;
  const tradMeaning = reversed ? card.reversedMeaning : card.uprightMeaning;

  wrapper.innerHTML = `
    <div class="card-pos-label">${posTitle}</div>
    <div class="card-flip-scene">
      <div class="card-flip-inner">
        <div class="card-face card-face-back">✦</div>
        <div class="card-face card-face-front ${reversed ? 'is-reversed' : ''}">
          <div class="card-roman">${card.roman} · ${card.arcana}</div>
          <div class="card-art-wrap">${getCardArtSVG(card)}</div>
          <div class="card-title-bar">${card.name}</div>
        </div>
      </div>
    </div>
    <div>
      <strong>${card.name}</strong>
      <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? t('reversed') : t('upright')}</span>
    </div>
    <div class="card-keywords">
      ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
    </div>
    <p class="card-trad-meaning">${tradMeaning}</p>
    <p class="card-ai-meaning ${getSavedAccount() ? '' : 'hidden'}" data-ai-card="${idx}"><em>${t('awaitingAI')}</em></p>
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
    const posTitle = spread.positions[idx]?.title || `${t('cardWord')} ${idx + 1}`;
    els.drawnCardsGrid.appendChild(createCardElement(item, posTitle, idx));
  });

  await runAIReading();
}

async function runAIReading() {
  const spread = SPREADS[state.mode];
  els.btnRetryAI.classList.add('hidden');

  if (!getSavedAccount()) {
    const summaryLines = state.drawnCards.map((item, idx) => {
      const pos = spread.positions[idx]?.title || `${t('cardWord')} ${idx + 1}`;
      const orient = item.reversed ? t('reversed') : t('upright');
      const meaning = item.reversed ? item.card.reversedMeaning : item.card.uprightMeaning;
      return `• ${pos} — ${item.card.name} (${orient}): ${meaning}`;
    }).join('\n');

    els.synthesisBody.innerHTML = `
      <p style="margin-top:0;"><strong>${t('classicSummaryTitle')}</strong> (${t('noAIConnected')}):</p>
      <div style="white-space:pre-line;color:var(--text-muted);margin-bottom:16px;">${summaryLines}</div>
      <button id="btn-connect-for-reading" class="btn-primary" type="button">${t('connectForAI')}</button>
    `;
    document.getElementById('btn-connect-for-reading')?.addEventListener('click', () => {
      state.pendingActionAfterAuth = () => {
        els.drawnCardsGrid.querySelectorAll('.card-ai-meaning').forEach((el) => el.classList.remove('hidden'));
        runAIReading();
      };
      openAccountModal();
    });
    return;
  }

  els.drawnCardsGrid.querySelectorAll('.card-ai-meaning').forEach((el) => el.classList.remove('hidden'));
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
      <div class="card-pos-label">Clarifier · “${cQuestion}”</div>
      <h4 style="margin:6px 0;">${card.name} <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? t('reversed') : t('upright')}</span></h4>
      <div class="card-keywords" style="margin-bottom:10px;">
        ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
      </div>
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
  if (!getSavedAccount()) {
    const trad = reversed ? card.reversedMeaning : card.uprightMeaning;
    bodyEl.textContent = `${t('clarifierClassicNote')} ${trad} ${t('clarifierClassicSuffix')}`;
    return;
  }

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

els.btnAccount.addEventListener('click', () => openAccountModal());
els.btnCloseModal.addEventListener('click', closeAccountModal);
els.modalAccount.addEventListener('click', (e) => {
  if (e.target === els.modalAccount) closeAccountModal();
});

els.providerSelect.addEventListener('change', () => {
  populateModelOptions(els.providerSelect.value, '');
});

els.btnSaveAccount.addEventListener('click', async () => {
  const provider = els.providerSelect.value;
  els.accountError.classList.add('hidden');

  if (provider === 'passcode') {
    const workerUrl = (els.workerUrlInput.value.trim() || getDefaultWorkerUrl()).trim();
    const passcode = els.passcodeInput.value.trim();
    if (!workerUrl) {
      els.accountError.textContent = t('workerUrlMissing');
      els.accountError.classList.remove('hidden');
      return;
    }
    if (!passcode) {
      els.accountError.textContent = t('passcodeMissing');
      els.accountError.classList.remove('hidden');
      return;
    }
    const origLabel = els.btnSaveAccount.textContent;
    els.btnSaveAccount.disabled = true;
    els.btnSaveAccount.textContent = '...';
    try {
      await verifyPasscode(workerUrl, passcode);
      saveAccount({ provider, workerUrl, passcode, model: 'gemini-2.5-flash' });
    } catch (err) {
      els.accountError.textContent = err.message;
      els.accountError.classList.remove('hidden');
      els.btnSaveAccount.disabled = false;
      els.btnSaveAccount.textContent = origLabel;
      return;
    }
    els.btnSaveAccount.disabled = false;
    els.btnSaveAccount.textContent = origLabel;
  } else {
    const apiKey = els.apikeyInput.value.trim();
    const model = els.modelSelect.value;
    if (!apiKey) {
      els.accountError.textContent = t('apiKeyMissing');
      els.accountError.classList.remove('hidden');
      return;
    }
    saveAccount({ provider, apiKey, model });
  }

  refreshAccountUI();
  closeAccountModal();

  if (typeof state.pendingActionAfterAuth === 'function') {
    const fn = state.pendingActionAfterAuth;
    state.pendingActionAfterAuth = null;
    fn();
  }
});

els.btnDisconnectAccount.addEventListener('click', () => {
  clearAccount();
  refreshAccountUI();
  closeAccountModal();
});

els.btnSkipAI.addEventListener('click', () => {
  state.pendingActionAfterAuth = null;
  closeAccountModal();
});

// --- Boot ---
applyLanguage();
showSection('ask');
