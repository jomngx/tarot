// Free Cloudflare Worker micro-backend for Arcana Tarot
// Supports Groq (free tier, works globally with no geo-block) OR Google Gemini.
//
// Cloudflare Secrets to add in Worker Settings -> Variables and Secrets:
//   1. GROQ_API_KEY     = free key from console.groq.com (recommended if Gemini is geo-blocked)
//      (or GEMINI_API_KEY = free key from aistudio.google.com)
//   2. FAMILY_PASSCODE  = your secret passcode for your wife/family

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

      // Prefer Groq if configured (works globally on free tier with no region block)
      if (env.GROQ_API_KEY) {
        let groqModel = env.GROQ_MODEL;
        if (!groqModel) {
          const modelsRes = await fetch('https://api.groq.com/openai/v1/models', {
            headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` }
          });
          const modelsData = await modelsRes.json().catch(() => ({}));
          const ids = (modelsData?.data || [])
            .map((m) => m.id)
            .filter((id) => !/whisper|guard|tts|orpheus|safeguard/i.test(id));
          const preferred = [
            'openai/gpt-oss-120b',
            'llama-3.3-70b-versatile',
            'openai/gpt-oss-20b',
            'llama-3.1-8b-instant'
          ];
          groqModel = preferred.find((p) => ids.includes(p)) || ids[0] || 'llama-3.1-8b-instant';
        }
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${env.GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: groqModel,
            temperature: 0.75,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ]
          })
        });
        const groqData = await groqRes.json();
        if (!groqRes.ok) {
          return json({ error: groqData?.error?.message || 'Groq API error' }, groqRes.status, corsHeaders);
        }
        const text = groqData?.choices?.[0]?.message?.content || '';
        return json({ text }, 200, corsHeaders);
      }

      // Fallback: Google Gemini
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
