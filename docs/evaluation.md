# Local evaluation and formative pilot protocol

This protocol is a reusable plan, not a report of a completed study. No study has been run. Do not add a study sign-up, collect kitchen records, or describe convenience-sample feedback as evidence of improved learning or reduced food waste.

## Automated checks

From the project directory:

```bash
npm ci
npm run lint
npm test
NEXT_TELEMETRY_DISABLED=1 npm run build
npm run typecheck
npm run benchmark
```

The benchmark prints versioned JSON for committed fictional fixtures, including both policy totals, ties, reversals, dinner coverage, and starting-pantry recipe availability. Fixtures are deterministic software examples, not a representative sample.

## Pilot question and comparison

Question: can a visitor correctly explain the project's core food-waste distinctions and choose a reasonable next educational or practical step after seeing either explanation?

Prepare two versions with the same core content:

1. **Plain text:** a short, static explanation of the dated global estimate, sector breakdown, 19% denominator, the pre-retail/retail boundary, and the Plan Lab's purpose and limitations.
2. **Interactive:** the existing Still Good story and Plan Lab, using the same facts, definitions, citations and limitation statements.

Do not add new claims to either version. For a small formative pilot, invite a convenience sample in an appropriate educational setting and assign each person one version; avoid collecting names, demographics, contact details, kitchen information or persistent identifiers. Ask the same questions immediately afterward. Participation must be voluntary, and any formal research should receive the review and consent required by the relevant institution before it begins.

## Anonymous questions

Use an offline worksheet or an independently approved research process; the app itself must not collect or transmit answers. Record only the chosen version and responses, with no identifying information.

1. What year and scope does the 1.05 billion-tonne estimate describe?
2. What is the denominator of the 19% estimate?
3. Does a Plan Lab difference show that a planning strategy reduces real household waste? Why or why not?
4. Which next step would you choose for the example situation, and what information influenced that choice?

Mark answers using a short rubric written before the pilot. For example, a correct response distinguishes 2022 global consumer-level food waste (including associated inedible parts), food available to consumers, and an illustrative simulation from measured household outcomes. For the next-action question, accept more than one reasonable action when the explanation connects it to the presented circumstance.

## Recording and interpretation

Record only anonymous counts: number of responses by version, correct/partly correct/incorrect/blank for each comprehension item, and whether the chosen action was judged reasonable under the prewritten rubric. Report denominators and missing answers; do not infer learning from a missing response. With a convenience sample, use descriptive counts only and state sampling and facilitation limitations.

Treat results only as formative usability feedback. They do not prove improved learning, represent a population, validate the model, or demonstrate changes in real food waste over time. Do not claim a pilot was run until one has actually been conducted and documented.

## Reproducibility details

For any future report, record the Still Good version or source revision, exact plain-text copy, routes and fixture IDs shown, browser and OS, viewport, date, procedure, anonymous rubric and aggregate counts. Keep raw responses outside the app and do not include personal or kitchen data. Provide the public citations used and document any changes made to the protocol.

## Local browser and accessibility smoke checks

Run `NEXT_TELEMETRY_DISABLED=1 npm run dev` and inspect `/`, `/explore`, `/lab`, `/act`, `/kitchen`, `/sources`, `/about`, `/terms`, `/privacy`, and `/licenses` at 375px, 768px and 1440px. Record browser, OS, viewport, date, and any console errors or layout overflow.

- Confirm navigation, keyboard focus, 200% zoom, narrow-screen reading order, and reduced-motion behavior.
- Confirm the hero's range input and visible endpoint controls work without dragging. At desktop width, verify Explore follows all six chapters; at mobile width its sticky desktop canvas is absent and chapter art remains visible.
- Disable WebGL or force context creation to fail. The SVG pear and Explore illustration should remain available; confirm context loss returns to fallback artwork.
- Open each Plan Lab fixture and its share link. Rerun each scenario and compare its result. Confirm no Lab action changes My Kitchen.
- Seed a fresh browser profile with representative `still-good:kitchen:v1` data before opening `/kitchen`. Check that item, outcome and saved-action records remain intact. Separately test malformed JSON and an unknown version: export a recovery copy, cancel replacement, and confirm the stored bytes remain unchanged.
- In My Kitchen, test inventory creation/edit/use/discard, unknown quantities, counted and weight units, JSON export, saveable actions and weekly reflection. Cancel a destructive action and press Escape; neither should change data. Confirming clear-data should leave the motion preference alone. Test unavailable storage and verify a usable session-only notice.
- Open every public citation destination used by the site and confirm the USDA date-label source is clearly U.S.-specific.

These are manual checks, not claims that every browser or device has passed. Record observed results separately; do not infer performance scores or usability outcomes.
