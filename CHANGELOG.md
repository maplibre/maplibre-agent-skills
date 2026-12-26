# Changelog

Notable changes to this repo's skills and tooling. Loosely follows [Keep a Changelog](https://keepachangelog.com/), adapted for a skills repo — skills are additive markdown, so there's no real "breaking change" axis; entries are grouped by what changed, not by semver category. Entries under [Unreleased] are added automatically from merged PRs.

## [Unreleased]

<!-- bump: patch -->

### Fixed

- `maplibre-cartography`: opens its advice on icons over imagery with changing the fill to a saturated hue the imagery does not own, since answers kept the icons green and relied on a halo ([#244](https://github.com/maplibre/maplibre-agent-skills/pull/244))
- `maplibre-pmtiles-patterns`: names `martin cp`, which replaced `martin-cp` in Martin 2.0, among the tools that output MBTiles ([#239](https://github.com/maplibre/maplibre-agent-skills/pull/239))
- `maplibre-mapbox-migration`: recommends Terra Draw over `@mapbox/mapbox-gl-draw` and lists what breaks when draw is kept as is, since answers offered a MapLibre draw package that does not exist ([#232](https://github.com/maplibre/maplibre-agent-skills/pull/232))

### Internal

- evals: `maplibre-sprites-icons` test 1 fails a run of shield badges past the sheet's last one only when the run is written in one sentence ([#247](https://github.com/maplibre/maplibre-agent-skills/pull/247))
- eval runner: Groq's limits, daily refusal, and daily budget come from a provider module picked by the generator pin, and a pin with no module stops the run ([#240](https://github.com/maplibre/maplibre-agent-skills/pull/240))
- `eval.yml`: after a generator pin change, the scheduled run grades each config's baseline under the new pin with what the day has left, and opens an issue listing the tests that pass without the skill as cut candidates ([#223](https://github.com/maplibre/maplibre-agent-skills/pull/223))

## [0.4.0] - 2026-11-26

### Added

- `maplibre-native-gl-js-parity`: six places where MapLibre Native and GL JS differ, release by release, with the Native release that closed each gap, the tracking issue for each still open, and what to do on Native instead ([#165](https://github.com/maplibre/maplibre-agent-skills/pull/165))

### Changed

- `maplibre-mapbox-migration`, `maplibre-terrain-rendering`: the migration skill points to terrain-rendering for `sky` and fog instead of restating the keys, and terrain-rendering covers a failed Mapbox `setFog` ([#203](https://github.com/maplibre/maplibre-agent-skills/pull/203))
- `maplibre-fonts-glyphs`: prefers local and web fonts to font stacks on GL JS, keeping a `glyphs` URL for older GL JS and for Native ([#197](https://github.com/maplibre/maplibre-agent-skills/pull/197))
- `maplibre-tile-sources`: point Leaflet migrations at the GL JS Leaflet migration guide ([#177](https://github.com/maplibre/maplibre-agent-skills/pull/177))

### Fixed

- `maplibre-mapbox-migration`: no longer recommends installing `maplibre-gl@1`, which answers offered as a way to keep callback code working ([#216](https://github.com/maplibre/maplibre-agent-skills/pull/216))
- `maplibre-source-wiring`: says what a hand-wired `tiles` array costs right after recommending `url` ([#213](https://github.com/maplibre/maplibre-agent-skills/pull/213))
- `maplibre-tile-sources`: no longer lists the cases that do not justify merging data into the basemap tileset, which answers were offering as reasons to merge ([#212](https://github.com/maplibre/maplibre-agent-skills/pull/212))
- `maplibre-fonts-glyphs`: says which layers `localIdeographFontFamily` reaches since GL JS 5.11.0, and picks the CJK font in every layer with `font-faces` and a `unicode-range` ([#202](https://github.com/maplibre/maplibre-agent-skills/pull/202))
- `maplibre-terrain-rendering`: says that a Mapbox-only property fails style validation, so the call that sets it changes nothing and a style that holds it does not load ([#201](https://github.com/maplibre/maplibre-agent-skills/pull/201))
- `maplibre-mapbox-migration`: rewrites and streamlines instructions, gives a verdict for each plugin the user names instead of sending them to awesome-maplibre, reorders the steps (token and style before API changes), and covers callbacks that became promises in v4 and behavior that changed in later MapLibre versions ([#186](https://github.com/maplibre/maplibre-agent-skills/pull/186))
- `maplibre-source-wiring`: states in the `tileSize` lead sentence that a 256px source left at the 512 default renders a zoom level off, so a short answer still says it; test 10's rubric drops its "should" clause. ([#192](https://github.com/maplibre/maplibre-agent-skills/pull/192))
- `maplibre-mapbox-migration`: recommends OpenFreeMap by URL in the tile-source step and gives the v1.13 fork as the reason a Mapbox v2 call fails, in the paragraphs a short answer is drawn from ([#178](https://github.com/maplibre/maplibre-agent-skills/pull/178))
- `maplibre-tile-sources`: states that Leaflet's core draws only raster tiles before recommending MapLibre GL Leaflet, in the paragraph a short answer is drawn from ([#181](https://github.com/maplibre/maplibre-agent-skills/pull/181))
- `maplibre-source-wiring`: states what a hand-wired `tiles` source costs (no zoom range unless you supply one) in the paragraph that recommends `url`, so a short answer still says it ([#168](https://github.com/maplibre/maplibre-agent-skills/pull/168))
- `maplibre-source-wiring`: keeps its failure modes out of the tips or gotchas section of an answer to an unrelated question ([#163](https://github.com/maplibre/maplibre-agent-skills/pull/163))
- `maplibre-pmtiles-patterns`: the layer names are the `vector_layers` array of `pmtiles show --metadata`, which plain `show` prints only as `<object>`; `verify` checks the archive structure, not tile contents ([#157](https://github.com/maplibre/maplibre-agent-skills/pull/157))
- `maplibre-source-wiring`: opens with its scope rule, so an answer to an unrelated styling question no longer adds a blank-map debugging section ([#156](https://github.com/maplibre/maplibre-agent-skills/pull/156))
- `maplibre-v6-migration`: opens with its scope rule, so an answer to an unrelated question no longer adds v6 migration sections ([#153](https://github.com/maplibre/maplibre-agent-skills/pull/153))
- `maplibre-fonts-glyphs`: GL JS reads `font-faces` since 6.7.0, needs no right-to-left plugin since 6.9.0, and draws Devanagari and other complex scripts correctly since 6.15.0 ([#152](https://github.com/maplibre/maplibre-agent-skills/pull/152))
- `maplibre-terrain-rendering`: says MapLibre GL JS has no `setFog` method or root `fog` object, so haze goes in `sky`, and the sky test fails a `setFog` call ([#151](https://github.com/maplibre/maplibre-agent-skills/pull/151))

### Internal

- `eval.yml` and hand runs: each answer's cap is what the generator's per-minute limit leaves after the test's prompt with the skill loaded, less one token, the same for both runs of a test, instead of a fixed 3,072 tokens ([#222](https://github.com/maplibre/maplibre-agent-skills/pull/222))
- evals: `maplibre-v6-migration`'s PMTiles negative allows a note on why the answer's own code uses v6 imports or `setWorkerUrl()` ([#211](https://github.com/maplibre/maplibre-agent-skills/pull/211))
- evals: `maplibre-fonts-glyphs` test 6 fails font configuration in the answer's code, not a passing mention of `glyphs` ([#200](https://github.com/maplibre/maplibre-agent-skills/pull/200))
- evals: `maplibre-source-wiring` test 7 no longer fails an answer for leaving out that nothing warns ([#196](https://github.com/maplibre/maplibre-agent-skills/pull/196))
- `scripts/run-evals.js`: call-site comments shrink to what each function does and any non-obvious invariant, and `evals/README.md` explains how the runner bounds each child and kills its process group. ([#189](https://github.com/maplibre/maplibre-agent-skills/pull/189))
- The results docs name their judge, `lint:model-pins` checks them against the pins, and each run's records now include the generator and judge ids. ([#191](https://github.com/maplibre/maplibre-agent-skills/pull/191))
- Release watch: also flags a release note that mentions a row of the `maplibre-native-gl-js-parity` table, such as the first Native release to draw a globe ([#184](https://github.com/maplibre/maplibre-agent-skills/pull/184))
- Escape backslashes before pipes in the eval issue's re-run signal (code scanning alert 4) ([#172](https://github.com/maplibre/maplibre-agent-skills/pull/172))
- `eval.yml`: the scheduled run sizes every config it plans again, which #164 left planned at no cost, and stops before spending anything when a config cannot be sized ([#167](https://github.com/maplibre/maplibre-agent-skills/pull/167))
- `npm run check` and `eval.yml`: a config whose `SKILL.md` is not written yet (a new skill's rubric round) is sized with the skill withheld, passes the tripwire check, and is left out of the scheduled run until the skill exists ([#164](https://github.com/maplibre/maplibre-agent-skills/pull/164))
- `npm run format:check`: checks the files git tracks or would track, so a file that `.git/info/exclude` or a global excludes file hides from git no longer fails the check ([#160](https://github.com/maplibre/maplibre-agent-skills/pull/160))
- `.githooks/pre-push`: a push that only deletes branches skips the checks ([#159](https://github.com/maplibre/maplibre-agent-skills/pull/159))
- `eval.yml`: a test that fails any attempt fails its config and the run; the re-runs show whether the failure repeats, and the drift issue lists every attempt ([#158](https://github.com/maplibre/maplibre-agent-skills/pull/158))
- `eval:graded`: the judge is `gemini-3.1-flash-lite`, which held recorded answers to their rubrics where `gemini-2.5-flash-lite` passed misses ([#150](https://github.com/maplibre/maplibre-agent-skills/pull/150))
- `eval.yml`: the scheduled run grades a config when its SKILL.md, eval config or harness changes, and re-grades the rest weekly; each run commits `evals/results/<date>.json` with what it graded on ([#149](https://github.com/maplibre/maplibre-agent-skills/pull/149))
- `eval.yml`: the publish job's status sync imports no package again, and a unit test keeps every script that job runs free of packages ([#148](https://github.com/maplibre/maplibre-agent-skills/pull/148))

## [0.3.0] - 2026-10-26

### Added

- Claude Code plugin: `/plugin install maplibre-agent-skills --marketplace maplibre/maplibre-agent-skills` installs every skill except the maintainers' eval runbook ([#145](https://github.com/maplibre/maplibre-agent-skills/pull/145))
- `maplibre-sprites-icons` skill, extracted from `maplibre-cartography`: a decision tree for a `Marker`, a sprite, or `addImage`; `sprite` URL forms and several sheets; self-hosting; SVGs through `addImage`; finding a missing icon; route shields (#68) ([#96](https://github.com/maplibre/maplibre-agent-skills/pull/96))
- `maplibre-running-evals` process skill: the step-by-step procedure for running the Promptfoo evals; `evals/README.md` now treats the pinned judge as the default and says when another judge is legitimate ([#81](https://github.com/maplibre/maplibre-agent-skills/pull/81))

### Changed

- skills: `status` moves under `metadata`, as the Agent Skills spec requires, so claude.ai uploads accept them; `maplibre-running-evals` no longer installs with `npx skills add`; `validate:skills` checks front matter against the spec and requires the footer ([#138](https://github.com/maplibre/maplibre-agent-skills/pull/138))
- `maplibre-terrain-patterns` replaced by `maplibre-terrain-rendering` (hillshade, color-relief, contours, 3D terrain and sky, `verified`), with its eval config split along the same seam and cross-references updated; the companion DEM-source content was withdrawn after a probe showed no gap to close ([#84](https://github.com/maplibre/maplibre-agent-skills/pull/84))
- evals: rubrics for `maplibre-mapbox-migration` and `maplibre-pmtiles-patterns` now fail invented APIs; `maplibre-mapbox-migration` gains the Mapbox v2 → MapLibre API mapping, and both skills move to `verified` ([#85](https://github.com/maplibre/maplibre-agent-skills/pull/85))

### Fixed

- `maplibre-mapbox-migration`, `maplibre-pmtiles-patterns`, `maplibre-cartography`, `maplibre-tile-sources`: correct a package name that is not on npm, version boundaries, dead links and citations, and how MapLibre GL Leaflet works ([#143](https://github.com/maplibre/maplibre-agent-skills/pull/143))
- `maplibre-v6-migration`: the CDN example uses a namespace import, the `setMissingStyleImageResolver` example calls `map.addImage()` because GL JS ignores the resolver's return value, and the worker note covers 6.13.0's self-contained worker ([#142](https://github.com/maplibre/maplibre-agent-skills/pull/142))
- README: the install section gives the skill folders Cursor, GitHub Copilot, Codex and Claude Code read, and `-a github-copilot` in place of `-a vscode`, which the skills CLI rejects ([#139](https://github.com/maplibre/maplibre-agent-skills/pull/139))
- `maplibre-source-wiring` and `maplibre-tile-sources`: replace "silently omitted" with the console warning GL JS logs for a missing sprite or icon, and `map.hasImage()` ([#104](https://github.com/maplibre/maplibre-agent-skills/pull/104))
- `maplibre-sprites-icons`: gives each OSM Bright sheet's shield badges per network, and its shield test checks those ranges without the judge ([#135](https://github.com/maplibre/maplibre-agent-skills/pull/135))
- `maplibre-source-wiring`: says a `{z}/{x}/{y}` template is not a URL to test by hand, which its TileJSON advice had crowded out ([#120](https://github.com/maplibre/maplibre-agent-skills/pull/120))
- `maplibre-fonts-glyphs`: no longer adds font and glyph advice to answers about layers that draw no text ([#121](https://github.com/maplibre/maplibre-agent-skills/pull/121))
- `maplibre-tile-sources`: back to the narrowed skill #69 verified, which fits the eval provider's request limit again; `maplibre-source-wiring` now says TileJSON 3.0 requires `vector_layers` and names Protomaps' `earth` layer ([#118](https://github.com/maplibre/maplibre-agent-skills/pull/118))
- `maplibre-pmtiles-patterns`: state the GL JS 4.0.0 `addProtocol` handler contract (`{data, cacheControl?, expires?}`, module-level registration), that sources locate tiles with `url` or `tiles` only, and the real `pmtiles` inspection commands ([#92](https://github.com/maplibre/maplibre-agent-skills/pull/92))

### Internal

- dependencies: `promptfoo` 0.125, `markdownlint-cli` 0.50 and `js-yaml` 5.5, with overrides for four transitive packages, so `npm audit` reports nothing ([#144](https://github.com/maplibre/maplibre-agent-skills/pull/144))
- `scripts/setup-hooks.js`: `npm install` outside a git checkout skips the pre-push hook instead of failing ([#140](https://github.com/maplibre/maplibre-agent-skills/pull/140))
- `changelog.yml`: the changelog bot runs `npm run check` before pushing, so an entry that fails it fails the run instead of reaching `main` unchecked ([#109](https://github.com/maplibre/maplibre-agent-skills/pull/109))
- workflows: every job runs the Node version in `.nvmrc`, now 26, with each action on its Node 24 release, and `check.yml` runs the unit tests ([#137](https://github.com/maplibre/maplibre-agent-skills/pull/137))
- `eval.yml`: a config the judge's or the generator's daily limit cuts off waits for the next day instead of failing the run, and a 5xx from either provider is retried ([#134](https://github.com/maplibre/maplibre-agent-skills/pull/134))
- evals: `maplibre-terrain-rendering` test 4 fails an answer that sets a Mapbox-only sky key, which the judge had passed ([#130](https://github.com/maplibre/maplibre-agent-skills/pull/130))
- `eval.yml`: each config's requests are paced to the generator's measured per-minute limit, each config may use what the run's budget has left, and the run log and drift issue name every rate-limit wait ([#131](https://github.com/maplibre/maplibre-agent-skills/pull/131))
- evals: `npm run lint:tripwires` fails on a `not-icontains` that matches the skill its test injects, and the two that did, in `maplibre-terrain-rendering` and `maplibre-v6-migration`, are gone ([#129](https://github.com/maplibre/maplibre-agent-skills/pull/129))
- `eval.yml`: every eval request gets an answer cap that fits the generator's per-minute limit, and the drift check runs daily, grading the configs that have waited longest for a verdict as far as the day's tokens hold ([#126](https://github.com/maplibre/maplibre-agent-skills/pull/126))
- `changelog.yml`: each run records every recently merged PR the changelog lacks, so merging several PRs at once no longer drops entries ([#123](https://github.com/maplibre/maplibre-agent-skills/pull/123))
- evals: answers are graded with U+2011 (non-breaking hyphen) replaced by `-`, so a hyphenated name written in prose matches its `icontains` ([#122](https://github.com/maplibre/maplibre-agent-skills/pull/122))
- `eval.yml`: a test that does not pass runs twice more, and its failure is recorded only if a re-run fails too ([#119](https://github.com/maplibre/maplibre-agent-skills/pull/119))
- `eval.yml`: a failed judge call inside an `llm-rubric` records `error` instead of `fail`, so it no longer demotes a skill ([#110](https://github.com/maplibre/maplibre-agent-skills/pull/110))
- `eval.yml`: the weekly drift check runs as three scheduled slices (Sunday, Wednesday, Friday) sized to Groq's daily token cap, and the status sync measures a run against its own plan instead of every config ([#113](https://github.com/maplibre/maplibre-agent-skills/pull/113))
- `scripts/setup-hooks.js`: `npm install` from a git worktree installs the pre-push hook instead of failing ([#103](https://github.com/maplibre/maplibre-agent-skills/pull/103))
- `eval.yml`: the runner rejects config and output paths that are not plain `evals/prompts/<skill>.yaml` files or plain directories before they reach `npm run`, answering the CodeQL shell-command alert ([#95](https://github.com/maplibre/maplibre-agent-skills/pull/95))
- evals: the judge and the deterministic assertions grade the generator's answer only; the reasoning trace is no longer prepended to the graded output ([#94](https://github.com/maplibre/maplibre-agent-skills/pull/94))
- `eval.yml`: a config that overruns its bound is now actually stopped (process-group kill with SIGKILL escalation), and a killed config's sidecar still feeds the drift issue's signals ([#93](https://github.com/maplibre/maplibre-agent-skills/pull/93))
- `eval.yml`: the weekly run is time-bounded per config and per run, records `error` (never a status flip) for infrastructure failures and cut-offs, publishes on the branch tip, and files a classified issue on any non-success run ([#89](https://github.com/maplibre/maplibre-agent-skills/pull/89))
- `scripts/lib/changelog-field.js`: HTML comments in a PR body are stripped until none remain, closing the open CodeQL alert; `package-lock.json` moved past the `fast-uri` and `qs` advisories ([#88](https://github.com/maplibre/maplibre-agent-skills/pull/88))

## [0.2.0] - 2026-08-30

### Added

- `maplibre-source-wiring` skill, split out of `maplibre-tile-sources` so that "the source is configured but nothing draws" routes to a focused skill; `maplibre-tile-sources` narrowed to choosing and identifying a source, and cross-references updated across the collection ([#69](https://github.com/maplibre/maplibre-agent-skills/pull/69))
- `maplibre-v6-migration` skill, for upgrading a v5 app to v6's ESM-only build and other breaking changes ([#53](https://github.com/maplibre/maplibre-agent-skills/pull/53))
- `maplibre-skill-authoring` process skill, for turning a research session into a new skill or a failure report ([#57](https://github.com/maplibre/maplibre-agent-skills/pull/57))
- `maplibre-fonts-glyphs` skill, extracted from `maplibre-cartography` and `maplibre-tile-sources` ([#56](https://github.com/maplibre/maplibre-agent-skills/pull/56))

### Changed

- `maplibre-v6-migration`: add the missing `status` field ([#77](https://github.com/maplibre/maplibre-agent-skills/pull/77))

### Fixed

- pinned generator `max_tokens` lowered 8192 → 4096; no output is lost, and far fewer calls are rejected against Groq's TPM ceiling ([#63](https://github.com/maplibre/maplibre-agent-skills/pull/63))
- `maplibre-mapbox-migration` and `maplibre-pmtiles-patterns`: corrected import and CDN examples broken by MapLibre GL JS v6's ES-module-only build ([#59](https://github.com/maplibre/maplibre-agent-skills/pull/59))

### Internal

- evals: re-ran `maplibre-cartography`, `maplibre-mapbox-migration`, `maplibre-pmtiles-patterns`, `maplibre-terrain-patterns` on the Groq pin and replaced their Cerebras-era results (#64) ([#70](https://github.com/maplibre/maplibre-agent-skills/pull/70))
- Release watch: a weekly check that files an issue when an upstream release removes, renames, or deprecates something a skill still mentions (#71) ([#74](https://github.com/maplibre/maplibre-agent-skills/pull/74))
- `eval.yml`: a publish-job failure after a passing eval now opens an `eval-publish` issue (#55) ([#60](https://github.com/maplibre/maplibre-agent-skills/pull/60))
- Versioning and CHANGELOG automation: a `Changelog` field in the PR template, entries recorded on merge, a Release workflow that cuts the version and regenerates the README skills table ([#58](https://github.com/maplibre/maplibre-agent-skills/pull/58))

## [0.1.0] - 2026-08-25

First tagged release. The collection is versioned as a whole via this release tag, since the Agent Skills spec has no per-skill version field.

### Added

- `maplibre-cartography` skill
- `maplibre-terrain-patterns` skill
- `status` front-matter field on every skill (`verified` / `provisional` / `process`), documented in `README.md` and `CONTRIBUTING.md`
- PR template and an AI-failure-report issue template
- Root `AGENTS.md`, orienting an AI agent working in a clone of this repo and pointing it at the failure-report flow; other MapLibre-ecosystem repos can stub a route-back to it (template in `README.md`)

### Changed

- `maplibre-pmtiles-patterns`: added zoom-range guidance for `url:` vs. hand-wired `tiles:` sources
- `CONTRIBUTING.md` rewritten to enumerate contribution paths (issue report, new skill, eval rubric) rather than assuming one path
- `README.md`: added a "Correctness Guarantee" section and a "What Status Means" table

### Removed

- Per-skill `AGENTS.md` files, in favor of splitting `SKILL.md` content into smaller, task-focused sections directly

### Internal

- Judge-graded evals now run from a single `eval.yml`: a weekly cron on the default branch, plus a maintainer `workflow_dispatch` taking `ref`, `configs`, and `baseline`. They deliberately sit off the PR path, because GitHub withholds repo secrets from a `pull_request` triggered by a fork; `check.yml` remains the only fork-safe merge gate. Dispatching against a contributor ref checks out untrusted code in a job that holds secrets, so the install uses `--ignore-scripts` and the workflow definition always comes from the default branch.
- The generator pin lives in one place, `evals/prompts/lib/providers.yaml`, referenced by all five skill configs and `TEMPLATE.yaml`; `npm run lint:model-pins` fails on any provider id that drifts from it. This also standardized sampling across the suite: `max_tokens: 8192` (previously 8192 in `maplibre-cartography.yaml` and `maplibre-pmtiles-patterns.yaml`, and unset in `maplibre-terrain-patterns.yaml`, where the Promptfoo default truncated answers mid-code and graded as a content failure) and `temperature: 0` (previously unset everywhere). **Eval results recorded before this change were produced without `temperature: 0`.**
- `package.json` version set to `0.1.0` to match this tag
