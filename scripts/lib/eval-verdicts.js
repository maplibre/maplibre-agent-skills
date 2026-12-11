/**
 * The vocabulary the scheduled eval run reports in: `pass`, `fail`, and `error`.
 *
 * `pass` and `fail` are the author's original pair and keep their meaning — a
 * graded verdict on skill content. `error` is new and means "no verdict": the
 * provider, the judge, or the run's own time bound stopped the config before it
 * could answer. Only `pass` and `fail` ever move a skill's `status:` field.
 *
 * The shapes read here are those of the installed promptfoo 0.122.0:
 *
 *   - `promptfoo eval --output x.json` writes
 *     `{ evalId, results: <EvaluateSummary>, config, shareableUrl, metadata }`
 *     — `createOutputData` in node_modules/promptfoo/dist/src/util-*.js,
 *     via `writeJsonOutputSafely` (same file) from `writeOutput`.
 *   - That `results` value is the version-3 summary
 *     `{ version: 3, timestamp, prompts, results: [...], stats }` —
 *     `Eval.toEvaluateSummary` in node_modules/promptfoo/dist/src/eval-*.js,
 *     with `stats` from `getStats` (same file): `successes`, `failures`,
 *     `errors`, `tokenUsage`, `durationMs`.
 *   - Each row carries `error` and `failureReason` —
 *     `EvalResult.toEvaluateResult` in
 *     node_modules/promptfoo/dist/src/evalResult-*.js.
 *   - `ResultFailureReason` is `{ NONE: 0, ASSERT: 1, ERROR: 2 }` —
 *     node_modules/promptfoo/dist/src/tables-*.js.
 *
 * So the rows are at `sidecar.results.results`, not at `sidecar.results`. Any
 * other shape throws: a classifier that guessed would report a green week it
 * never checked.
 */
import { readdirSync, statSync } from 'node:fs';
import { basename, isAbsolute, join, relative, resolve } from 'node:path';

const NONE = 0;
const ASSERT = 1;
const ERROR = 2;

// Signatures a config's verdict can carry. The first four come from the failure
// text in the run log of 2026-08-30, `judge-unavailable` from the sidecars of
// 2026-09-13 and 2026-09-27, and `request-too-large` from the one of
// 2026-10-21; the last three are the runner's own.
const CUT_OFF_SIGNATURES = new Set(['max-duration', 'not-run', 'killed']);

/** Every skill's eval config, sorted, template excluded. */
export function listEvalConfigs(dir = 'evals/prompts') {
  // Globbing rather than a hardcoded list: a new skill is covered the moment
  // its config lands.
  return readdirSync(dir)
    .filter((name) => name.endsWith('.yaml') && name !== 'TEMPLATE.yaml')
    .sort()
    .map((name) => join(dir, name));
}

// One `/`-separated path segment: letters, digits, dot, underscore, dash.
// Everything a shell gives a second meaning — space, quote, `$`, `;`, `|`, `&`,
// backtick, backslash, parenthesis, glob, newline — is outside it.
const SAFE_SEGMENT = /^[A-Za-z0-9._-]+$/;

/**
 * Whether a path is plain enough to place in a child process's argv.
 *
 * Every segment is a name from the safe set, no segment is `.`, `..`, or empty,
 * and none starts with a dash, which the receiving command would read as a flag.
 * A single leading `/` is ordinary — work dirs are absolute (`/tmp/eval`, or
 * macOS `/var/folders/ab/T/eval`) — and nothing else is allowed.
 */
export function isSafeCliPath(p) {
  if (typeof p !== 'string' || p.length === 0) return false;
  const segments = p.split('/');
  if (segments[0] === '') segments.shift();
  if (segments.length === 0) return false;
  return segments.every(
    (segment) =>
      SAFE_SEGMENT.test(segment) &&
      segment !== '.' &&
      segment !== '..' &&
      !segment.startsWith('-')
  );
}

/**
 * Whether a value names an eval config this repo actually has: a plain path, a
 * `.yaml` file that is not the template, sitting directly in `configDir`, and
 * present on disk as a regular file. A name that fails any of those is a typo or
 * someone else's idea, and either way not something to hand to a runner.
 */
export function isSafeConfigPath(config, configDir = 'evals/prompts') {
  if (!isSafeCliPath(config)) return false;
  if (!config.endsWith('.yaml')) return false;
  if (basename(config) === 'TEMPLATE.yaml') return false;
  const inner = relative(resolve(configDir), resolve(config));
  if (
    inner === '' ||
    inner.startsWith('..') ||
    isAbsolute(inner) ||
    inner !== basename(inner)
  ) {
    return false;
  }
  try {
    return statSync(config).isFile();
  } catch {
    return false;
  }
}

/** `evals/prompts/maplibre-cartography.yaml` -> `maplibre-cartography`. */
export function skillOf(configPath) {
  return basename(configPath, '.yaml');
}

/** The dated prefix every output file of one run shares. */
export function runName(date, baseline) {
  return baseline ? `baseline-${date}` : String(date);
}

/**
 * Names the cause behind an ERROR row, so the issue can say what happened
 * instead of listing what to rule out. The names carry no provider: promptfoo
 * raises RateLimitExhaustedError for the generator and the judge alike, and the
 * row's message still names which one. Order matters: that message contains
 * the bare "Rate limit exceeded" phrase too, so it is matched first.
 *
 * `judge-unavailable` is the exception that names a side: its phrase comes from
 * promptfoo's Google provider, and of the pinned pair only the judge is Google.
 * An ASSERT row carries whatever name a flagged grader reason earns; see
 * graderErrorOf.
 *
 * `request-too-large` is Groq refusing a request bigger than the organization's
 * tokens per minute. Each request's answer cap is sized to fit, so this means a
 * prompt that fills the minute on its own, which fails the same way every run
 * and which `npm run lint:prompt-budget` names. Its body carries the code
 * `rate_limit_exceeded`, so it is matched before `rate-limit`.
 */
export function signatureOf(message) {
  const text = String(message ?? '');
  if (/Evaluation exceeded max duration/.test(text)) return 'max-duration';
  if (/RateLimitExhaustedError/.test(text)) return 'rate-limit-exhausted';
  if (/timed out after \d+ms in queue/.test(text)) {
    return 'queue-timeout';
  }
  if (
    /No candidates returned in API response/.test(text) &&
    (/\b503\b/.test(text) || /"UNAVAILABLE"/.test(text))
  ) {
    return 'judge-unavailable';
  }
  if (
    /\b413 Payload Too Large\b/.test(text) ||
    /Request too large/.test(text)
  ) {
    return 'request-too-large';
  }
  // A 5xx that outlasted promptfoo's retries, which PROMPTFOO_RETRY_5XX turns
  // on for every child (scripts/run-evals.js, childEnv).
  if (/Internal Server Error: 5\d\d\b/.test(text)) return 'unavailable';
  if (/\b429\b/.test(text) || /Rate limit exceeded/.test(text)) {
    return 'rate-limit';
  }
  return 'other';
}

/**
 * The reason behind a failed grader call inside an ASSERT row, or null.
 *
 * promptfoo flags a grading result that holds no verdict with
 * `metadata.graderError: true` (typed at
 * node_modules/promptfoo/dist/src/index.d.ts). Only `graderFail` sets it
 * (node_modules/promptfoo/dist/src/graders-*.js), for unparseable
 * judge output, a call error or no output, a failed remote
 * grading, and G-Eval, plus the moderation path
 * (node_modules/promptfoo/dist/src/evaluator-*.js); a parsed verdict
 * never carries it. `handleLlmRubric` passes a flagged result through unchanged
 * (same file, via `isGraderFailure`, graders-*.js: "a grader
 * error is not evidence that the criterion was or was not met"), so the row is
 * ASSERT and the flagged result sits in `gradingResult.componentResults`
 * (`AssertionsResult.addResult`, evaluator-*.js). Every component
 * is read because the row's `error` repeats only the last failing reason (same file).
 */
function graderErrorOf(row) {
  const flagged = (row.gradingResult?.componentResults ?? []).find(
    (result) => result?.metadata?.graderError === true
  );
  return flagged ? flagged.reason : null;
}

/**
 * One config's verdict, read from its JSON sidecar.
 *
 * Any ERROR row makes the whole config an `error`, even alongside a genuine
 * assertion failure: a run that was rate-limited has not graded the content, so
 * it gets no say over a skill's status. That is deliberately conservative — a
 * real regression in a rate-limited run waits for the config's next turn.
 *
 * An ASSERT row whose grader call failed counts as an ERROR row, for the same
 * reason: promptfoo files the failed call as a failed assertion, but the judge
 * never graded the answer.
 */
export function classifyEval(sidecar) {
  const summary = sidecar?.results;
  const rows = summary?.results;
  if (!Array.isArray(rows)) {
    throw new Error(
      'Unexpected promptfoo output: no results array at results.results'
    );
  }
  if (rows.length === 0) {
    throw new Error('Unexpected promptfoo output: no results rows');
  }

  const counts = { pass: 0, fail: 0, error: 0 };
  const errors = [];
  const signatures = [];

  for (const [index, row] of rows.entries()) {
    const reason = row?.failureReason;
    if (reason !== NONE && reason !== ASSERT && reason !== ERROR) {
      throw new Error(
        `Unexpected promptfoo output: failureReason ${JSON.stringify(reason)} on row ${index}`
      );
    }
    const graderError = reason === ASSERT ? graderErrorOf(row) : null;
    if (reason === NONE) counts.pass++;
    if (reason === ASSERT && graderError === null) counts.fail++;
    if (reason === ERROR || graderError !== null) {
      counts.error++;
      const message = graderError ?? row.error ?? '';
      const signature = signatureOf(message);
      if (!signatures.includes(signature)) signatures.push(signature);
      errors.push({
        description: row.description ?? `test ${row.testIdx ?? index}`,
        signature,
        message
      });
    }
  }

  let verdict = 'pass';
  if (counts.fail > 0) verdict = 'fail';
  if (counts.error > 0) verdict = 'error';

  return {
    verdict,
    counts,
    total: rows.length,
    errors,
    signatures,
    tokenUsage: summary.stats?.tokenUsage ?? null
  };
}

/**
 * The verdicts file, strictly. A line that does not parse is a bug in whoever
 * wrote it, so it stops the sync rather than being skipped: a silently dropped
 * line reads as "no verdict for that skill" and looks like a clean week.
 */
export function parseVerdicts(text) {
  const verdicts = new Map();
  for (const raw of String(text ?? '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const match = /^([^:\s]+):(pass|fail|error)$/.exec(line);
    if (!match) throw new Error(`Unparseable verdict line: "${line}"`);
    verdicts.set(match[1], match[2]);
  }
  return verdicts;
}

/** Expected skills with no line of their own — the run did not reach them. */
export function missingVerdicts(verdicts, expected) {
  return expected.filter((skill) => !verdicts.has(skill));
}

function isCutOff(config) {
  return (config.signatures ?? []).some((s) => CUT_OFF_SIGNATURES.has(s));
}

/**
 * One phrase for what this run was. Read from the run's own record, so it says
 * what happened rather than asking the reader to guess between infrastructure,
 * noise, and drift.
 */
export function headlineFor({ summary, evalResult }) {
  if (!summary) return 'cancelled before results';
  const configs = summary.configs ?? [];
  const planned = summary.planned ?? [];
  const failed = configs.some((c) => c.verdict === 'fail');
  // A config a provider's day ended is waiting, not broken.
  const errored = configs.some((c) => c.verdict === 'error' && !c.dayCut);
  const cutOff = configs.some(isCutOff) || configs.length < planned.length;

  if (failed && errored) return 'mixed';
  if (failed) return 'graded failure';
  // The job itself was stopped — the backstop, or a person — so what the
  // per-config bound did is beside the point.
  if (evalResult === 'cancelled') return 'cancelled before finishing';
  if (cutOff) return 'cut off by the time bound';
  // Not transient like the rest of infrastructure: it fails again next run.
  if (configs.some((c) => c.signatures?.includes('request-too-large'))) {
    return 'request too large';
  }
  if (configs.length > 0 && configs.every((c) => c.dayCut)) {
    return 'day spent before any verdict';
  }
  // Everything recorded passed, or waits for another day. A job that still did
  // not succeed went wrong somewhere other than a graded verdict.
  return evalResult === 'success' ? 'passed' : 'infrastructure';
}

function thousands(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function minutesSeconds(ms) {
  const seconds = Math.round(ms / 1000);
  return seconds < 60
    ? `${seconds}s`
    : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

/** Rate-limit waits from several attempts, summed by host. */
export function mergeWaits(...lists) {
  const byHost = new Map();
  for (const wait of lists.flat()) {
    const total = byHost.get(wait.host) ?? { count: 0, ms: 0 };
    byHost.set(wait.host, {
      count: total.count + wait.count,
      ms: total.ms + wait.ms
    });
  }
  return [...byHost].map(([host, total]) => ({ host, ...total }));
}

/** Rate-limit waits by host, how many and how long, as one line. */
export function waitsLine(waits) {
  return waits
    .map(
      (wait) =>
        `${wait.host} ${wait.count} time${wait.count === 1 ? '' : 's'}, ${minutesSeconds(wait.ms)}`
    )
    .join('; ');
}

/**
 * The tests a config ran again, each with the verdict of every attempt, as one
 * signal: `re-ran 1 test (explicit: fail, pass, pass)`. A failure on every
 * attempt repeats; one the re-runs did not repeat flipped on its own.
 */
function rerunSignal(tests) {
  if (tests.length === 0) return null;
  const each = tests
    .map(
      (test) =>
        `${String(test.description).replace(/\\/g, '\\\\').replace(/\|/g, '\\|')}: ${test.attempts.join(', ')}`
    )
    .join('; ');
  return `re-ran ${tests.length} test${tests.length === 1 ? '' : 's'} (${each})`;
}

function publishLines(publish = {}) {
  const commit =
    publish.commit === 'success'
      ? 'committed'
      : publish.commit === 'failure'
        ? 'not committed: push rejected or the commit step failed'
        : 'did not run';
  const sync =
    publish.sync === 'success'
      ? publish.partial === true || publish.partial === 'true'
        ? 'ran (partial: at least one skill had no verdict)'
        : 'ran'
      : publish.sync === 'failure'
        ? 'failed'
        : 'did not run';
  const statusCommit =
    publish.statusCommit === 'success'
      ? 'committed'
      : publish.statusCommit === 'failure'
        ? 'not committed: push rejected or the commit step failed'
        : 'did not run';
  return [
    `- Results CSVs: ${commit}.`,
    `- Status sync: ${sync}.`,
    `- Status commit: ${statusCommit}.`
  ];
}

/** The markdown that heads the drift issue: the verdict, then the evidence. */
export function classificationBlock({ summary, evalResult, publish }) {
  const headline = headlineFor({ summary, evalResult });
  const lines = [
    `**Classification: ${headline}.** The \`eval\` job finished with result \`${evalResult || 'unknown'}\`.`,
    ''
  ];

  if (!summary) {
    lines.push(
      'No summary.json reached the publish job, so no config finished and no verdict exists for any skill.',
      ''
    );
  } else {
    const configs = summary.configs ?? [];
    const planned = summary.planned ?? [];
    const bySkill = new Map(configs.map((c) => [c.skill, c]));
    lines.push('| Skill | Verdict | Signals |', '| --- | --- | --- |');
    for (const skill of planned.length > 0
      ? planned
      : configs.map((c) => c.skill)) {
      const config = bySkill.get(skill);
      const verdict = config?.verdict ?? 'not recorded';
      const rerun = rerunSignal(config?.retry?.tests ?? []);
      const waits = mergeWaits(config?.waits ?? [], config?.retry?.waits ?? []);
      const signalList = [
        ...(config?.signatures ?? []),
        ...(rerun === null ? [] : [rerun]),
        ...(waits.length > 0 ? [`rate-limit waits: ${waitsLine(waits)}`] : [])
      ];
      const signals = signalList.length ? signalList.join(', ') : '—';
      lines.push(`| ${skill} | ${verdict} | ${signals} |`);
    }
    const tokens = configs.reduce(
      (total, c) => total + (c.tokenUsage?.total ?? 0),
      0
    );
    lines.push(
      '',
      `${configs.length} of ${planned.length} planned configs recorded${
        tokens > 0 ? `, ${thousands(tokens)} tokens used` : ''
      }.`,
      ''
    );
    const said = summary.day?.generatorSpent;
    if (said) {
      lines.push(
        `${said.provider} refused a request for the key's daily limit (${thousands(said.used)} of ${thousands(said.tokensPerDay)} tokens used), so the run stopped starting configs.`,
        ''
      );
    }
    const judge = summary.day?.judgeSpent;
    if (judge) {
      lines.push(
        `Google refused the judge for its daily quota (${judge.limit ?? 'an unstated number of'} requests a day for ${judge.model ?? 'the judge'}, \`${judge.quotaId}\`), so the run stopped starting configs.`,
        ''
      );
    }
    const cut = configs.filter((c) => c.dayCut).map((c) => c.skill);
    if (cut.length > 0) {
      lines.push(
        `No verdict, since the day ended before they were graded; they go first the next day: ${cut.join(', ')}.`,
        ''
      );
    }
    const waiting = summary.day?.waiting ?? [];
    if (waiting.length > 0) {
      lines.push(
        said || judge
          ? `Waiting for another day, which is spent: ${waiting.join(', ')}.`
          : `Waiting for another day, since the day's generator tokens would not cover them: ${waiting.join(', ')}.`,
        ''
      );
    }
  }

  lines.push(
    ...publishLines(publish),
    '',
    "An `error` verdict is not a graded result, so it never changes a skill's `status:` field — see `scripts/sync-skill-status.js`."
  );
  return lines.join('\n');
}
