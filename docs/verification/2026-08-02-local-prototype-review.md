# Local Prototype Review — 2026-08-02

## Outcome

The five-screen React and FastAPI prototype is ready for local mentor and teammate review. General mortality context and direct savings are enabled. Lifestyle flags and recommendations remain visibly unavailable because their WHO CC BY-NC-SA evidence set still requires mentor acceptance.

## Automated evidence

| Check | Result |
|---|---|
| Backend API, validation, formula, source-gate, corruption, and static-serving tests | 39 passed |
| Frontend journey, navigation, no-savings, source-link, maintenance-state, goal, storage-failure, and adapter tests | 11 passed |
| TypeScript type check | Passed |
| Vite production build | Passed; 42 modules |
| Ruff lint | Passed |
| Ruff formatting check | Passed; 19 files compliant |
| npm dependency audit | 0 vulnerabilities |
| Python direct-dependency audit | No known vulnerabilities |
| `uv` lock and exact environment sync | Passed; 55 packages resolved from `uv.lock` |
| OpenDOSM snapshot integrity | SHA-256 matched `3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde` |

Commands are in `localtesting.md`.

## Browser evidence

- Completed the valid five-screen journey against the real FastAPI backend.
- Confirmed the enabled OpenDOSM result links to its official catalogue and explains the local checksum-verified method.
- Confirmed mentor-gated lifestyle features show unavailable cards rather than fabricated outputs.
- Confirmed a negative net result is labelled as an additional investment.
- Saved and reloaded one browser-local active goal.
- Confirmed no-savings completion, invalid form focus, back navigation, storage-failure messaging, and a 390 px layout with no horizontal overflow.
- Browser console contained no application errors or warnings after a clean reload.

Screenshots:

- [Welcome — mobile](screenshots/welcome-mobile.png)
- [Health context — mobile](screenshots/health-context-mobile.png)
- [Savings and goal — mobile](screenshots/savings-goal-mobile.png)

## Source inventory

| Source | Licence | Runtime status | Current use |
|---|---|---|---|
| OpenDOSM annual deaths by sex and ethnicity | CC BY 4.0 | Enabled | General all-age sex-specific mortality context |
| WHO tobacco-use prevalence `75DDA77` | CC BY 4.0 | Identified, not snapshotted | Inventory only; future population context |
| WHO alcohol per-capita consumption `EE6F72A` | CC BY 4.0 | Identified, not snapshotted | Inventory only; future population context |
| WHO Global Health Estimates | CC BY-NC-SA 3.0 IGO | Pending mentor approval | Disabled |
| WHO STEPS | CC BY-NC-SA 3.0 IGO | Pending mentor approval | Disabled |
| WHO health-guideline candidate set | CC BY-NC-SA 3.0 IGO | Pending mentor approval | Disabled |

## External evidence still pending

- Mentor acceptance of the CC BY-NC-SA 3.0 IGO evidence sources and any resulting lifestyle rules.
- Leankit card/status evidence, which requires the team to update its course workspace.

These two items are intentionally not represented as complete. The app fails closed for their dependent features, so they do not block review of the implemented prototype.

## Course-level automated coverage still pending

- Automated colour-contrast measurement.
- Automated reduced-motion preference verification.
- Automated coverage proving all user-facing English copy is sourced from the translation-ready catalogue.

The stylesheet already includes reduced-motion handling and the mobile flow passed manual browser review, but those checks are not yet automated. These gaps do not block mentor visual review, and they are not claimed as complete course-project Definition of Done evidence.

## Evidence-contract hardening still pending

- Source activation currently checks approval, path containment, snapshot existence, and checksum before reporting a source enabled. Provenance completeness and the expected dataset schema are not yet validated at that same registry seam; schema failure is handled later by the data-specific parser.
- Some manifest or snapshot filesystem read failures can still escape as startup or server errors instead of becoming structured evidence-unavailable responses.

These are implementation gaps against `backend/datasets/README.md`. The evidence contract remains fail-closed by design and should not be weakened to match the current gaps.
