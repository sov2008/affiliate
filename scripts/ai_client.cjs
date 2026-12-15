const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const BANNED_AI_CLICHES = /\b(unlock|unleash|elevate|game-changer|revolutionize|seamless|in today's fast-paced world)\b/i;

function getProviders() {
  const list = [];
  if (process.env.POLLINATIONS_API_KEY) {
    list.push({
      name: 'pollinations',
      url: 'https://gen.pollinations.ai/v1/chat/completions',
      key: process.env.POLLINATIONS_API_KEY,
      model: 'openai'
    });
  }
  if (process.env.OPENROUTER_API_KEY) {
    list.push({
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: process.env.OPENROUTER_API_KEY,
      model: 'openrouter/free'
    });
  }
  if (process.env.AI_API_KEY) {
    list.push({
      name: 'a6api',
      url: `${(process.env.AI_BASE_URL || 'https://a6api666.top/v1').replace(/\/$/, '')}/chat/completions`,
      key: process.env.AI_API_KEY,
      model: process.env.AI_MODEL || 'gpt-6.2-sol'
    });
  }
  return list;
}

async function generateJsonWithAI({ prompt, fallback, timeoutMs = 8000, maxTokens = 300 }) {
  const providers = getProviders();
  if (providers.length === 0) {
    return { data: fallback, source: 'fallback_no_key' };
  }

  for (const p of providers) {
    try {
      const res = await fetch(p.url, {
        method: 'POST',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'Authorization': `Bearer ${p.key}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: p.model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.5,
          max_tokens: maxTokens
        })
      });

      if (!res.ok) continue;
      const json = await res.json();
      const raw = json?.choices?.[0]?.message?.content || '';
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) continue;

      const parsed = JSON.parse(match[0]);
      if (BANNED_AI_CLICHES.test(JSON.stringify(parsed))) continue;

      return { data: { ...fallback, ...parsed }, source: p.name };
    } catch {}
  }

  return { data: fallback, source: 'fallback_all_failed' };
}

module.exports = { generateJsonWithAI };
