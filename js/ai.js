// Client-side AI Account Manager & Tarot Reading Engine
// All credentials stay strictly in the user's browser (localStorage) and go directly to the chosen provider.

const STORAGE_KEY = 'arcana_ai_account_v1';
const PKCE_VERIFIER_KEY = 'arcana_openrouter_pkce_verifier';

export const PROVIDERS = {
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter (GPT / Gemini / Claude)',
    defaultModel: 'openai/gpt-4o-mini',
    models: [
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (OpenAI)' },
      { id: 'google/gemini-2.5-flash', label: 'Gemini 2.5 Flash (Google)' },
      { id: 'anthropic/claude-3.5-haiku', label: 'Claude 3.5 Haiku' },
      { id: 'openai/gpt-4o', label: 'GPT-4o (OpenAI)' }
    ]
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Fast & Free Tier)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' }
    ]
  },
  openai: {
    id: 'openai',
    name: 'OpenAI (ChatGPT API)',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' }
    ]
  },
  custom: {
    id: 'custom',
    name: 'Custom OpenAI-Compatible',
    defaultModel: 'llama-3.3-70b-versatile',
    models: []
  }
};

export function getSavedAccount() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.provider || !parsed.apiKey) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAccount(account) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
}

export function clearAccount() {
  localStorage.removeItem(STORAGE_KEY);
}

// --- OpenRouter 1-Click OAuth PKCE ---
function base64UrlEncode(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function createCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

export async function startOpenRouterOAuth() {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  const verifier = base64UrlEncode(randomBytes);
  sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  const challenge = await createCodeChallenge(verifier);
  const callbackUrl = window.location.origin + window.location.pathname;
  const authUrl = `https://openrouter.ai/auth?callback_url=${encodeURIComponent(callbackUrl)}&code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=S256`;
  window.location.href = authUrl;
}

export async function handleOAuthCallbackIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  if (!code) return null;

  const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY);
  sessionStorage.removeItem(PKCE_VERIFIER_KEY);

  // Clean URL query params
  window.history.replaceState({}, document.title, window.location.pathname);

  if (!verifier) {
    throw new Error('OAuth session expired. Please try signing in with OpenRouter again.');
  }

  const res = await fetch('https://openrouter.ai/api/v1/auth/keys', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code,
      code_verifier: verifier,
      code_challenge_method: 'S256'
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter sign-in failed: ${errText}`);
  }

  const data = await res.json();
  if (!data.key) {
    throw new Error('OpenRouter did not return an API key.');
  }

  const account = {
    provider: 'openrouter',
    apiKey: data.key,
    model: PROVIDERS.openrouter.defaultModel,
    label: 'OpenRouter Account (OAuth)'
  };
  saveAccount(account);
  return account;
}

// --- Unified AI Completion Call ---
async function callAI(systemPrompt, userPrompt) {
  const account = getSavedAccount();
  if (!account) {
    throw new Error('AUTH_REQUIRED');
  }

  const { provider, apiKey, model, endpoint } = account;

  if (provider === 'gemini') {
    const targetModel = model || PROVIDERS.gemini.defaultModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.78,
          responseMimeType: 'application/json'
        }
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Gemini API error (${res.status})`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini.');
    return text;
  }

  // OpenAI, OpenRouter, or Custom OpenAI-compatible
  let url = 'https://api.openai.com/v1/chat/completions';
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`
  };

  if (provider === 'openrouter') {
    url = 'https://openrouter.ai/api/v1/chat/completions';
    headers['HTTP-Referer'] = window.location.origin;
    headers['X-Title'] = 'Arcana Tarot';
  } else if (provider === 'custom') {
    if (!endpoint) throw new Error('Custom endpoint URL is missing.');
    url = endpoint.replace(/\/+$/, '') + '/chat/completions';
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: model || PROVIDERS[provider]?.defaultModel || 'gpt-4o-mini',
      temperature: 0.78,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `AI API error (${res.status})`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty response from AI provider.');
  return text;
}

function safeParseJSON(raw) {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function generateTarotReading({ question, spread, drawnCards }) {
  const systemPrompt = `You are a wise, empathetic, and deeply perceptive Tarot reader.
CRITICAL LANGUAGE RULE: Detect the language of the user's question and write ALL interpretations and summaries strictly in that exact same language (for example, if the question is in Vietnamese, respond in natural, poetic Vietnamese; if Japanese, Japanese; if English, English; etc.).
Return valid JSON only with this exact shape:
{
  "detectedLanguage": "language name",
  "cards": [
    { "index": 0, "interpretation": "2-4 sentences interpreting this specific card in its spread position and upright/reversed orientation, directly tied to the user's question." }
  ],
  "readingSummary": "A cohesive, insightful 2-3 paragraph synthesis weaving all drawn cards together to directly answer the user's question with clarity, nuance, and grounded guidance."
}`;

  const cardsPayload = drawnCards.map((item, idx) => ({
    index: idx,
    positionTitle: spread.positions[idx]?.title || `Card ${idx + 1}`,
    positionMeaning: spread.positions[idx]?.description || '',
    cardName: item.card.name,
    orientation: item.reversed ? 'Reversed' : 'Upright',
    traditionalKeywords: item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords
  }));

  const userPrompt = `User's Question: "${question}"
Spread Mode: ${spread.name} (${spread.count} card${spread.count > 1 ? 's' : ''})
Drawn Cards:
${JSON.stringify(cardsPayload, null, 2)}

Provide the JSON reading now in the exact language of the user's question.`;

  const raw = await callAI(systemPrompt, userPrompt);
  return safeParseJSON(raw);
}

export async function generateClarifierReading({
  originalQuestion,
  drawnCards,
  clarifierQuestion,
  clarifierCard,
  clarifierReversed
}) {
  const systemPrompt = `You are a wise, perceptive Tarot reader interpreting a Clarifier Card drawn after a main reading.
CRITICAL LANGUAGE RULE: Respond strictly in the exact same language as the Clarifier Question (or the Original Question if the clarifier is ambiguous).
Return valid JSON only with this exact shape:
{
  "clarifierInterpretation": "3-5 sentences deeply interpreting how this clarifier card answers the clarifier question in light of the original spread."
}`;

  const contextCards = drawnCards.map((item, i) =>
    `${i + 1}. ${item.card.name} (${item.reversed ? 'Reversed' : 'Upright'})`
  ).join('\n');

  const userPrompt = `Original Question: "${originalQuestion}"
Original Spread Cards:
${contextCards}

Clarifier Question: "${clarifierQuestion}"
Clarifier Card Drawn: ${clarifierCard.name} (${clarifierReversed ? 'Reversed' : 'Upright'})
Traditional Keywords: ${(clarifierReversed ? clarifierCard.reversedKeywords : clarifierCard.uprightKeywords).join(', ')}

Provide the JSON clarifier interpretation now.`;

  const raw = await callAI(systemPrompt, userPrompt);
  return safeParseJSON(raw);
}
