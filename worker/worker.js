// Free Cloudflare Worker micro-backend for Arcana Tarot
// Keeps GEMINI_API_KEY and FAMILY_PASSCODE 100% secret (never in GitHub or browser).
//
// Cloudflare Secrets to add in Worker Settings -> Variables and Secrets:
//   1. GEMINI_API_KEY   = your free Google AI Studio key
//   2. FAMILY_PASSCODE  = your secret passcode for your wife/family
//   3. ALLOWED_ORIGIN   = (optional) e.g. https://jomngx.github.io

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, corsHeaders);
    }

    try {
      const body = await request.json();
      const { passcode, systemPrompt, userPrompt, verifyOnly } = body || {};

      if (!env.FAMILY_PASSCODE || passcode !== env.FAMILY_PASSCODE) {
        return json({ error: 'Invalid family passcode.' }, 401, corsHeaders);
      }

      if (verifyOnly) {
        return json({ ok: true }, 200, corsHeaders);
      }

      if (!systemPrompt || !userPrompt) {
        return json({ error: 'Missing prompt.' }, 400, corsHeaders);
      }

      const model = env.GEMINI_MODEL || 'gemini-flash-latest';
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
      const geminiRes = await fetch(geminiUrl, {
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

      const data = await geminiRes.json();
      if (!geminiRes.ok) {
        return json({ error: data?.error?.message || 'Gemini API error' }, geminiRes.status, corsHeaders);
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return json({ text }, 200, corsHeaders);
    } catch (err) {
      return json({ error: err.message || 'Server error' }, 500, corsHeaders);
    }
  }
};

function json(payload, status, headers) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
}
