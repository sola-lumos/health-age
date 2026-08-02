# Dataset snapshots

Runtime calculations never scrape websites or call third-party data services. A feature is available only when its manifest entry is approved, has a local snapshot, stays inside this directory, and matches its registered SHA-256 checksum.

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

## Controlled update process

1. Confirm the official catalogue still states an eligible open licence.
2. Download through the registered official direct-download URL; do not scrape HTML.
3. Review the schema and latest date.
4. Store the new versioned snapshot under `raw/`.
5. Calculate `shasum -a 256 <snapshot>` and update `sources.json`.
6. Run the complete backend suite; checksum or schema mismatches must fail closed.
