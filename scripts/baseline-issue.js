#!/usr/bin/env node
/**
 * Gives the publish job the issue for a baseline round's cut candidates
 * (`found`, `title`, `body`).
 *
 *   node scripts/baseline-issue.js [path/to/candidates.json]
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { candidatesIssue } from './lib/baselines.js';
import { setOutputs } from './lib/github-output.js';

const workDir =
  process.env.EVAL_WORK_DIR ??
  (process.env.RUNNER_TEMP ? join(process.env.RUNNER_TEMP, 'eval') : 'eval');
const roundPath =
  process.argv[2] ?? join(workDir, 'baseline', 'candidates.json');

let round = null;
try {
  round = JSON.parse(readFileSync(roundPath, 'utf8'));
} catch {
  console.log(`No baseline round at ${roundPath}.`);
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
