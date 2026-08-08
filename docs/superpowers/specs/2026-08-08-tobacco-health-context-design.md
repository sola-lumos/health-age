# Tobacco Health Context Design

Date: 2026-08-08

Status: approved and implemented; see `docs/verification/2026-08-08-tobacco-health-context.md`

Scope: the first evidence-supported lifestyle interpretation in MAHA. This design covers current tobacco use only. It does not introduce a general disease-matching engine or change the five-screen journey.

## 1. Purpose

Make the assessment useful when a user reports current tobacco use by connecting that answer to:

1. a short evidence-supported explanation of tobacco harm;
2. a small list of associated conditions;
3. one relevant WHO population estimate for Malaysia; and
4. one practical first action.

The result remains educational. It is not a diagnosis, a personal disease probability, a health score, or a ranking of the user's risks.

## 2. Approved product decisions

### 2.1 Trigger

- `current` tobacco use enables the tobacco result when all required tobacco evidence is valid.
- `former` and `never` do not produce a tobacco lifestyle observation, matched disease statistic, or quit action.
- The rule uses only the answer already collected. It adds no clinical or demographic input.

### 2.2 Result content

The tobacco result contains:

- title: **Current tobacco use**;
- explanation: **You said you currently use tobacco. Tobacco can harm the heart, lungs and blood vessels, and can cause cancer.**;
- associated conditions: **Heart disease, stroke, lung disease and cancer.**;
- one separate matched statistic for ischaemic heart disease in Malaysia; and
- one action: **Make a quit plan**.

The associated conditions are an explanatory list, not four diagnoses and not four calculated risks. The first release displays one matched disease statistic, not a statistic for every condition.

### 2.3 Matched Malaysia statistic

The statistic is based on the WHO Global Health Estimates 2021 country workbook, all ages and both sexes:

- cause: ischaemic heart disease;
- geography: Malaysia;
- year: 2021;
- source value: `41.505511568815798` thousand estimated deaths;
- display value: **about 41,500 deaths**.

User-facing copy:

- title: **Heart disease in Malaysia**;
- statement: **WHO estimated about 41,500 deaths from ischaemic heart disease in Malaysia in 2021.**;
- limitation: **This is a population estimate. It does not predict your health.**

The application must say “WHO estimated” and must not present the value as a DOSM count. It must not imply that all of these deaths were caused by tobacco or that the user's tobacco use predicts this outcome.

### 2.4 First action

- title: **Make a quit plan**;
- statement: **Choose a quit date, prepare for triggers and ask someone you trust or a quit-support service for help.**

This action is practical guidance, not a treatment plan. The application does not recommend medication, dosage, or a specific clinical service in this release.

## 3. User journey and copy

### Screen 3 - Health context

Replace technical or abstract wording with:

- heading: **Your health context**;
- introduction: **See what your answers mean. These results are general information, not a diagnosis.**

Keep the existing general Malaysian mortality context separate from the tobacco result.

When current tobacco use and all required sources are valid, show these sections in order:

1. the tobacco lifestyle observation;
2. its associated conditions;
3. the separate WHO estimate for ischaemic heart disease in Malaysia; and
4. source attribution beside each supported statement.

The population estimate must use a separate card and visual label. It is context matched to the tobacco observation, not a calculated consequence of the user's answer.

When no lifestyle result is available, show:

- title: **No lifestyle results available**;
- statement: **We do not have enough approved evidence to interpret your answers yet.**

Do not show source-registry status, checksums, internal feature names, or error codes.

### Screen 4 - Choose action

When the tobacco result is enabled, show **Make a quit plan** as an available first action with the approved statement above. Preserve the existing separate direct-savings choice for tobacco products.

The health action and savings behaviour remain separate concepts. Choosing a quit plan does not calculate savings, and calculating tobacco spending does not create a health claim.

## 4. Evidence sources

### 4.1 Tobacco harm

- source: World Health Organization, *Tobacco is deadly in any form*;
- reference: `WHO/NMH/PND/19.1`;
- publication year: 2019;
- official direct PDF: `https://iris.who.int/bitstream/handle/10665/324846/WHO-NMH-PND-19.1-eng.pdf`;
- licence: CC BY-NC-SA 3.0 IGO.

This source supports the association with heart disease, stroke, lung disease, and cancer. The implementation uses only the short approved summary above and does not expose comparative risk figures from the document.

### 4.2 Tobacco cessation action

- source: World Health Organization, *WHO clinical treatment guideline for tobacco cessation in adults*;
- publication date: 2024-07-02;
- ISBN: `978-92-4-009643-1`;
- official direct PDF: `https://iris.who.int/bitstream/handle/10665/377825/9789240096431-eng.pdf?sequence=4`;
- licence: CC BY-NC-SA 3.0 IGO.

This source supports offering behavioural help for quitting. MAHA converts that evidence into the limited, non-clinical **Make a quit plan** action.

### 4.3 Malaysia ischaemic-heart-disease estimate

- source: World Health Organization, *Global Health Estimates 2021: Deaths by Cause, Age, Sex, by Country and by Region, 2000-2021*;
- publication year: 2024;
- data year: 2021;
- official page: `https://www.who.int/data/gho/data/themes/mortality-and-global-health-estimates/ghe-leading-causes-of-death`;
- official direct workbook: `https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates/ghe2021_deaths_bycountry_2021.xlsx?sfvrsn=91763f5c_5`;
- licence: the mentor-approved WHO CC BY-NC-SA 3.0 IGO source set already recorded in `backend/datasets/sources.json`.

The controlled snapshot must retain enough provenance to reproduce the source cell: `All ages`, `Persons`, GHE code `1130`, `Ischaemic heart disease`, country `MYS`.

## 5. Source activation and failure behaviour

The implementation must commit exact official downloads under `backend/datasets/raw/`, register retrieval dates and SHA-256 values, and validate the expected file type and required content before enabling a result.

The tobacco feature has two independently gated output groups:

1. **Tobacco observation and action bundle** — requires both the tobacco-harm snapshot and cessation-guideline snapshot. If either source is missing, unapproved, corrupt, incompatible, path-unsafe, or checksum-mismatched, omit the tobacco observation and quit action.
2. **Matched WHO estimate** — requires the valid GHE snapshot and is shown only when the tobacco observation is enabled. If only the GHE source fails, keep the tobacco observation and quit action but omit the statistic.

No invalid evidence state may produce fallback copy, a zero value, a healthy result, or an internal diagnostic in the public response.

PDF guidance snapshots are allowed for provenance-backed fixed rules. Their validation must include the PDF signature and exact registered checksum. The GHE workbook validation must confirm the expected sheet, dimensions, cause code, Malaysia column, and numeric value before returning the statistic.

## 6. Backend design

Add a small, explicit `tobacco_evidence` service. Do not build a generic rules engine and do not use an LLM or external runtime call.

Responsibilities:

- evaluate the exact `tobacco_use == current` trigger;
- ask the source registry for the required verified snapshots;
- return the fixed tobacco observation and associated conditions only when the evidence bundle is active;
- extract the Malaysia 2021 ischaemic-heart-disease estimate from the verified GHE snapshot;
- return the quit-plan recommendation only when its evidence bundle is active; and
- attach only the public source identifiers required for visible attribution.

API changes:

- extend the lifestyle observation DTO with `associated_conditions: string[]`;
- add `population_statistics: PopulationStatistic[]` to the assessment response;
- each population statistic includes an identifier, title, statement, geography, year, display value, unit, source identifiers, and limitation;
- reuse the existing recommendation DTO for **Make a quit plan**; and
- keep internal evidence failures out of the public DTO.

The service returns immutable domain results. HTTP formatting remains in the route adapter. Evidence-backed titles and statements remain in the backend result because they are part of the source-controlled rule; screen headings, labels, empty states, and other presentation copy remain in the frontend content catalogue.

## 7. Frontend design

- Update Step 3 to use the simpler approved heading, introduction, and empty state.
- Render `associated_conditions` as a short labelled sentence or compact list under the tobacco observation.
- Render `population_statistics` in a distinct population-context card below the observation.
- Show source references beside the exact content each source supports.
- Update Step 4 to present **Make a quit plan** using the existing action-selection interaction.
- Keep all new and revised presentation wording in `frontend/src/content/en.ts`; render evidence-backed result wording from the API without maintaining a duplicate frontend copy.
- Preserve keyboard operation, visible focus, semantic headings, responsive layout, and 44 by 44 CSS-pixel action targets.

## 8. Test and acceptance seams

### Backend

- Current tobacco use with valid sources returns one tobacco observation, four associated-condition labels, one matched WHO estimate, and one quit-plan recommendation.
- Former and never tobacco use return none of those tobacco-specific outputs.
- A bad tobacco-harm checksum omits the observation, matched statistic, and action.
- A bad cessation-guideline checksum omits the observation, matched statistic, and action.
- A bad GHE checksum omits only the matched statistic.
- An incompatible PDF identifier or GHE workbook schema fails closed.
- The public API never returns registry diagnostics or personal-risk language.
- The GHE extraction test asserts the source value and the rounded display value.

### Frontend

- Step 3 renders the simple heading and explanatory copy.
- Current tobacco use renders the observation, associated conditions, separate WHO estimate, limitation, and source links.
- The no-result state uses the approved simple wording.
- Step 4 renders and allows selection of **Make a quit plan**.
- Existing separation between health action and savings behaviour remains visible.

### Integrated browser review

Complete the five-screen journey for current, former, and never tobacco answers. Confirm that current tobacco produces useful evidence and an action, while former and never do not receive an incorrect current-use result. Repeat with the GHE statistic intentionally unavailable and confirm the rest of the tobacco path still works.

## 9. Explicitly out of scope

- Personal disease probability, diagnosis, health score, or risk ranking.
- Claiming tobacco caused the WHO Malaysia death estimate.
- Statistics for stroke, lung disease, or cancer in this first release.
- Former-user guidance or relapse-prevention guidance.
- A configurable disease ontology, generic rule engine, AI-generated recommendations, or external runtime evidence calls.
- Medication advice, dosage, provider selection, or clinical referral workflow.
- Changes to alcohol, physical activity, diet, or sugary-drink health rules.

## 10. Implementation gate

After written approval of this specification, create a file-level implementation plan. Implementation must then proceed test-first, update the controlling product, architecture, design, and dataset documents in the same change, and pass the full backend, frontend, and browser verification defined by the repository.
