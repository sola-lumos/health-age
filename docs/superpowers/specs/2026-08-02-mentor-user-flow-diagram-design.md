# Mentor User Flow Diagram Design

**Date:** 2026-08-02
**Status:** Approved for diagram production
**Audience:** Project mentor

## Purpose

Create a one-page diagram that lets the mentor understand the prototype's user-visible flow without reading implementation details. The diagram must distinguish implemented behaviour from evidence-dependent future behaviour and must not imply unapproved health claims.

## Deliverables

- Editable Draw.io source: `docs/diagrams/mentor-user-flow.drawio`.
- Mentor-friendly PNG preview: `docs/diagrams/mentor-user-flow.png`.
- One landscape page titled **Middle-Age Health Action — Mentor User Flow**.

## Scope and accuracy rules

- Show user-visible screens, actions, decisions, recovery paths, and outcomes only.
- Do not show backend, API, database, hosting, or infrastructure boxes.
- Use solid connectors only for implemented behaviour.
- Use dotted connectors only for **TBD — pending mentor approval** evidence-dependent features.
- Keep population context, lifestyle guidance, direct savings, and the saved goal visibly separate.
- Do not use diagnosis, personal disease probability, life-expectancy change, a combined health score, a highest-risk ranking, or guaranteed-savings language.
- State that raw assessment answers are not stored and that only one goal may be stored in the current browser.

## Main journey

The five numbered screen cards run left to right:

1. **Welcome** — explain the prototype, its limitations, and the evidence method. A new user selects **Start assessment**.
2. **About You** — collect age, dataset-compatible sex, tobacco use, alcohol pattern, physical activity, fruit and vegetable intake, and sugary-drink frequency.
3. **Health Context** — show enabled OpenDOSM population context separately from evidence-gated lifestyle guidance. Unavailable evidence is a neutral unavailable state, not a healthy result.
4. **Choose Action** — let the user choose an eligible spending behaviour that they reported, or continue without a savings calculation.
5. **Savings and Goal** — collect the three weekly RM amounts when a spending behaviour was selected; show weekly, monthly, and annual direct-spending projections; label negative net savings as additional investment; save or replace one local goal.

## Implemented branches

- **Invalid input or assessment service unavailable:** preserve completed answers, show field or retry guidance, and return to **About You**.
- **Evidence unavailable:** show the unavailable state on **Health Context** and allow the implemented journey to continue.
- **No selected savings behaviour:** complete the review without a calculation or goal projection.
- **Invalid weekly RM amount:** show field-level feedback and remain on **Savings and Goal**.
- **Browser storage failure:** keep the calculated goal visible and state that it was not saved.
- **Returning user:** **Welcome** shows the saved goal; **View saved goal** opens **Savings and Goal** directly.
- **Reload after a successful save:** follow the returning-user path.

## Future evidence branch

A dotted branch leaves the evidence-unavailable area and points to a clearly separate note:

> **TBD — pending mentor approval:** enable evidence-supported lifestyle observations and recommendations only after the evidence source, licence, and rules are approved and registered.

The future note must not appear on the main implemented path and must not suggest that recommendations are currently available.

## Visual treatment

- Warm cream canvas and cards with dark-olive text and borders.
- Coral for the main journey and primary user actions.
- Lime for successful and returning-user paths.
- Amber for unavailable evidence, validation, retry, and storage-failure branches.
- Five large numbered screen cards form the centre row.
- The returning-user path sits above the centre row.
- Validation, unavailable, skip, and storage-failure branches sit below their related screens.
- Use strong headings, compact labels, lightly rounded geometry, and orthogonal connectors.
- Include a compact legend explaining solid versus dotted connectors and the colour roles.

## Privacy and limitation note

The footer note must state:

> Educational health-awareness prototype, not a diagnosis. Assessment answers are not stored. One goal may be stored in this browser.

## Acceptance criteria

- A mentor can identify the new-user path, returning-user path, five screens, main choices, recovery paths, and final outcomes without narration.
- Every implemented branch listed above is visible and connected to the correct screen.
- Future evidence-dependent behaviour is dotted, separate, and labelled pending mentor approval.
- The diagram contains no unsupported health or financial claim and no infrastructure detail.
- The `.drawio` file remains editable and the PNG is legible at normal desktop viewing size.
- Labels and connectors do not overlap or clip in the exported PNG.

## Non-goals

- A technical architecture, API sequence, dataset lineage, or database diagram.
- A clinical decision tree or personalised risk model.
- Detailed wireframes of each screen.
- Future accounts, PostgreSQL, cross-device synchronisation, history, or multiple goals.
