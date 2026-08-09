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

## Governed PostgreSQL load

Approved snapshots are validated and loaded into PostgreSQL by `app.ingestion.cli`. The load records
the source, immutable dataset version, checksum, quality results, ingestion run, feature links, and
cleaned observations. Runtime requests never trigger acquisition or ingestion. Run Alembic and the
controlled ingestion command as documented in `docs/deployment/vercel-postgresql.md`.

## Enabled snapshots

### OpenDOSM mortality by sex and ethnicity

`raw/death_sex_ethnic_2024.csv`

- Publisher: Department of Statistics Malaysia (OpenDOSM)
- Catalogue: https://open.dosm.gov.my/data-catalogue/deaths_sex_ethnic
- Official direct download: https://storage.dosm.gov.my/demography/death_sex_ethnic.csv
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0)
- Data as of: 2024
- Retrieved: 2026-08-02
- SHA-256: `3e797f3257057678a59f1dc1cce0dcec4d0f4579030a88aee019b3b9b8e90dde`

The assessment uses only the latest `ethnicity=overall` row for the selected dataset sex and labels
it as an all-age crude population rate. The welcome charts derive their annual sex series and latest
ethnicity rates from this same checksum-verified snapshot; no separate processed runtime artifact is
trusted.

## WHO evidence inventory

### Identified indicators not enabled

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

### Enabled: WHO tobacco harm

`raw/who_tobacco_health_effects_2019.pdf`

- Publisher: World Health Organization
- Publication: *Tobacco is deadly in any form*, `WHO/NMH/PND/19.1`
- Official snapshot URL: https://iris.who.int/server/api/core/bitstreams/5de314af-ed79-436a-b08c-50d05c66746d/content
- Licence: CC BY-NC-SA 3.0 IGO
- Data as of: 2019
- Retrieved: 2026-08-08
- SHA-256: `d3e208a9ca76e619c38664a8a9e44c54f49366d6b335ca5e17b9ae5b61f9cf87`
- Enabled feature: `tobacco_lifestyle_guidance`

The registered fixed observation uses this source only for the supported associations with heart
disease, stroke, lung disease, and cancer. Runtime validation requires the registered checksum, a
parseable unencrypted PDF, and the expected cardiovascular, lung-cancer, and chronic-lung-disease
content markers.

### Enabled: WHO tobacco cessation guideline

`raw/who_tobacco_cessation_guideline_2024.pdf`

- Publisher: World Health Organization
- Publication: *WHO clinical treatment guideline for tobacco cessation in adults*
- Official snapshot URL: https://iris.who.int/server/api/core/bitstreams/2deb01bc-1be9-4e9c-b113-5efbb67780c7/content
- Licence: CC BY-NC-SA 3.0 IGO
- Data as of: 2024-07-02
- Retrieved: 2026-08-08
- SHA-256: `2bdff1fbebaf93742665600434c43a5f474cb828c5f333a04187d362e41aafa7`
- Enabled feature: `tobacco_lifestyle_guidance`

This source supports the limited **Make a quit plan** action. Runtime validation requires a
parseable unencrypted PDF and the expected guideline title and behavioural-support content. The
observation and action bundle is enabled only when both guidance PDFs pass these checks.

### Enabled: WHO Global Health Estimates 2021

`raw/who_ghe2021_deaths_bycountry_2021.xlsx`

- Publisher: World Health Organization
- Dataset: *Global Health Estimates 2021: Deaths by Cause, Age, Sex, by Country and by Region, 2000-2021*
- Official direct download: https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates/ghe2021_deaths_bycountry_2021.xlsx?sfvrsn=91763f5c_5
- Licence: CC BY-NC-SA 3.0 IGO
- Data as of: 2021
- Retrieved: 2026-08-08
- SHA-256: `1f593b791db8a9408fdce1973ef2b16b4cd5c9cf8e1838b661e0be9ffa5b7418`
- Enabled feature: `tobacco_heart_disease_context`

The tobacco evidence module requires the approved `All ages` sheet dimensions, then reads `Persons`,
GHE code `1130`, `Ischaemic heart disease`, and country `MYS`. It requires the approved source value
`41.505511568815798` thousand before returning the Malaysia 2021 estimate. Failure omits only the
matched statistic; it does not remove an otherwise valid tobacco observation or quit action.

### Approved but not enabled: WHO STEPS

The mentor accepted the CC BY-NC-SA 3.0 IGO licence for WHO STEPS. It remains registered as
`approved`, but disabled because a verified local snapshot and feature-specific rules have not been
added:

- WHO STEPS for `lifestyle_evidence_rules`.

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
