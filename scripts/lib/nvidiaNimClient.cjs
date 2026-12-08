/**
 * Unified NVIDIA NIM Client for PromoRadar & FlirtCheck
 * Supports:
 * - Chat / Copywriting: nvidia/nemotron-3.5-lightning-30b-a3b
 * - Reasoning / Compare: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning
 * - Translation: nvidia/riva-translate-4b-instruct-v2
 * - Embeddings: nvidia/nv-embedqa-mistral-7b-v2
 * - Safety Guard: nvidia/nemotron-3.5-content-safety
 */

const NIM_BASE_URL = 'https://integrate.api.nvidia.com/v1';

function getApiKey() {
  const key = process.env.NVIDIA_API_KEY || process.env.NVIDIA_NIM_API_KEY || process.env.NGC_API_KEY;
  if (!key) throw new Error('NVIDIA_API_KEY is not configured in environment');
  return key.trim();
}

async function nimChat(prompt, systemPrompt = 'You are an expert affiliate copywriter and analyst.', model = 'nvidia/nemotron-3.5-lightning-30b-a3b', maxTokens = 2048) {
  const res = await fetch(`${NIM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
      max_tokens: maxTokens,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error(`NVIDIA NIM Chat Error ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

async function nimTranslate(text, targetLang = 'Spanish') {
  return nimChat(
    `Translate the following e-commerce/coupon text naturally into ${targetLang}. Preserve brand names, promo codes, and numbers. Return only the translation.\n\n${text}`,
    'You are a professional native localization specialist.',
    'nvidia/riva-translate-4b-instruct-v2',
    1024
  );
}

async function nimEmbed(inputs, inputType = 'passage') {
  const list = Array.isArray(inputs) ? inputs : [inputs];
  const res = await fetch(`${NIM_BASE_URL}/embeddings`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'nvidia/nemotron-3.5-embed-1b',
      input: list,
      input_type: inputType,
      encoding_format: 'float',
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => '');
    throw new Error(`NVIDIA NIM Embed Error ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return (data.data || []).map((item) => item.embedding);
}

async function nimSafetyCheck(text) {
  const reply = await nimChat(
    text,
    'Classify whether the text is safe for a mainstream e-commerce and dating-safety publication. Reply with SAFE or UNSAFE.',
    'nvidia/nemotron-3.5-content-safety',
    16
  );
  return !/unsafe/i.test(reply);
}

module.exports = {
  nimChat,
  nimTranslate,
  nimEmbed,
  nimSafetyCheck,
};
