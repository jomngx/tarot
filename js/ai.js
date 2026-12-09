// Client-side AI Account Manager & Tarot Reading Engine
// Supports:
// 1. Family Passcode (calls your private Cloudflare Worker; API key & passcode stay secret in Cloudflare)
// 2. Direct Google Gemini or OpenAI (ChatGPT) API key (stored strictly in browser localStorage)

import { WORKER_URL } from './config.js';

const STORAGE_KEY = 'arcana_ai_account_v1';

export const PROVIDERS = {
  passcode: {
    id: 'passcode',
    name: 'Family Passcode',
    defaultModel: 'gemini-2.5-flash',
    models: [{ id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Family)' }]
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
    name: 'OpenAI (ChatGPT)',
    defaultModel: 'gpt-4o-mini',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' }
    ]
  }
};

export function getDefaultWorkerUrl() {
  return WORKER_URL;
}

export function getSavedAccount() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !PROVIDERS[parsed.provider]) return null;
    if (parsed.provider === 'passcode' && !parsed.passcode) return null;
    if (parsed.provider !== 'passcode' && !parsed.apiKey) return null;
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

export async function verifyPasscode(workerUrl, passcode) {
  const targetWorker = (workerUrl || WORKER_URL || '').trim();
  if (!targetWorker) {
    throw new Error('Worker URL is not configured yet.');
  }
  const res = await fetch(targetWorker, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode, verifyOnly: true })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Invalid family passcode.');
  }
  return true;
}

async function callAI(systemPrompt, userPrompt) {
  const account = getSavedAccount();
  if (!account) {
    throw new Error('AUTH_REQUIRED');
  }

  const { provider, apiKey, model, passcode, workerUrl } = account;

  if (provider === 'passcode') {
    const targetWorker = (workerUrl || WORKER_URL || '').trim();
    if (!targetWorker) {
      throw new Error('Worker URL is not configured yet.');
    }
    const res = await fetch(targetWorker, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode, systemPrompt, userPrompt })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Worker error (${res.status})`);
    }
    if (!data?.text) throw new Error('Empty response from Worker.');
    return data.text;
  }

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

  // OpenAI (ChatGPT)
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || PROVIDERS.openai.defaultModel,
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
    throw new Error(err?.error?.message || `OpenAI API error (${res.status})`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty response from OpenAI.');
  return text;
}

function safeParseJSON(raw) {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function generateTarotReading({ question, spread, drawnCards }) {
  const systemPrompt = `You are a wise, empathetic, and deeply perceptive Tarot reader.
CRITICAL LANGUAGE RULE: Detect the language of the user's question and write ALL interpretations and summaries strictly in that exact same language (for example, if the question is in Vietnamese, respond in natural, poetic Vietnamese; if English, English; etc.).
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
