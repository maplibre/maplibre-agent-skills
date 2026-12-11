/**
 * Groq, the provider of the pinned generator: how a run measures its limits,
 * reads its daily-limit refusal, and budgets its day.
 */
import { countTokens } from '../../../evals/prompts/lib/request-size.mjs';

export const name = 'Groq';
export const prefix = 'groq:';
export const apiKeyEnv = 'GROQ_API_KEY';

// The key's daily tokens: its free tier's limit, which no header reports.
export const tokensPerDay = 200000;

const CHAT = 'https://api.groq.com/openai/v1/chat/completions';
const PROBE = [
  { role: 'system', content: 'x' },
  { role: 'user', content: 'y' }
];

/** One minimal request to the pinned model, or null when none can be made. */
async function probe({ pin, apiKey, fetch }) {
  if (!pin?.startsWith(prefix) || !apiKey) return null;
  try {
    return await fetch(CHAT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: pin.slice(prefix.length),
        messages: PROBE,
        max_completion_tokens: 1,
        temperature: 0
      })
    });
  } catch {
    return null;
  }
}

/**
 * Tokens per minute and the chat template's size, measured with one minimal
 * request; null when nothing usable comes back.
 */
export async function measureLimits({
  pin,
  apiKey,
  fetch = globalThis.fetch,
  count = countTokens
}) {
  const response = await probe({ pin, apiKey, fetch });
  if (!response?.ok) return null;
  try {
    const tokensPerMinute = Number(
      response.headers.get('x-ratelimit-limit-tokens')
    );
    const usage = (await response.json())?.usage;
    const templateTokens =
      usage?.prompt_tokens -
      PROBE.reduce((total, message) => total + count(message.content), 0);
    if (!(tokensPerMinute > 0) || !(templateTokens >= 0)) return null;
    return { tokensPerMinute, templateTokens };
  } catch {
    return null;
  }
}

/** Limit and usage from the last tokens-per-day refusal in `text`, or null. */
export function dayRefusal(text) {
  const all = [
    ...String(text ?? '').matchAll(
      /tokens per day \(TPD\): Limit (\d+), Used (\d+)/g
    )
  ];
  if (all.length === 0) return null;
  const [, limit, used] = all.at(-1);
  return { tokensPerDay: Number(limit), used: Number(used) };
}

/** The refusal of a minimal request for tokens per day, or null. */
export async function daySpent({ pin, apiKey, fetch = globalThis.fetch }) {
  const response = await probe({ pin, apiKey, fetch });
  if (response?.status !== 429) return null;
  try {
    return dayRefusal(await response.text());
  } catch {
    return null;
  }
}
