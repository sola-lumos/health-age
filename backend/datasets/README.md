# Dataset and Evidence Contract

Status: current source, licence, activation, and snapshot authority

Last updated: 2026-08-08

`sources.json` is the complete source inventory and runtime truth for source approval and feature activation. Runtime calculations never scrape websites or call third-party data services.

## Evidence activation contract

A health or population result may be enabled only when all of the following are true:

1. the source is official and has an explicit reusable licence;
2. data came from an official API or direct file download, never HTML scraping;
3. the exact snapshot is committed locally;
4. provenance, retrieval date, version or data date, and SHA-256 are registered;
5. the local path stays inside this dataset directory;
6. the checksum and expected schema validate; and
7. the source is approved for the specific feature.

Missing, pending, rejected, corrupt, incompatible, path-unsafe, or checksum-mismatched evidence
fails closed inside the registry. Population context may return a structured unavailable result;
unsupported lifestyle observations and recommendations are omitted from public responses. Invalid
evidence must never enable a fallback claim, inferred threshold, or model-generated recommendation.

Runtime requests use committed snapshots only. Updating evidence is a controlled developer operation, not an application feature.

## Enabled snapshot

`raw/death_sex_ethnic_2024.csv`

- Publisher: Department of Statistics Malaysia (OpenDOSM)
- Catalogue: https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic
- Official direct download: https://storage.dosm.gov.my/demography/death_sex_ethnic.csv
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0)
- Data as of: 2024
- Retrieved: 2026-08-02
- SHA-256: `3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde`

The application uses only the latest `ethnicity=overall` row for the selected dataset sex and labels it as an all-age crude population rate.

## Identified sources not enabled

The following WHO indicators are openly licensed candidates for future Malaysian population context. They are inventory entries only: no snapshot, retrieval date, checksum, feature, threshold, or recommendation is registered, so the runtime keeps them disabled.

### Tobacco-use prevalence

- Publisher: World Health Organization
- Indicator: Age-standardized prevalence of tobacco use among persons 15 years and older (%)
- Indicator ID and code: `75DDA77`; `M_Est_tob_curr_std`
- Indicator page: https://data.who.int/indicators/i/847662C/75DDA77
- Official direct download: https://srhdpeuwpubsa.blob.core.windows.net/whdh/DATADOT/INDICATOR/75DDA77_ALL_LATEST.csv
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), with the additional WHO dataset terms shown on the indicator page
- Manifest status: `identified_not_snapshotted`; runtime status: `disabled`

### Alcohol per-capita consumption

- Publisher: World Health Organization
- Indicator: Total alcohol per capita (>= 15 years of age) consumption (litres of pure alcohol)
- Indicator ID and code: `EE6F72A`; `SA_0000001688`
- Indicator page: https://data.who.int/indicators/i/EF38E6A/EE6F72A
- Official direct download: https://srhdpeuwpubsa.blob.core.windows.net/whdh/DATADOT/INDICATOR/EE6F72A_ALL_LATEST.csv
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), with the additional WHO dataset terms shown on the indicator page
- Manifest status: `identified_not_snapshotted`; runtime status: `disabled`

These indicators describe populations aged 15 years and older. They do not support a personal health risk, a middle-age-specific threshold, or a user-level recommendation.

### Mentor-approved source sets awaiting implementation

The mentor accepted the CC BY-NC-SA 3.0 IGO licence for three WHO candidate sets. They are
registered as `approved`, but remain disabled because verified local snapshots and feature-specific
rules or recommendation content have not been added:

- WHO Global Health Estimates for `age_sex_cause_context`;
- WHO STEPS for `lifestyle_evidence_rules`; and
- relevant WHO health guidelines for `lifestyle_recommendations`.

Approval records the completed licence decision only. These sources cannot activate until every
remaining activation condition above is completed.

## Controlled update process

1. Confirm the official catalogue still states an eligible open licence.
2. Download through the registered official direct-download URL; do not scrape HTML.
3. Record the publisher, official URL, licence, retrieval date, and version or data date.
4. Review and document the expected schema and latest date.
5. Store the new versioned snapshot under `raw/`.
6. Calculate `shasum -a 256 <snapshot>` and update `sources.json`.
7. Approve only the specific feature supported by the source and registered rule.
8. Test enabled, disabled, missing, path-unsafe, corrupt, checksum-mismatched, schema-incompatible, and boundary paths.
9. Run the complete backend suite; every invalid evidence state must fail closed.

Do not replace a snapshot without updating its provenance, dates, checksum, parsing expectations, source registry tests, and visible limitations.
