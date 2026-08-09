# Database Design

Status: approved implementation design

Date: 2026-08-09

## Purpose

PostgreSQL is the required governed store for the project's public datasets. It records source provenance, immutable dataset versions, ingestion runs, quality results, feature activation, and cleaned mortality observations. It does not store assessment answers, financial inputs, accounts, or browser goals.

The existing FastAPI response contracts remain stable while persistence moves behind repository interfaces.

## Data flow

```mermaid
flowchart LR
    Official["Official direct download"] --> Raw["Immutable raw snapshot"]
    Raw --> Stage["Typed staging validation"]
    Stage --> Quality["Quality rules"]
    Quality -->|pass| Load["Transactional PostgreSQL load"]
    Quality -->|fail| Reject["Rejected ingestion run"]
    Load --> Activate["Approved dataset version"]
    Activate --> API["FastAPI repository"]
    API --> UI["React application"]
```

## Physical ERD

```mermaid
erDiagram
    DATASET_SOURCE ||--o{ DATASET_VERSION : publishes
    DATASET_VERSION ||--o{ INGESTION_RUN : ingested_by
    INGESTION_RUN ||--o{ DATA_QUALITY_RESULT : checks
    DATASET_VERSION ||--o{ MORTALITY_OBSERVATION : contains
    DATASET_SOURCE ||--o{ FEATURE_SOURCE_LINK : enables
    DATASET_SOURCE ||--o{ EVIDENCE_RULE : supports
    DATASET_SOURCE ||--o{ RECOMMENDATION : supports
    EVIDENCE_RULE ||--|| RECOMMENDATION : maps_to

    DATASET_SOURCE {
      varchar id PK
      varchar title
      varchar publisher
      text landing_page_url
      text download_url
      varchar licence
      varchar approval_status
      timestamptz created_at
      timestamptz updated_at
    }
    DATASET_VERSION {
      bigint id PK
      varchar source_id FK
      varchar data_as_of
      date retrieved_at
      char sha256 UK
      text snapshot_path
      varchar status
      timestamptz created_at
    }
    INGESTION_RUN {
      uuid id PK
      bigint dataset_version_id FK
      varchar pipeline_version
      varchar status
      timestamptz started_at
      timestamptz completed_at
      integer rows_read
      integer rows_loaded
      integer rows_rejected
      text error_message
    }
    DATA_QUALITY_RESULT {
      bigint id PK
      uuid ingestion_run_id FK
      varchar rule_code
      varchar severity
      varchar status
      integer affected_rows
      jsonb details
    }
    MORTALITY_OBSERVATION {
      bigint id PK
      bigint dataset_version_id FK
      date observation_date
      varchar sex
      varchar ethnicity
      numeric death_count
      numeric rate_per_thousand
    }
    FEATURE_SOURCE_LINK {
      varchar source_id PK,FK
      varchar feature_id PK
      boolean enabled
    }
    EVIDENCE_RULE {
      varchar id PK
      varchar lifestyle_area
      varchar input_field
      varchar operator
      json comparison_value
      varchar source_id FK
      boolean enabled
    }
    RECOMMENDATION {
      varchar id PK
      varchar rule_id FK,UK
      varchar title
      text explanation
      json steps
      varchar source_id FK
      boolean enabled
    }
```

## Table contracts

### `dataset_source`

One row per official source. `approval_status` is constrained to `approved`, `pending_mentor_approval`, `identified_not_snapshotted`, or `rejected`. URLs and licence text remain auditable even when a source is disabled.

### `dataset_version`

One row per immutable downloaded artifact. `sha256` is unique. A version becomes `active` only after source approval, checksum verification, schema validation, and blocking quality rules pass. Replacing a snapshot creates a new version; it never overwrites the prior record.

### `ingestion_run`

One row per attempted load. The unique idempotency boundary is dataset version plus successful pipeline version. Loading occurs in one transaction. Failure records a safe operational message and does not activate partial data.

### `data_quality_result`

One row per executed quality rule. `details` contains aggregate diagnostics only and must not contain user data.

### `mortality_observation`

Cleaned OpenDOSM values. The natural key is:

```text
(dataset_version_id, observation_date, sex, ethnicity)
```

Constraints:

- `sex IN ('both', 'female', 'male')`;
- `death_count >= 0` when present;
- `rate_per_thousand >= 0` when present;
- count and rate may be `NULL` only when the official snapshot supplies no value; and
- duplicate natural keys are rejected.

Indexes support the current query on active version, sex, ethnicity, and descending observation date.

### `feature_source_link`

Maps approved sources to application feature identifiers. Feature availability still fails closed when no active, quality-passed dataset version exists.

### `evidence_rule`

Stores a governed, machine-readable trigger such as `tobacco_use eq current`, together with the
lifestyle area, user-facing observation content, associated conditions, evidence source, and
enablement state. Categorical and numeric comparisons use a constrained operator plus JSON
comparison value. A row cannot cite an unknown dataset source.

### `recommendation`

Stores the action title, explanation, optional steps, evidence source, and enablement state. Each
recommendation maps to exactly one evidence rule through a unique foreign key, matching the Kuan
conceptual ERD. Runtime use remains fail-closed until governed rows are seeded and a repository is
explicitly connected to the existing evidence service.

## Repository boundary

Application services depend on small repository interfaces rather than SQLAlchemy sessions. The initial repositories provide:

- source listings and activation state;
- governed evidence-rule and recommendation definitions;
- the latest active dataset version for a feature; and
- the latest overall mortality rate for a selected dataset sex.

Tests may use a transaction-scoped database. Production uses PostgreSQL through `DATABASE_URL`. No SQLite-specific behaviour is accepted as the production contract.

## Security and deployment

- Database credentials are supplied only through environment variables.
- The application role receives only the permissions required for runtime reads; migrations and ingestion use a separate writer role where the host permits it.
- TLS is required for hosted PostgreSQL.
- SQL is parameterised through SQLAlchemy.
- Migrations are explicit and version controlled through Alembic.
- Logs contain batch identifiers and counts, not credentials or user request bodies.
- Vercel/serverless connections use a provider's pooled PostgreSQL endpoint.

## Decisions deliberately excluded

- No user, account, assessment, savings-input, or goal tables.
- No runtime download from OpenDOSM or WHO.
- No automatic activation of newly downloaded evidence.
- No deletion of prior dataset versions during a normal refresh.
