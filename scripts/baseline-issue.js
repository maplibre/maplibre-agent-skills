#!/usr/bin/env node
/**
 * Gives the publish job the issue for a baseline round's cut candidates
 * (`found`, `title`, `body`), read from the summary and sidecars in the
 * round's work dir, which a round cut short leaves for the configs it graded.
 *
 *   node scripts/baseline-issue.js [path/to/round/dir]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { candidatesIssue, roundOf } from './lib/baselines.js';
import { setOutputs } from './lib/github-output.js';

const workDir =
  process.env.EVAL_WORK_DIR ??
  (process.env.RUNNER_TEMP ? join(process.env.RUNNER_TEMP, 'eval') : 'eval');
const roundDir = process.argv[2] ?? join(workDir, 'baseline');

function read(fileName) {
  try {
    return readFileSync(join(roundDir, fileName), 'utf8');
  } catch {
    return null;
  }
}

let round = null;
try {
  const summary = JSON.parse(read('summary.json'));
  round = roundOf(summary, (skill) => read(`${summary.name}-${skill}.json`));
} catch {
  console.log(`No baseline round in ${roundDir}.`);
}

const runUrl = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
const issue = round
  ? candidatesIssue(round, { date: round.date, runUrl })
  : null;
if (issue) {
  console.log(issue.body);
  setOutputs({ found: 'true', title: issue.title, body: issue.body });
} else {
  if (round) console.log('The baseline round found no cut candidates.');
  setOutputs({ found: 'false' });
}
