# Middle-Age Health Action UI Design Contract

Status: current teammate-facing visual and interaction authority

Last updated: 2026-08-02

## Purpose and authority

This file defines the product's visual language, screen composition, reusable presentation patterns, interaction states, responsive behaviour, and accessibility rules. Read it before changing styling, layout, shared UI modules, or user interaction behaviour.

Use the other current contracts for non-visual decisions:

- `PRODUCT.md` — audience, scope, journey, business rules, claims, and user-visible outcomes;
- `ARCHITECTURE.md` — system shape, module interfaces, persistence, security controls, and cross-tier changes;
- `backend/datasets/README.md` — evidence activation, licences, snapshots, and controlled dataset updates; and
- `localtesting.md` — setup, execution, and verification commands.

The approved dated specification at `docs/superpowers/specs/2026-08-02-middle-age-health-action-design.md` remains the requirements baseline, course mapping, and decision-rationale record.

Do not put product formulas, API contracts, dataset policy, test counts, temporary plans, or implementation diary entries in this file.

## Product character

The interface is an energetic editorial health-awareness tool. It should feel direct, optimistic, and practical without looking clinical, financial-institutional, or gamified.

Preserve these characteristics:

- large, compact headings and strong information hierarchy;
- uppercase eyebrow labels and numbered section markers;
- square or lightly rounded geometry with strong borders;
- restrained decoration and hard offset shadows for primary emphasis;
- one obvious primary action per screen; and
- visible separation between population context, lifestyle observations, actions, savings, and goals.

Financial motivation may be prominent, but source, method, limitation, and unavailable information must remain adjacent to the result they qualify.

## UI system authority

| Concern | Executable source |
| --- | --- |
| Global colour tokens, base typography, focus treatment, and reduced motion | `frontend/src/index.css` |
| Layout, responsive behaviour, reusable classes, and interaction states | `frontend/src/App.css` |
| Journey shell, header, progress, main region, and footer | `frontend/src/components/AppShell.tsx` |
| Labels, hints, validation messages, and accessible field relationships | `frontend/src/components/Field.tsx` |
| Evidence-link presentation | `frontend/src/components/SourceReferences.tsx` |
| English interface copy | `frontend/src/content/en.ts` |
| Screen-specific composition | `frontend/src/features/` |

This document defines semantic roles and invariants. Shared CSS and presentation modules are the executable implementation. Change shared tokens or modules instead of duplicating selector-level rules inside a feature.

## Visual language

### Colour roles

| Role | Existing token or pattern |
| --- | --- |
| Primary text and strong borders | `--ink` |
| Secondary text | `--ink-soft` and `--muted` |
| Canvas and surfaces | `--cream` and `--paper` |
| Context and secondary emphasis | `--lime` and `--lime-soft` |
| Primary action | `--coral` with dark text and a hard offset shadow |
| Evidence unavailable or caution | `--amber` and `--amber-line` |
| Validation error | `--error` and `--error-soft` |
| Positive confirmation | `--success` |
| Structural borders | `--line` and `--line-light` |

Do not hard-code a parallel palette in feature modules. A new colour requires a semantic role and a shared token before use.

### Typography and hierarchy

- Use the shared Inter-first system font stack from `frontend/src/index.css`.
- Keep one `h1` per screen and use the existing responsive heading scale.
- Use large compact headings, short introductions, and concise body copy.
- Use eyebrow, kicker, and separation labels only for orientation or grouping.
- Preserve clear heading order; do not choose heading levels for appearance alone.
- Use weight, spacing, border, and position together so hierarchy does not depend on colour alone.

### Shape and emphasis

- Primary buttons use coral, a strong border, and the existing offset-shadow interaction.
- Secondary buttons use lime and the same structural border language.
- Cards use square or lightly rounded geometry; pill shapes are reserved for compact metadata or status.
- Use stronger borders for selected, primary, or result states and lighter borders for supporting surfaces.
- Reuse the existing background, shadows, and decoration.

## Layout and responsiveness

- Design mobile-first from 320 CSS pixels.
- Treat 390 pixels as the standard review width.
- Preserve the existing 460, 640, and 900 pixel responsive behaviours before adding another breakpoint.
- Keep the existing 1180 pixel shell maximum.
- Default to one column; introduce columns only where the existing breakpoint rules support them.
- Never create page-level horizontal overflow. Wide result data may use contained scrolling or the existing compact mobile table.
- Preserve the screen order: eyebrow, heading, introduction, content regions, then screen actions.
- Review visual changes at 320 pixels, 390 pixels, tablet, and desktop.

## Screen anatomy

Every journey screen should contain, in order where applicable:

1. back navigation supplied through `AppShell`;
2. an eyebrow and a single `h1`;
3. a short introduction;
4. clearly labelled content regions;
5. adjacent method, source, limitation, or unavailable information;
6. one dominant next action; and
7. secondary, back, or skip actions.

`AppShell` remains the only journey shell and progress implementation.

## Reusable presentation patterns

Extend existing patterns before creating variants:

- `AppShell` for navigation, progress, main content, and the product-limitation footer;
- `Field` and `describedBy` for form labels, hints, errors, and accessible relationships;
- `SourceReferences` for official evidence links;
- primary, secondary, back, and text-button treatments;
- context, neutral, unavailable, choice, calculation-result, existing-goal, and goal cards;
- the progress indicator, notices, method disclosure, and result table; and
- shared alert, status, and empty-state presentation.

Add a new shared pattern only when the existing shared modules and tokens cannot express the required role. Define that role here and implement it once.

## Interaction and state presentation

Every relevant control or screen must define its applicable default, hover, focus-visible, selected, and disabled states.

Every relevant journey branch must also handle:

| State | Presentation rule |
| --- | --- |
| Loading | Explain what is loading without shifting the primary layout unexpectedly. |
| Invalid input | Place the message beside the field and preserve entered data. |
| Backend failure | Keep the failed action and recovery control together; do not discard user input. |
| Empty | Explain why no content is present and what the user can do next. |
| Evidence unavailable | Use the caution treatment and a reason; never present it as zero, success, or a healthy result. |
| Selected choice | Combine border, surface, indicator, and accessible checked state. |
| Positive, break-even, or additional-investment result | Use an explicit text label; never rely on colour alone. |
| Saved goal | Use the success treatment and show the stored goal summary. |
| Storage failure | Keep the result visible and explain that only persistence failed. |

## Accessibility

- The complete journey must be usable by keyboard.
- Interactive targets must be at least 44 by 44 CSS pixels; principal controls are normally 48 pixels high.
- Screen changes move focus to the new screen heading.
- Preserve visible `:focus-visible` treatment.
- Prefer native headings, fieldsets, legends, labels, tables, details, buttons, and links.
- Preserve `aria-describedby`, `aria-invalid`, alerts, status messages, progress semantics, and live regions.
- Preserve reduced-motion handling in `frontend/src/index.css`.
- Target WCAG 2.2 AA contrast and interaction behaviour.

## Copy and evidence presentation

- Put new or changed user-facing English copy in `frontend/src/content/en.ts`.
- Follow the approved terminology and claim limits in `PRODUCT.md`.
- Keep source, method, date, limitation, and unavailable reason adjacent to the result they qualify.
- Make external evidence links identifiable, descriptive, and keyboard accessible.
- Do not use points, badges, or unlock mechanics. Health-score and outcome-claim restrictions belong to `PRODUCT.md`.

## UI change checklist

Before handoff, confirm that the change:

- reuses shared tokens and presentation modules;
- preserves hierarchy and output separation;
- covers the relevant interaction and journey states;
- works by keyboard with visible focus and correct focus movement;
- does not communicate meaning through colour alone;
- keeps targets, semantics, labels, alerts, and live regions accessible;
- has no page-level overflow at the required review widths;
- respects reduced-motion preferences;
- places changed copy in the English catalogue; and
- passes the applicable frontend and browser checks in `localtesting.md`.

Record dated verification in `docs/verification/`, not here. Update this file only when an intended visual role, interaction rule, accessibility requirement, responsive rule, or reusable presentation pattern changes.
