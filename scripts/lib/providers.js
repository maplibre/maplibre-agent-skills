/**
 * The module for the pinned generator's provider, picked by the pin's prefix.
 * Each module in scripts/lib/providers/ gives its provider's name, the pin
 * prefix it serves, the environment variable holding its API key, the key's
 * tokens per day, and its `measureLimits`, `dayRefusal` and `daySpent`.
 */
import { readFileSync } from 'node:fs';
import * as groq from './providers/groq.js';

const PROVIDERS = [groq];

/** The generator pin in providers.yaml's top-level `id:`, or null. */
export function generatorPin(
  text = readFileSync('evals/prompts/lib/providers.yaml', 'utf8')
) {
  return /^id:\s*(\S+)/m.exec(text)?.[1] ?? null;
}

/** The module serving `pin`; throws, naming the file to add, when none does. */
export function providerFor(pin) {
  const provider = PROVIDERS.find((module) => pin?.startsWith(module.prefix));
  if (provider) return provider;
  const prefix = /^([\w-]+):/.exec(pin ?? '')?.[1];
  throw new Error(
    `No provider module serves the generator pin ${pin ?? '(none)'}. Add scripts/lib/providers/${prefix ?? '<provider>'}.js, as groq.js does for Groq, and list it in scripts/lib/providers.js.`
  );
}
