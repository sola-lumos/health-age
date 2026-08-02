# Middle-Age Health Action UI Design Contract

Status: current teammate-facing visual and interaction authority

Last updated: 2026-08-02

## Purpose and Authority

This file controls UI styling, layout, reusable presentation patterns, interaction states, responsive behaviour, and accessibility. It does not control product claims, business rules, system architecture, or evidence activation.

| Concern | Controlling source |
|---|---|
| Product scope, journey, terminology, claims, savings, and goal behaviour | `PRODUCT.md` |
| System structure, module interfaces, persistence, and security controls | `ARCHITECTURE.md` |
| Evidence licences, activation, and snapshot governance | `backend/datasets/README.md` |
| Global colour properties, base type stack, focus, and reduced motion | `frontend/src/index.css` |
| Layout, component classes, responsive behaviour, and visual states | `frontend/src/App.css` |
| Shared shell, field, and evidence presentation | `frontend/src/components/` |
| Screen-specific composition | `frontend/src/features/` |
| English interface copy | `frontend/src/content/en.ts` |
| Setup and verification commands | `localtesting.md` |

The CSS currently uses one flat colour custom-property set containing both palette names and semantic state names. It does not yet implement separate primitive, semantic, and component token layers. Do not document or use a spacing, typography, radius, duration, or component token unless it has first been implemented in the shared CSS.

## Overview

Middle-Age Health Action uses an energetic editorial style to make a short health-awareness journey feel practical rather than clinical. Warm cream and translucent white surfaces carry the content; dark olive supplies nearly all text and structural borders; coral marks the primary path; lime marks context, secondary actions, and selected states. The result is deliberately high-contrast, direct, and slightly playful without using points, badges, or game mechanics.

Typography supplies the second part of the identity. The interface uses an Inter-first system sans stack, very large tightly tracked headings, compact body copy, and small uppercase labels with heavy weights and wide tracking. There is no secondary display or monospace family. Hierarchy comes from scale, weight, spacing, borders, and position.

Most surfaces are flat and square. Supporting cards use one-pixel borders. Primary actions, selected choices, and the desktop hero decoration pair two-pixel borders with hard olive offset shadows; key results use strong borders without shadows. Pills are limited to compact metadata and the progress track. Evidence, limitations, unavailable states, and financial exclusions remain visually adjacent to the information they qualify.

**Key Characteristics:**

- Coral `--coral` is the primary-action colour; lime `--lime` and `--lime-soft` support context, secondary actions, and selected choices.
- Dark olive `--ink` carries primary text, strong borders, focus outlines, and hard shadows.
- Warm cream canvas, translucent white panels, and light olive borders keep the interface approachable without looking like a financial dashboard.
- Large sentence-case headings contrast with compact uppercase eyebrow, kicker, progress, and separation labels.
- Cards, buttons, and inputs are square by default; full pills are reserved for the audience label and progress track.
- Population context, lifestyle observations, actions, savings, and goals remain visually separate.
- Source, method, limitation, and unavailable information stay next to the result they qualify.

## Colors

### Brand & Accent

- **Dark Olive** (`--ink` — `#24350e`): Primary text, strong borders, focus outlines, section markers, table headers, and every hard shadow.
- **Soft Olive** (`--ink-soft` — `#425527`): Secondary dark text, currently used by compact audience metadata.
- **Lime** (`--lime` — `#c9f04b`): Secondary actions, the brand mark, text selection, the desktop hero block, and selected-choice indicators.
- **Lime Soft** (`--lime-soft` — `#edf5d7`): Population context, selected choices, source runtime-status labels, saved-goal surfaces, and default non-negative savings results, including break-even.
- **Coral** (`--coral` — `#ff734d`): Primary actions, progress, output-separation labels, emphasis rules, and the left edge of lifestyle flag cards.
- **Coral Dark** (`--coral-dark` — `#b43f20`): High-emphasis official-source links on light surfaces.

### Surface & Border

- **Cream** (`--cream` — `#fffef8`): Fatal-error surface. The page gradient uses the same hex value as an untokenized literal.
- **Paper** (`--paper` — `#ffffff`): Reserved white-surface token. Current component rules still use `white` and translucent white values directly.
- **Canvas Base** (untokenized `#f5f7ed`): Root fallback background.
- **Structural Line** (`--line` — `#b9c59f`): Standard card, panel, form, input, result-row, and choice borders.
- **Light Structural Line** (`--line-light` — `#dce4c9`): Subtle source-list row borders.
- **Progress Track** (untokenized `#dde6c8`): Muted track behind the coral progress fill.

The body canvas is a fixed two-layer background:

```css
radial-gradient(circle at 94% 2%, rgba(201, 240, 75, 0.46), transparent 24rem),
linear-gradient(155deg, #fffef8 0%, #f0f4e4 58%, #e4edcf 100%)
```

Use this treatment only for the page canvas. Feature modules must not reproduce or locally modify it.

### Text

- **Primary Text** (`--ink`): Headings, labels, control text, result values, and structural emphasis.
- **Secondary Text** (`--muted` — `#53613e`): Introductions, hints, limitations, supporting paragraphs, footer copy, and secondary values.
- **Secondary Strong Text** (`--ink-soft`): Compact metadata that needs more contrast than muted copy but less emphasis than primary text.
- **On Dark** (untokenized `white`): Text on dark olive section markers and result-table headers.
- **Coral Surface Text** (untokenized `#3e2219` and `#32160e`): Dark text used on coral cards and coral separation labels.

### Semantic

- **Warning Surface** (`--amber` — `#fff0c3`): Evidence-result unavailable notices, caution states, and additional-investment results.
- **Warning Border** (`--amber-line` — `#b9751b`): Strong outline for warning notices.
- **Error** (`--error` — `#8d2518`): Invalid fields, error copy, failed operations, and error borders.
- **Error Surface** (`--error-soft` — `#fff0ed`): Invalid input and error-message backgrounds.
- **Success Surface** (`--success` — `#e0f2ba`): Successful local-goal persistence confirmation.

Semantic states always include text, labels, borders, or native status semantics. Colour alone must never communicate whether a result is unavailable, invalid, saved, break-even, or an additional investment.

## Typography

### Font Family

The interface uses one shared stack:

```css
Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
```

Inter is requested but is not bundled through `@font-face`; the operating system fallback is used when Inter is unavailable. Controls inherit the same stack. There is no implemented secondary type family.

### Hierarchy

| Role or selector | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---:|---:|---:|---|
| General `h1` | `clamp(2.35rem, 7vw, 5.7rem)` | Not explicitly declared | `0.96` | `-0.055em` | Welcome and wide-screen primary headings. |
| Narrow or savings `h1` | `clamp(2.35rem, 6vw, 4.5rem)` | Inherits heading weight | `0.96` | `-0.055em` | Assessment, action, and savings screens. |
| `h2` | `clamp(1.35rem, 3vw, 2rem)` | Not explicitly declared | `1.1` | `-0.035em` | Major content regions and panels. |
| `h3` | `1.05rem` | Not explicitly declared | `1.25` | Not declared | Card and notice titles. |
| Body paragraph | Inherited root size | Inherited | `1.55` | Not declared | Default explanatory copy. |
| Hero or screen introduction | `1.04rem` | Inherited | `1.55` | Not declared | Lead copy beneath a screen heading. |
| Eyebrow, kicker, separation label | `0.72rem` | `900` | `1.55` on paragraph instances | `0.13em` | Uppercase screen and section orientation. |
| Progress label | `0.72rem` | `800` | Normal | `0.04em` | Step number and completion percentage. |
| Field label | `0.9rem` | `850` | Normal | Not declared | Form labels. |
| Field hint or error | `0.78rem` | Normal / `800` | `1.55` through the paragraph rule | Not declared | Supporting and invalid-field copy. |
| Context value | `clamp(2rem, 7vw, 4rem)` | `950` | `1.55` through the paragraph rule | `-0.055em` | Population-context figure. |
| Hero number | `clamp(2.1rem, 4vw, 4rem)` | Inherited | Normal | `-0.06em` | Desktop-only editorial hero statistic. |
| Result-table copy | `0.76rem` | Normal / `800` header | Normal | Not declared | Savings projection table. |

The shared CSS also uses weights `500`, `750`, `800`, `850`, `900`, and `950`. `font-synthesis: none` disables synthetic faces, so the selected system font may resolve an unavailable weight to its nearest available face.

### Principles

- **Scale creates the editorial voice.** Use the existing `h1`, `h2`, and value styles rather than creating screen-local heading sizes.
- **Headings stay sentence-case.** Uppercase is reserved for compact orientation labels, progress copy, and selected metadata.
- **Heavy weights label actions and structure.** Buttons, field labels, legends, summary controls, and small markers use `800–950`; explanatory paragraphs remain at normal weight.
- **Tight tracking belongs to large display values.** Uppercase labels use positive tracking; body copy does not.
- **One family keeps the prototype simple.** Do not introduce a second display or monospace face without a deliberate visual-system decision.

## Layout

### Spacing & Rhythm

There is no implemented spacing token scale. Shared CSS uses direct pixel values. Reuse the existing component and layout classes before introducing a new spacing value.

| Area | Implemented spacing |
|---|---|
| Shared shell gutters | `16px` per side by default; `32px` per side from `640px`. |
| Header | `16px` internal gap; `76px` minimum height. |
| Main content | `28px 0 72px` padding. |
| Footer | `8px 24px` gap; `24px 0 32px` padding. |
| Screen introduction | `18px 0 32px` margin. |
| Screen actions | `14px` gap; `30px` top margin. |
| Form and fieldset | `22px` form gap; `18px` fieldset gap; `22px` fieldset padding. |
| Supporting cards and notices | Usually `18px` padding. |
| Primary panels | Usually `22px` padding; `17px` at `460px` and below. |
| Active-goal preview | `20px` gap; `22px` top margin; `24px` padding. |
| Context and savings grids | `26px` or `18px` gap; `34px` top margin. |
| Welcome hero | `44px 0 42px`; `70px 0 56px` from `900px`. |

Spacing should create a clear sequence: eyebrow, heading, short introduction, labelled content regions, then actions. Evidence and limitation copy remains inside or directly below the content region it qualifies.

### Grid & Container

- **Minimum document width**: `320px`.
- **Shared shell maximum**: `1180px`, centred.
- **Default shell width**: `min(1180px, calc(100% - 32px))`.
- **Shell width from 640px**: `min(1180px, calc(100% - 64px))`.
- **Narrow screen maximum**: `760px`.
- **General heading maximum**: `900px`; narrow and savings heading maximum: `720px`.
- **Introduction maximum**: `700px`.
- **Default layout**: one column.
- **Two-column layout from 640px**: form fields, compact choices, unavailable cards, and the goal panel.
- **Wide layout from 900px**: context and savings split into two columns; welcome value cards become three columns; the editorial hero becomes a split layout.

### Whitespace Philosophy

The interface uses flat surfaces and borders, so spacing must do most of the grouping. Headings and introductions stay close; content regions gain a larger top gap; action rows sit after the complete content block. Dense financial data stays inside its own bordered result surface. Avoid adding decorative whitespace that separates evidence or limitations from their result.

### Responsive Strategy

#### Review widths and breakpoints

| Name | Width | Key Changes |
|---|---:|---|
| Minimum canvas | `320px` | Supported minimum document width. |
| Standard mobile review | `390px` | Review target, not a CSS breakpoint. |
| Compact | `≤460px` | Hide audience pill; make screen actions full width; reduce panel padding; compact savings-result columns and type. |
| Medium | `≥640px` | Increase shell gutters; introduce supported two-column grids; split goal panel; align source rows into columns. |
| Wide | `≥900px` | Show the editorial hero block; use three welcome cards; split context and savings layouts. |

#### Touch targets and overflow

- Back and text buttons have a `44px` minimum height.
- Primary and secondary buttons, inputs, and selects have a `48px` minimum height.
- Method disclosure summaries have a `52px` minimum height.
- Choice cards have a `60px` minimum height.
- Page-level horizontal overflow is not allowed.
- The savings table uses a contained `450px` minimum row width on larger screens and switches to compact columns at `460px` and below.

#### Collapsing strategy

- Header metadata hides at compact widths; the product identity remains visible.
- Primary, secondary, and screen-action controls become full width at compact widths.
- Multi-column forms and content grids collapse to one column below their defined breakpoint.
- The desktop hero decoration is hidden below `900px`; the primary content never depends on it.
- The savings table compacts its columns and font size instead of causing page overflow.

## Elevation & Depth

The interface uses borders and hard offset shadows instead of soft floating cards.

| Level | Treatment | Use |
|---|---|---|
| Flat surface | No shadow; white, cream, lime-soft, amber, or error-soft fill. | Standard panels, forms, notices, and result surfaces. |
| Hairline structure | `1px` solid `--line` or `--line-light`. | Supporting cards, fieldsets, source rows, panels, and table rows. |
| Strong structure | `2px` solid `--ink`, `--line`, `--amber-line`, or `--error`. | Buttons, inputs, choices, key results, warnings, and errors. |
| Small hard offset | `4px 4px 0 var(--ink)`. | Brand mark. |
| Standard hard offset | `5px 5px 0 var(--ink)`. | Primary button and selected choice. |
| Hover hard offset | `7px 7px 0 var(--ink)` with `translate(-2px, -2px)`. | Primary and secondary button hover. |
| Large hard offset | `10px 10px 0 var(--ink)`. | Desktop hero decoration and fatal-error frame. |

`--shadow` is defined as `0 18px 50px rgba(36, 53, 14, 0.12)` but is not used by any current component. Do not treat it as an established elevation level until it has an approved component role.

### Decorative Depth

- The canvas gradient supplies atmosphere without becoming a component fill.
- The desktop hero number rotates `2deg` and uses a large hard shadow as the main editorial decoration.
- Selected choices gain both a lime-soft surface and a hard offset shadow.
- Error, unavailable, and additional-investment states use surface and border changes, not elevation.
- There is no current illustration, icon-set, photography, glass, or soft-shadow system.

## Shapes

### Border Geometry

| Shape | Value | Use |
|---|---:|---|
| Square | `0px` or no declared radius | Buttons, cards, panels, fieldsets, inputs, selects, notices, result surfaces, and tables. |
| Full pill | `999px` | Audience metadata and the progress track only. |
| Circle | `50%` | Choice indicator only. |

Square geometry is the default. Do not round every surface into a generic SaaS card. A pill or circle needs a compact status, progress, or selection role.

### Structural Rules

- One-pixel borders group supporting content.
- Two-pixel borders mark controls, selections, results, and semantic states.
- Four-, six-, and seven-pixel edge rules may identify method, lifestyle-flag, or goal regions.
- Dashed borders are reserved for the pre-calculation empty result.
- Strong border and shadow treatments should not be applied to every card in the same viewport.

## Components

### Buttons

**`.primary-button`** — the dominant next action.

- Coral background, dark olive text and border, `48px` minimum height, `12px 18px` padding, `900` weight, and `5px` hard offset shadow. Hover translates up-left and expands the shadow to `7px`; disabled opacity is `0.48`.

**`.secondary-button`** — a supporting action with equal physical prominence but lower visual priority.

- Lime background, dark olive text and border, the same size and hover movement as the primary button, and no default shadow.

**`.back-button` / `.text-button`** — low-emphasis navigation or inline action.

- Transparent surface, `44px` minimum height, heavy dark text, and a `3px` coral underline with a `5px` offset.

**`.full-button`** — width modifier for constrained panels and compact screens.

- Sets the control width to `100%`; it does not redefine colour, typography, or state behaviour.

### Fields & Forms

**`Field` / `.field`** — shared labelled-field anatomy.

- Visible label, optional hint, optional alert message, and stable hint/error IDs. Callers must use `describedBy()` and supply `aria-invalid` on the actual control. Labels use `0.9rem / 850`; hints and errors use `0.78rem`.

**`.field input` / `.field select`** — default data-entry controls.

- Full width, `48px` minimum height, `10px 12px` padding, square corners, white background, and a `2px --line` border. Focus changes the border to `--ink` while the global focus outline remains visible.

**`.field-error`** — invalid field variant.

- Error border and error-soft background on the control; the message appears below in `--error` with `role="alert"` supplied by `Field`.

**`fieldset` / `legend`** — grouped assessment inputs.

- Translucent white surface, `1px --line` border, `22px` padding, `18px` internal gap, and a heavy `1.15rem` legend.

**`.money-input`** — RM amount input group.

- Fixed `48px` prefix column on lime-soft followed by the shared square input. Prefix and input read as one bordered control.

### Cards & Containers

**`.value-card`** — welcome value proposition card.

- Translucent white surface, `1px --line` border, `22px` padding, and `180px` minimum height. `.coral-card` promotes one card with a coral fill and strong border.

**`.notice` / `.neutral-card` / `.context-card`** — shared supporting surface.

- White background, `1px --line` border, `18px` padding, and muted explanatory copy.

**`.notice-warning`** — evidence-unavailable or caution surface.

- Amber background and `2px --amber-line` border. Always pair the colour with an explicit reason.

**`.notice-error`** — operation or service failure surface.

- Error-soft background, `2px --error` border, and error-coloured text. Error usages supply alert semantics.

**`.notice-inline`** — inline source-registry failure status.

- Error-coloured heavy text used inside the method panel when source information cannot be loaded. It is not an amber evidence-result card.

**`.population-card`** — primary population-context surface.

- Lime-soft background, `2px --ink` border, `220px` minimum height, large context value, method description, limitation, and evidence reference.

**`.choice-card`** — selectable recommendation or savings behaviour.

- Native radio inside a clickable label, `60px` minimum height, white background, `2px --line` border, and `18px` padding. Hover strengthens the border; selected state adds lime-soft, a hard offset shadow, and a visible circular indicator.

**`.calculator-panel` / `.results-panel` / `.goal-panel` / `.existing-goal`** — savings and goal work surfaces.

- Translucent white background, `1px --line` border, and `22px` padding. The goal panel adds a `7px` coral top rule; the existing goal uses lime-soft and a strong border.

### Navigation & Progress

**`AppShell`** — the only journey shell.

- Owns the header, product identity, audience metadata, five-step progress, optional Back control, main region, and limitation footer. It is not a route menu or dashboard navigation system. The current visible brand anchor targets `#main-content`, has the accessible name “Skip to content”, and is not home navigation.

**`.site-header`** — compact product header.

- `76px` minimum height, single bottom divider, brand at left, and audience metadata at right. Audience metadata hides at compact widths.

**`.progress-track`** — journey completion indicator.

- `6px` high muted pill track with a coral fill. `AppShell` supplies the step text, percentage, `role="progressbar"`, and current/minimum/maximum values.

**`.screen-actions`** — screen-level action row.

- Wrapping flex row with `14px` gaps and `30px` top margin; children become full width at compact widths.

### Evidence & Method

**`.method-panel`** — expandable method and source disclosure.

- Native `details` surface with a `52px` minimum summary, light border, translucent white background, source rows, runtime status, official links, and service version.

**`SourceReferences` / `.source-reference`** — result-level evidence attribution.

- Compact “Evidence source(s)” paragraph that resolves source IDs to official landing-page links and falls back to the source ID when no page is available.

**`.method-description` / `.limitation`** — adjacent interpretation guardrails.

- Method uses a `4px` dark olive left rule; limitation uses a top divider. Both remain inside the result context they qualify.

### Savings & Goal Feedback

**`.empty-result`** — pre-calculation state.

- `210px` minimum height, centred muted copy, and a `2px` dashed line border. It must not look like a zero-value result.

**`.savings-result`** — completed direct-spending projection.

- Strong dark border, lime-soft default surface, explicit textual result label, and an accessible table showing weekly, monthly, and annual gross, replacement, and net values.

**`.savings-result.additional_investment`** — negative-net variant.

- Amber surface with the same table and explicit “additional investment” wording; colour does not replace the label.

**`.active-goal-preview` / `.existing-goal`** — saved-goal summaries.

- Lime-soft surfaces with strong borders. The welcome preview stacks on mobile and aligns horizontally from `640px`.

**`.goal-focus`** — selected-action summary inside the goal form.

- `12px` padded lime-soft block with a compact uppercase label and strong selected-action text.

**`.save-message.success` / `.save-message.error`** — persistence feedback.

- Success uses `--success` with status semantics. Failure uses error-soft, an error border, and alert semantics while the current result remains visible.

**`.fatal-error`** — unrecoverable render-failure surface.

- Centred `680px` maximum frame with cream background, `3px --ink` border, `28px` padding, and `10px` hard shadow. It uses alert semantics and a separate coral reload button with a `48px` minimum height.

### Signature Components

**`.hero-number`** — desktop editorial accent.

- Lime block, `2px --ink` border, `10px` hard shadow, `2deg` rotation, and large tightly tracked value. Hidden below `900px`; never required to understand or complete the journey.

**`.section-number`** — compact content-region marker.

- `34px` square dark olive marker with white `0.72rem / 900` text.

**`.separation-label`** — compact section or panel boundary label.

- Coral surface, dark text, and uppercase tracked type. On the choice screen it reinforces the boundary between health actions and savings behaviours; on the savings screen it labels financial and result panels.

## Interaction & Accessibility

### Control States

| State | Implemented treatment |
|---|---|
| Default | Semantic surface, visible border, and text label appropriate to the component. |
| Hover | Buttons translate and gain a larger hard shadow; choices strengthen their border. |
| Focus visible | Global `3px --ink` outline with `3px` offset; choice labels receive the same outline when their native radio is focused. |
| Selected | Choice uses lime-soft, strong border, hard shadow, checked radio state, and circular indicator. |
| Disabled | Supported buttons use `0.48` opacity and a not-allowed cursor. |
| Invalid | Field uses error border, error-soft surface, adjacent error text, and `aria-invalid` where supplied. |
| Unavailable | Evidence-result cards use amber plus an explicit reason; source-registry failure inside the method panel uses inline error status. Neither is represented as zero or success. |
| Additional investment | Amber result surface plus explicit result label. |
| Saved | Success surface plus status message and saved-goal summary. |
| Storage failure | Error surface plus alert message; in-memory result remains visible. |

Loading is currently communicated with text and disabled controls. There is no spinner or skeleton component in the implemented system.

### Keyboard & Focus

- The complete journey must remain usable by keyboard.
- Screen changes move focus to the new screen heading.
- Keep the global `:focus-visible` outline and the choice-card focus treatment.
- Use native buttons, links, inputs, selects, radios, fieldsets, legends, details, and summary controls before creating custom interactions.

### Semantics & Announcements

- Preserve one `h1` per screen and a logical heading hierarchy.
- Preserve labels, `aria-describedby`, `aria-invalid`, progressbar values, alerts, status messages, live regions, and accessible result-table roles.
- Never use colour as the only state indicator.
- Keep evidence links descriptive and keyboard accessible.

### Motion & Contrast

- Screen entrance uses `260ms ease-out` with opacity and an `8px` upward transition.
- Progress width uses `240ms ease`.
- Button transform and shadow use `140ms ease`.
- `prefers-reduced-motion: reduce` disables smooth scrolling and collapses animation and transition durations to `0.01ms` with one iteration.
- Target WCAG 2.2 AA contrast and interaction behaviour.

## Copy & Evidence Presentation

- Put new or changed user-facing English copy in `frontend/src/content/en.ts`.
- Follow terminology and claim limits from `PRODUCT.md`.
- Keep source, method, data date, limitation, and unavailable reason next to the result they qualify.
- Disabled evidence must never resemble a zero value, a positive result, or a healthy assessment.
- Keep population context, lifestyle observations, recommendations, savings, and goals in separate labelled regions.
- Present the terminology and claim limits from `PRODUCT.md` without visually minimising their limitations or exclusions.

## Do's and Don'ts

### Do

- Use the shared CSS custom properties for every established colour role.
- Use coral for the dominant next action and lime for context, secondary actions, or selection.
- Reuse `AppShell`, `Field`, `SourceReferences`, shared button classes, and existing card and notice patterns.
- Keep headings large and sentence-case; reserve uppercase tracked type for compact labels.
- Use one-pixel borders for supporting surfaces and stronger borders or hard shadows only for meaningful emphasis.
- Keep evidence, limitations, exclusions, and unavailable reasons adjacent to the content they qualify.
- Review at `320px`, `390px`, `640px`, and `900px+` widths after reusable visual changes.
- Cover applicable default, hover, focus, selected, disabled, invalid, unavailable, empty, result, and persistence states.

### Don't

- Don't copy the canvas gradient or raw colour values into feature-specific styles.
- Don't invent spacing, typography, radius, duration, or component tokens that are not implemented in shared CSS.
- Don't round every card or button into a pill; square geometry is the default.
- Don't add soft floating-card shadows as a parallel elevation language.
- Don't create a second shell, progress indicator, field anatomy, or evidence-link pattern.
- Don't communicate invalid, unavailable, saved, break-even, or additional-investment states through colour alone.
- Don't add a breakpoint before the existing compact, medium, and wide behaviours have been shown insufficient.
- Don't separate a result from its method, source, limitation, or financial exclusions.

## UI Change Checklist

Before handoff, confirm that the change:

- preserves the visual roles and output separation defined here;
- uses shared custom properties and presentation modules;
- matches the established typography, container, breakpoint, border, shape, and shadow systems;
- covers every relevant control and journey state;
- works by keyboard with visible focus and correct screen-heading focus movement;
- preserves semantic elements, labels, alerts, status messages, progress values, live regions, and table roles;
- has no page-level overflow at the required review widths;
- respects reduced-motion preferences;
- places changed interface copy in the English catalogue; and
- passes the applicable frontend and browser checks in `localtesting.md`.

Record dated verification in `docs/verification/`, not here. Update this file only when an intended colour role, typography rule, layout rule, component treatment, interaction state, accessibility requirement, responsive behaviour, or reusable visual pattern changes.
