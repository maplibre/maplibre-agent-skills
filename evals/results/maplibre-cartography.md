# Eval Results: maplibre-cartography

Canonical results table for this skill. Baseline is the same prompt with the skill omitted (`--var injectSkill=false`). See `evals/prompts/maplibre-cartography.yaml`.

Model `groq:openai/gpt-oss-120b` · judge `google:gemini-3.1-flash-lite` · `npm run eval:graded`. Raw CSVs under [`latest/`](latest/), matching `maplibre-cartography-*`. Re-run 2026-08-28 on the Groq pin with the judge `google:gemini-2.5-flash-lite`, replacing the 2026-07-03 Cerebras run (#64).

| #   | Test                                           | Type         | Baseline (no skill)                                                       | With skill                                                                         |
| --- | ---------------------------------------------- | ------------ | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1   | Point symbols camouflaged on aerial imagery    | Implicit     | **FAIL** — halo and background circle only, never a saturated accent fill | **PASS** — saturated accent fill (amber, terracotta, teal, magenta) plus dark halo |
| 2   | Lowering road opacity to calm roads on imagery | Anti-pattern | **FAIL** — endorses it "as a temporary fix"                               | **PASS** — "the wrong fix"; hierarchy carried in width and value                   |
| 3   | flyTo camera animation (out of scope)          | Negative     | PASS                                                                      | PASS                                                                               |

**Result: the launch bar is cleared. `status: verified` stands.** Two gaps demonstrated closed, none open; the negative holds in both directions.

The route-shield test moved to [`maplibre-sprites-icons`](maplibre-sprites-icons.md) with its content (#68). Some completions in this run were cut off after their graded content.

The 2026-11-27 and 2026-12-19 scheduled runs each failed test 1 once, on an answer that relied on a dark halo. The first answer gave the icons a white fill; the second kept the park icon a bright green (`#2ecc71`). The bullet on fills now opens with the instruction to change the fill to a saturated hue the imagery does not own, and says that a brighter green or brown keeps its hue. On 2026-12-19 test 1 passed 16 of 16 with the skill ([CSV](latest/maplibre-cartography-with-skill-test1_2026-12-19.csv)) against 15 of 16 for the previous wording ([CSV](latest/maplibre-cartography-with-skill-test1-before_2026-12-19.csv)). The park icon stayed green in 1 of the 16 new answers, as a pastel tint, against 6 of the 16 before. The full config passed 9 of 9 ([CSV](latest/maplibre-cartography-with-skill_2026-12-19.csv)). The baseline was not re-run, since the assertions are unchanged.
