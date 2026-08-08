# MAHA — Middle Age Health Action UI Design Contract

Status: current teammate-facing visual and interaction authority

Last updated: 2026-08-08

## Purpose and authority

This file controls MAHA styling, layout, reusable presentation patterns, interaction states,
responsive behaviour, and accessibility. It does not control product rules, API contracts, or
evidence activation.

| Concern | Controlling source |
| --- | --- |
| Product scope, journey, claims, savings, and goal behaviour | `PRODUCT.md` |
| System structure, interfaces, persistence, and security | `ARCHITECTURE.md` |
| Evidence licences, activation, and snapshots | `backend/datasets/README.md` |
| Global tokens, base type, focus, and reduced motion | `frontend/src/index.scss` |
| Layout, components, responsive rules, and states | `frontend/src/App.scss` |
| Shared shell and presentation components | `frontend/src/components/` |
| Screen composition | `frontend/src/features/` |
| English interface copy | `frontend/src/content/en.ts` |

The approved rationale is recorded in
`docs/superpowers/specs/2026-08-08-maha-simplification-design.md`.

## Brand

The primary brand is **MAHA**. Its expanded name is **Middle Age Health Action**. The header presents
both names together; page metadata and the first formal reference use
**MAHA — Middle Age Health Action**.

MAHA is calm, practical, and educational. It must not resemble a clinical risk dashboard, a
gamified challenge, or a financial-investment product. Hierarchy comes from spacing, type, quiet
borders, and a single accent colour.

## Colour system

| Token | Value | Role |
| --- | --- | --- |
| `--brand` | `#99CC33` | Brand mark, progress, selection indicators, and restrained highlights |
| `--ink` | `#003333` | Headings, primary text, primary actions, focus, and strong structure |
| `--ink-soft` | `#214B49` | Secondary strong text |
| `--muted` | `#526766` | Supporting copy without status meaning |
| `--canvas` | `#F7F9F3` | Solid page background |
| `--paper` | `#FFFFFF` | Forms, cards, panels, and reading surfaces |
| `--brand-soft` | `#EEF6DC` | Selected and saved states that need a quiet highlight |
| `--line` | `rgba(0, 51, 51, 0.18)` | Standard structural border |
| `--line-light` | `rgba(0, 51, 51, 0.10)` | Subtle nested-row border |

Dark Green text is used on Martian Green. White text is used on Dark Green. Warning, error, and
success tokens are reserved for status. Every status also uses text, labels, borders, or semantic
markup; colour alone never carries meaning.

Do not add gradients, coral or competing accents, decorative colour fields, or hard offset shadows.

## Typography and spacing

The interface uses one Inter-first system sans-serif stack. Do not add a web-font dependency or a
second type family.

- Supported weights are `400`, `600`, `700`, and `800`.
- General and narrow `h1` sizes are capped at `clamp(2rem, 6vw, 3.5rem)`.
- Headings remain sentence case. Uppercase is limited to compact orientation labels.
- Body and explanatory copy prioritise reading comfort over display impact.

The shared spacing scale is `4`, `8`, `12`, `16`, `24`, `32`, and `48px`, exposed as
`--space-1` through `--space-7`. New component spacing must reuse this scale. Controls use
`--radius-control` (`8px`), containers use `--radius-container` (`12px`), and a full pill radius is
reserved for progress tracks.

## Layout

- The document supports a `320px` minimum width.
- Shell content is centred at a maximum width of `1180px`.
- Default shell gutters are `16px`; they become `32px` from `640px`.
- Reading-focused screens use a `760px` maximum width.
- Forms and content grids begin as one column.
- Supported two-column regions appear from `640px`; context and savings split from `900px`.
- Welcome value cards become three columns from `900px`.
- The welcome hero remains a single, content-led column at every width.
- Page-level horizontal overflow is prohibited. The savings table contains its own overflow when
  necessary.

Evidence sources, limitations, financial exclusions, and user-actionable population-context errors
stay in or directly beside the content region they qualify. Internal source-readiness reasons do not
appear in the public journey.

## Component treatments

### Shell and progress

The header shows the Dark Green MAHA mark with Martian Green lettering, the compact expanded name,
and optional audience metadata. Progress uses a quiet track with a Martian Green fill. The shell
keeps the current five-step text and accessible progressbar values.

### Buttons

- Primary: Dark Green surface, white text, Dark Green border, `48px` minimum height.
- Secondary: paper surface, Dark Green text and border, `48px` minimum height.
- Hover: a colour change only; no translation or shadow growth.
- Back/text action: transparent surface with a restrained Martian Green underline.
- Disabled: remains identifiable through reduced opacity and native disabled behaviour.

### Fields and forms

Inputs and selects use a paper surface, one-pixel quiet border, `8px` radius, and at least `48px`
height. Assessment fields do not show explanatory helper paragraphs; validation errors appear when
needed and remain programmatically connected. Invalid fields use the semantic error family and the
first invalid assessment field receives focus.

### Panels, cards, and choices

The shared container treatment is paper, a one-pixel quiet border, and `12px` radius. Selected
choices use `--brand-soft`, a Dark Green border, and the existing radio indicator. Cards must not
gain screen-local shadows, accent colours, or decorative rotations.

### Evidence and financial states

Population context, lifestyle observations, savings results, and goals remain separate labelled
regions. Warning, error, success, positive-savings, break-even, and additional-investment states
preserve their text labels and semantic treatment. Missing evidence produces no health claim and no
public operational-readiness panel; it must never look like a healthy or zero-risk outcome.

Source attribution appears only beside the health or population content it supports. Use the
compact pattern `Data source: Publisher · Licence · View source`. Candidate sources, runtime
registry states, and API diagnostics do not appear in the public journey.

Step 3 uses the plain heading **Your health context** and states that results are general
information, not a diagnosis. Associated conditions appear as a compact labelled list inside the
supported lifestyle observation. A matched Malaysia statistic uses its own numbered, full-width
region and card so it cannot be mistaken for a personal result. Its population label, source, year,
and limitation remain visible together.

When no supported lifestyle interpretation is available, show **No lifestyle results available**
and explain that approved evidence is not yet sufficient. Do not show registry or checksum details.
Step 4 presents **Make a quit plan** through the existing radio-choice pattern; the health action and
tobacco-products savings choice remain separate labelled controls.

## Interaction and accessibility

- Preserve semantic landmarks, heading order, field labels, descriptions, alerts, and status
  regions.
- Move focus to the active screen heading after a journey transition.
- Use the visible Dark Green `:focus-visible` outline with sufficient offset.
- Maintain `44px` minimum back/text targets and `48px` primary controls.
- Keep native keyboard operation for buttons, details, fields, and radio choices.
- Respect `prefers-reduced-motion`; screen transitions are non-essential.
- Do not communicate selection, validation, availability, or savings meaning by colour alone.

## Responsive review

Review at `320px`, `390px`, and desktop width. At `460px` and below, optional audience metadata
hides, primary screen actions become full width, panel padding tightens, and the savings table uses
its compact layout. At larger widths, additional columns must not detach qualifiers from their
results or change the five-screen reading order.

## Change rules

When changing presentation:

1. update the shared token or semantic component rule before adding a screen-local variant;
2. preserve the product separation and claims defined in `PRODUCT.md`;
3. remove selectors only after confirming no current markup uses them;
4. update this contract when an intended visual or interaction rule changes; and
5. run the frontend tests, typecheck, build, and browser checks in `localtesting.md`, then record
   dated evidence in `docs/verification/`.
