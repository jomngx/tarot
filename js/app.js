import { FULL_DECK } from './deck.js';
import { SPREADS, getCardArtSVG } from './spreads.js';
import { fisherYatesShuffle, playShuffleAnimation } from './shuffle.js';
import {
  PROVIDERS,
  getSavedAccount,
  saveAccount,
  clearAccount,
  startOpenRouterOAuth,
  handleOAuthCallbackIfPresent,
  generateTarotReading,
  generateClarifierReading
} from './ai.js';

const state = {
  question: '',
  mode: 3,
  allowReversed: true,
  shuffledDeck: [],
  drawnCards: [], // { card, reversed, deckIndex }
  clarifiers: [], // { question, card, reversed, interpretation }
  poppedCardEl: null,
  pendingActionAfterAuth: null
};

const els = {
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
  btnOpenRouterOAuth: document.getElementById('btn-openrouter-oauth'),
  providerSelect: document.getElementById('provider-select'),
  customEndpointField: document.getElementById('custom-endpoint-field'),
  customEndpointInput: document.getElementById('custom-endpoint-input'),
  modelSelect: document.getElementById('model-select'),
  customModelInput: document.getElementById('custom-model-input'),
  apikeyInput: document.getElementById('apikey-input'),
  accountError: document.getElementById('account-error'),
  btnDisconnectAccount: document.getElementById('btn-disconnect-account'),
  btnSaveAccount: document.getElementById('btn-save-account'),
  btnSkipAI: document.getElementById('btn-skip-ai')
};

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

// --- AI Account UI ---
function refreshAccountUI() {
  const account = getSavedAccount();
  if (account) {
    els.accountDot.classList.add('connected');
    const provName = PROVIDERS[account.provider]?.name.split(' ')[0] || account.provider;
    els.accountLabel.textContent = `${provName} · ${account.model}`;
    els.readingProviderBadge.textContent = `AI: ${account.model}`;
    els.btnDisconnectAccount.classList.remove('hidden');
  } else {
    els.accountDot.classList.remove('connected');
    els.accountLabel.textContent = 'Connect AI Account';
    els.readingProviderBadge.textContent = 'AI Required';
    els.btnDisconnectAccount.classList.add('hidden');
  }
}

function populateModelOptions(providerId, selectedModel) {
  const prov = PROVIDERS[providerId];
  els.modelSelect.innerHTML = '';
  if (!prov || prov.models.length === 0) {
    els.modelSelect.classList.add('hidden');
    els.customModelInput.classList.remove('hidden');
    els.customModelInput.value = selectedModel || prov?.defaultModel || '';
  } else {
    els.modelSelect.classList.remove('hidden');
    els.customModelInput.classList.add('hidden');
    prov.models.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.label;
      if (m.id === selectedModel) opt.selected = true;
      els.modelSelect.appendChild(opt);
    });
  }
  els.customEndpointField.classList.toggle('hidden', providerId !== 'custom');
}

function openAccountModal(errorMsg = '') {
  const account = getSavedAccount();
  const providerId = account?.provider || 'gemini';
  els.providerSelect.value = providerId;
  populateModelOptions(providerId, account?.model);
  els.apikeyInput.value = account?.apiKey || '';
  els.customEndpointInput.value = account?.endpoint || '';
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

// --- Spread Builder (Shared between Main Spread & Clarifier Spread) ---
function buildIrregularSpread(trackEl, cardsSubset, onPickCard) {
  trackEl.innerHTML = '';
  state.poppedCardEl = null;

  cardsSubset.forEach((card, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spread-card';
    btn.dataset.deckIndex = idx;
    btn.style.zIndex = idx + 1;

    // Deterministic organic irregularity (rotation & vertical shift)
    const seed = (card.number * 13 + idx * 7) % 100;
    const rot = ((seed % 13) - 6) * 1.1; // -6.6deg to +6.6deg
    const ty = ((seed % 9) - 4) * 2.2;  // -8.8px to +8.8px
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
          pill.textContent = 'Tap again to draw';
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
    els.questionInput.placeholder = 'Please enter your question first (in any language)...';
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
  els.pickTitle.textContent = `${spread.name} — Draw ${spread.count} Card${spread.count > 1 ? 's' : ''}`;
  els.pickInstruction.textContent = isTouchDevice()
    ? 'Scroll the spread, tap a card to pop it up, then tap it a second time to draw.'
    : 'Hover over any card to pop it up on top, then click to draw it.';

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
  return (arr[0] % 100) < 30; // ~30% classic reversed probability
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
      <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? 'Reversed' : 'Upright'}</span>
    </div>
    <div class="card-keywords">
      ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
    </div>
    <p class="card-trad-meaning">${tradMeaning}</p>
    <p class="card-ai-meaning ${getSavedAccount() ? '' : 'hidden'}" data-ai-card="${idx}"><em>Awaiting AI interpretation...</em></p>
  `;

  // Staggered 3D flip reveal
  setTimeout(() => {
    const inner = wrapper.querySelector('.card-flip-inner');
    if (inner) inner.classList.add('is-flipped');
  }, 160 + idx * 140);

  return wrapper;
}

async function revealReading() {
  const spread = SPREADS[state.mode];
  showSection('reading');

  els.readingModeBadge.textContent = `${spread.name} (${spread.count} Card${spread.count > 1 ? 's' : ''})`;
  els.readingQuestionDisplay.textContent = `“${state.question}”`;
  els.drawnCardsGrid.innerHTML = '';

  state.drawnCards.forEach((item, idx) => {
    const posTitle = spread.positions[idx]?.title || `Card ${idx + 1}`;
    els.drawnCardsGrid.appendChild(createCardElement(item, posTitle, idx));
  });

  await runAIReading();
}

async function runAIReading() {
  const spread = SPREADS[state.mode];
  els.btnRetryAI.classList.add('hidden');

  if (!getSavedAccount()) {
    const summaryLines = state.drawnCards.map((item, idx) => {
      const pos = spread.positions[idx]?.title || `Card ${idx + 1}`;
      const orient = item.reversed ? 'Reversed' : 'Upright';
      const meaning = item.reversed ? item.card.reversedMeaning : item.card.uprightMeaning;
      return `• ${pos} — ${item.card.name} (${orient}): ${meaning}`;
    }).join('\n');

    els.synthesisBody.innerHTML = `
      <p style="margin-top:0;"><strong>Classic Deck Summary</strong> (no AI account connected):</p>
      <div style="white-space:pre-line;color:var(--text-muted);margin-bottom:16px;">${summaryLines}</div>
      <button id="btn-connect-for-reading" class="btn-primary" type="button">✦ Connect AI Account for Personalized Reading</button>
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
      <span>Interpreting your cards in your language...</span>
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
    els.synthesisBody.textContent = result.readingSummary || 'Reading complete.';
  } catch (err) {
    if (err.message === 'AUTH_REQUIRED') {
      openAccountModal('Connect your AI account to generate the reading.');
    }
    els.synthesisBody.innerHTML = `<div class="error-banner">${err.message}</div>`;
    els.btnRetryAI.classList.remove('hidden');
  }
}

// --- Clarifier Card Flow ---
function startClarifierPick() {
  const cQuestion = els.clarifierInput.value.trim();
  if (!cQuestion) {
    els.clarifierInput.focus();
    els.clarifierInput.placeholder = 'Enter a clarifier question first...';
    return;
  }

  const drawnIds = new Set(state.drawnCards.map((d) => d.card.id));
  state.clarifiers.forEach((c) => drawnIds.add(c.card.id));
  const remaining = state.shuffledDeck.filter((c) => !drawnIds.has(c.id));

  if (remaining.length === 0) {
    alert('All 78 cards have been drawn in this session!');
    return;
  }

  els.clarifierPickHint.textContent = isTouchDevice()
    ? `Tap a card to pop it up, then tap again to draw your clarifier for: “${cQuestion}”`
    : `Hover & click a card to draw your clarifier for: “${cQuestion}”`;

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
      <h4 style="margin:6px 0;">${card.name} <span class="orientation-tag ${reversed ? 'reversed' : ''}">${reversed ? 'Reversed' : 'Upright'}</span></h4>
      <div class="card-keywords" style="margin-bottom:10px;">
        ${keywords.map((k) => `<span class="kw-chip">${k}</span>`).join('')}
      </div>
      <p class="synthesis-body" data-clarifier-body>
        <span class="ai-loading"><span class="spinner"></span><span>Interpreting clarifier...</span></span>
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
    bodyEl.textContent = `Classic Meaning: ${trad} (Connect an AI account anytime for a tailored answer to your clarifier question.)`;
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

els.btnOpenRouterOAuth.addEventListener('click', () => {
  startOpenRouterOAuth().catch((err) => {
    els.accountError.textContent = err.message;
    els.accountError.classList.remove('hidden');
  });
});

els.btnSaveAccount.addEventListener('click', () => {
  const provider = els.providerSelect.value;
  const apiKey = els.apikeyInput.value.trim();
  const endpoint = els.customEndpointInput.value.trim();
  const model = provider === 'custom'
    ? els.customModelInput.value.trim()
    : els.modelSelect.value;

  if (!apiKey) {
    els.accountError.textContent = 'Please paste your API key.';
    els.accountError.classList.remove('hidden');
    return;
  }
  if (provider === 'custom' && !endpoint) {
    els.accountError.textContent = 'Please enter your custom base URL.';
    els.accountError.classList.remove('hidden');
    return;
  }

  saveAccount({ provider, apiKey, model, endpoint });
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
(async function init() {
  try {
    await handleOAuthCallbackIfPresent();
  } catch (err) {
    openAccountModal(err.message);
  }
  refreshAccountUI();
  showSection('ask');
})();
