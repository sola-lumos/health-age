# Data Management Plan

Status: current

Date: 2026-08-09

Owner: project data-management role

## 1. Project and data purpose

Middle-Age Health Action is a data-driven educational application for Malaysian adults aged 40–60. Public population datasets support clearly limited context. The application does not provide diagnosis or personal risk estimates.

The managed data scope is official public-source data and its provenance. Raw assessment answers and financial inputs are processed in memory and are not retained. One user-selected goal remains browser-local and is outside the project database.

## 2. Data inventory

| Data asset | Provider | Format | Classification | Retention |
| --- | --- | --- | --- | --- |
| Annual deaths by sex and ethnicity | Department of Statistics Malaysia/OpenDOSM | CSV | Public/open data | Raw versions retained for reproducibility |
| WHO tobacco-use indicator candidate | World Health Organization | CSV candidate | Public/open data; disabled until governed ingestion | Retain only after approval and acquisition |
| WHO alcohol-consumption indicator candidate | World Health Organization | CSV candidate | Public/open data; disabled until governed ingestion | Retain only after approval and acquisition |
| Source and licence metadata | Project-maintained from official catalogues | JSON/PostgreSQL | Public operational metadata | Retain with every dataset version |
| Ingestion and quality metadata | Project-generated | PostgreSQL | Internal operational metadata | Retain for the project lifecycle |

The authoritative inventory and activation state are maintained in `backend/datasets/sources.json` until the database-backed registry migration is complete. Raw artifacts are stored under `backend/datasets/raw/`.

## 3. Acquisition

- Acquire data only from an official API or direct file-download URL.
- Do not scrape HTML pages.
- Confirm an explicit reusable licence before activation.
- Record source, publisher, landing page, direct URL, licence, retrieval date, data date, filename, and SHA-256.
- Use a controlled developer command; application requests never download source data.
- Preserve the exact downloaded artifact as an immutable raw snapshot.

## 4. File organisation and naming

```text
backend/datasets/
  raw/          immutable source artifacts
  sources.json  governed source inventory
backend/app/ingestion/
  acquisition, validation, transformation, and loading code
alembic/
  version-controlled database migrations
docs/verification/
  dated verification evidence
```

Snapshot filenames use a stable source name plus data version or year. A newer artifact creates a new file; it does not silently replace an older governed version.

## 5. Cleaning and transformation

For the OpenDOSM mortality dataset:

1. require the exact columns `date`, `sex`, `ethnicity`, `abs`, and `rate`;
2. trim surrounding whitespace and normalise empty numeric strings to `NULL`;
3. parse dates as ISO calendar dates;
4. restrict sex to `both`, `female`, or `male`;
5. preserve official ethnicity codes without relabelling;
6. parse death counts and rates as non-negative decimals;
7. reject duplicate `(date, sex, ethnicity)` keys; and
8. retain missing official measures as `NULL`, never zero.

Transformations must be deterministic and tested. Raw snapshots are never edited by a cleaning process.

## 6. Data quality

Blocking rules:

- registered checksum matches the raw artifact;
- expected schema is present with no unknown required-field substitution;
- natural keys are unique;
- dates and numeric values parse successfully;
- enum values are approved;
- populated numeric values are finite and non-negative; and
- the load completes transactionally.

Non-blocking completeness results report official missing measures by year and category. The current OpenDOSM snapshot has 525 rows, no duplicate natural keys, and 12 rows with officially absent count and rate values in the 2023–2024 `other_citizen` and `other_noncitizen` categories.

Every run records rule code, pass/fail status, severity, affected-row count, and aggregate details. A blocking failure prevents dataset-version activation.

## 7. Database and metadata

PostgreSQL stores governed sources, dataset versions, ingestion runs, quality results, feature
links, evidence rules, recommendations, and cleaned observations. Evidence-rule and recommendation
rows contain approved public guidance only, never user answers. The physical design is controlled
by `docs/database-design.md` and Alembic migrations.

The database uses immutable dataset versions and foreign keys for lineage. Application queries select only approved active versions. Runtime absence or database failure produces a structured unavailable result rather than a fabricated value.

## 8. Versioning and provenance

- Source code, manifests, migrations, and small eligible raw snapshots are version controlled in Git.
- Each artifact is identified by SHA-256.
- Each database observation links to its dataset version.
- Each dataset version links to one or more ingestion runs and quality results.
- Refreshes create new versions and dated verification records.
- Schema changes use forward Alembic migrations and reviewed downgrade behaviour.

## 9. Security, privacy, and access

The database contains no personal or special-category user data. Assessment and financial request bodies remain in memory and out of logs and persistence.

- Credentials are secrets, never committed.
- Hosted connections require TLS.
- Runtime and ingestion permissions follow least privilege.
- Production writes are restricted to migrations and controlled ingestion.
- Database logs and application logs exclude credentials and request bodies.
- Backups inherit the same access restrictions as the primary database.

## 10. Storage, backup, and recovery

- Git retains governed code, manifests, migrations, and eligible snapshots.
- The PostgreSQL provider must supply automated backups or point-in-time recovery for production.
- Before a destructive migration, create or confirm a restorable backup.
- Recovery verification consists of restoring to a non-production database, applying migrations, comparing active-version row counts and checksums, and exercising API tests.
- Provider, backup frequency, retention period, and recovery objectives remain `TBD` until the hosting service is selected.

## 11. Retention and disposal

Public raw snapshots, provenance, migrations, and quality records are retained for the project lifecycle to preserve reproducibility. Failed temporary downloads may be removed after their failure metadata is recorded. Production credentials are revoked when environments or team access changes.

No user-data deletion workflow is required because user inputs are not stored on the server. Browser-local goals are controlled by the user through browser storage.

## 12. Sharing, licensing, and ethics

- Preserve publisher attribution and licence information adjacent to supported outputs.
- Do not enable a source outside its approved feature.
- Do not infer individual health risk from population observations.
- Do not redistribute an artifact when its licence does not permit project distribution.
- Candidate sources remain disabled until licensing, snapshot, schema, and quality gates pass.

## 13. Roles and responsibilities

| Role | Responsibility |
| --- | --- |
| Data manager | Source review, acquisition, metadata, cleaning rules, quality review, ingestion approval, and DMP maintenance |
| Backend developer | Models, migrations, repositories, transaction handling, API compatibility, and tests |
| Deployment owner | Secret configuration, database provisioning, backup policy, monitoring, and recovery access |
| Product/mentor reviewer | Licence acceptance, evidence scope, and user-visible claim approval |

## 14. Review and change control

Review this plan when a source, schema, provider, retention rule, privacy boundary, or deployment model changes. A dataset refresh follows `backend/datasets/README.md` and produces dated evidence under `docs/verification/`.

Unresolved provider-specific decisions remain `TBD`; they must be resolved before production deployment, not silently assumed in code.
