import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as groqModule from './lib/providers/groq.js';
import { generatorPin, providerFor } from './lib/providers.js';

const { dayRefusal, daySpent, measureLimits } = groqModule;

describe('providerFor', () => {
  it("picks the module by the pin's prefix", () => {
    assert.equal(providerFor('groq:openai/gpt-oss-120b'), groqModule);
  });

  it('names the file to add for a provider with no module', () => {
    assert.throws(
      () => providerFor('example:some-model'),
      /Add scripts\/lib\/providers\/example\.js/
    );
    assert.throws(
      () => providerFor(null),
      /Add scripts\/lib\/providers\/<provider>\.js/
    );
  });
});

describe('generatorPin', () => {
  it("reads providers.yaml's top-level id", () => {
    assert.equal(
      generatorPin('id: groq:openai/gpt-oss-120b\nlabel: groq-gpt-oss\n'),
      'groq:openai/gpt-oss-120b'
    );
    assert.equal(generatorPin('label: groq-gpt-oss\n'), null);
  });

  it('reads the pin the evals run on', () => {
    assert.doesNotThrow(() => providerFor(generatorPin()));
  });
});

describe('measureLimits', () => {
  const pin = 'groq:openai/gpt-oss-120b';
  // A response shaped like Groq's: the minute in a header, the prompt in usage.
  const groq =
    ({ ok = true, limit = '8000', promptTokens = 76 } = {}, seen = []) =>
    async (url, request) => {
      seen.push({ url, body: JSON.parse(request.body) });
      return {
        ok,
        headers: new Headers(
          limit === null ? {} : { 'x-ratelimit-limit-tokens': limit }
        ),
        json: async () => ({ usage: { prompt_tokens: promptTokens } })
      };
    };

  it('reads the minute from its header and the template from usage', async () => {
    assert.deepEqual(await measureLimits({ pin, apiKey: 'k', fetch: groq() }), {
      tokensPerMinute: 8000,
      templateTokens: 74
    });
  });

  it('asks the pinned model for one token', async () => {
    const seen = [];
    await measureLimits({ pin, apiKey: 'k', fetch: groq({}, seen) });
    assert.equal(seen.length, 1);
    assert.equal(seen[0].body.model, 'openai/gpt-oss-120b');
    assert.equal(seen[0].body.max_completion_tokens, 1);
  });

  it('follows a limit that has changed', async () => {
    const limits = await measureLimits({
      pin,
      apiKey: 'k',
      fetch: groq({ limit: '6000', promptTokens: 90 })
    });
    assert.deepEqual(limits, { tokensPerMinute: 6000, templateTokens: 88 });
  });

  it('gives up rather than guess', async () => {
    const refused = groq({ ok: false });
    const headerless = groq({ limit: null });
    const offline = async () => {
      throw new Error('ENOTFOUND');
    };
    for (const options of [
      { pin, apiKey: 'k', fetch: refused },
      { pin, apiKey: 'k', fetch: headerless },
      { pin, apiKey: 'k', fetch: offline },
      { pin, apiKey: undefined, fetch: groq() },
      { pin: 'google:gemini-3.1-flash-lite', apiKey: 'k', fetch: groq() }
    ]) {
      assert.equal(await measureLimits(options), null);
    }
  });
});

describe('dayRefusal', () => {
  it("reads the last refusal for the day out of Groq's own words", () => {
    const log = [
      'on tokens per day (TPD): Limit 200000, Used 195468, Requested 5469.',
      'on tokens per minute (TPM): Limit 8000, Used 7900, Requested 120.',
      'on tokens per day (TPD): Limit 200000, Used 198049, Requested 4937.'
    ].join('\n');
    assert.deepEqual(dayRefusal(log), { tokensPerDay: 200000, used: 198049 });
  });

  it('says nothing without one', () => {
    assert.equal(dayRefusal('timed out after 300000ms in queue'), null);
    assert.equal(dayRefusal(undefined), null);
  });
});

describe('daySpent', () => {
  const pin = 'groq:openai/gpt-oss-120b';
  const respond = (status, text) => async () => ({
    status,
    ok: status === 200,
    text: async () => text
  });

  it("reads the limit and the usage out of Groq's refusal for the day", async () => {
    const refusal =
      '{"error":{"message":"Rate limit reached for model `openai/gpt-oss-120b` in organization `org_…` service tier `on_demand` on tokens per day (TPD): Limit 200000, Used 199923, Requested 77. Please try again in 33s.","type":"tokens","code":"rate_limit_exceeded"}}';
    assert.deepEqual(
      await daySpent({ pin, apiKey: 'k', fetch: respond(429, refusal) }),
      { tokensPerDay: 200000, used: 199923 }
    );
  });

  it('says nothing for a request that goes through or a per-minute refusal', async () => {
    const perMinute =
      '{"error":{"message":"Rate limit reached ... on tokens per minute (TPM): Limit 8000, Used 7900, Requested 120."}}';
    assert.equal(
      await daySpent({ pin, apiKey: 'k', fetch: respond(200, '{}') }),
      null
    );
    assert.equal(
      await daySpent({ pin, apiKey: 'k', fetch: respond(429, perMinute) }),
      null
    );
  });
});
