# Database Schema Specification

## Status

This document is the canonical relational-data specification for Harmonic Studio. It supplements the system architecture and DSP specifications. It defines the target PostgreSQL 15+ schema and the repository conventions that implementations must follow.

The repository currently provides a Docker Compose PostgreSQL service and shared TypeScript contracts for users, projects, assets, processing jobs, and job outputs. Database migrations, application repositories, and row-level security must be implemented consistently with this specification.

## Scope and Data Ownership

PostgreSQL is the system of record for identity metadata, projects, access control, asset metadata, processing state, model releases, audit events, and billing records. Binary audio and processed stems remain in S3-compatible object storage.

The database must not store:

- Raw audio payloads or encoded stems
- Presigned URL secrets or temporary credentials
- Unbounded DSP or model parameter documents
- Secret keys, provider tokens, or plaintext password hashes
- Derived peak envelopes or visualization payloads that can be rebuilt from source media

Object keys are opaque storage references. Deletes in PostgreSQL must not imply successful deletion from object storage; object lifecycle and database lifecycle are coordinated through explicit workflows.

## Core Entities

```mermaid
erDiagram
    users ||--o{ projects : owns
    projects ||--o{ audio_assets : contains
    projects ||--o{ processing_jobs : contains
    audio_assets ||--o{ processing_jobs : input_for
    processing_jobs ||--o{ job_outputs : produces
    processing_jobs ||--o{ job_attempts : has
    processing_jobs ||--o{ job_events : records
    model_releases ||--o{ processing_jobs : executes
    users ||--o{ audit_logs : performs
    users ||--o{ api_keys : owns
    api_keys ||--o{ audit_logs : authenticates

    users {
        uuid id PK
        text email UK
        text password_hash
        text role
        timestamptz email_verified_at
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    projects {
        uuid id PK
        uuid owner_id FK
        text name
        text status
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    audio_assets {
        uuid id PK
        uuid project_id FK
        text storage_key UK
        text original_filename
        bigint byte_size
        text format
        integer sample_rate
        integer channels
        numeric duration_seconds
        text status
        timestamptz deleted_at
        timestamptz created_at
        timestamptz updated_at
    }

    processing_jobs {
        uuid id PK
        uuid project_id FK
        uuid asset_id FK
        uuid model_release_id FK
        text pipeline_type
        text status
        smallint progress
        jsonb parameters
        text idempotency_key
        timestamptz expires_at
        timestamptz created_at
        timestamptz updated_at
    }

    job_outputs {
        uuid id PK
        uuid job_id FK
        text stem_name
        text storage_key UK
        bigint byte_size
        text format
        text checksum_sha256
        timestamptz created_at
    }

    model_releases {
        uuid id PK
        text name
        text version
        text runtime
        text artifact_uri
        text status
        jsonb manifest
        timestamptz created_at
    }

    audit_logs {
        bigint id PK
        uuid actor_id FK
        uuid api_key_id FK
        text action
        text resource_type
        uuid resource_id
        jsonb metadata
        text request_id
        inet ip_address
        timestamptz created_at
    }
```

## Naming and Typing Conventions

- Use `uuid` primary keys generated with `gen_random_uuid()`.
- Use `timestamptz` for every timestamp and UTC values for application writes.
- Use `text` instead of `varchar(n)` unless a format-specific limit is externally enforced.
- Use `numeric(12,6)` for non-integral signal measurements and `numeric(20,6)` for billing amounts.
- Use `smallint` for constrained percentages and enums; PostgreSQL native `text` values plus check constraints are preferred for evolving status fields.
- Use `jsonb` only for schemaless parameter payloads, provider manifests, or audit metadata. Foreign-key identities and queryable attributes must have columns.
- Every table includes `created_at` and `updated_at`, except append-only event and audit tables. Use a trigger or application repository to maintain `updated_at`.
- Soft deletions use `deleted_at`; hard deletes are reserved for retention jobs and user erasure workflows.
- Count values use `bigint`; durations use `numeric(12,6)` seconds.
- Storage keys and external identifiers are unique where they represent one immutable object or provider record.

## Table Definitions

### users

The identity table contains application profile and authorization metadata. Authentication providers may own credentials elsewhere, but the local record remains the system-of-record identity for project and audit relationships.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Stable user identity |
| `email` | `text` | No | Canonicalized unique email |
| `password_hash` | `text` | Yes | Nullable for external identity providers |
| `display_name` | `text` | Yes | Optional profile name |
| `role` | `text` | No | `user`, `support`, or `admin` |
| `email_verified_at` | `timestamptz` | Yes | Email verification timestamp |
| `last_login_at` | `timestamptz` | Yes | Last successful interactive login |
| `deleted_at` | `timestamptz` | Yes | User erasure or account suspension marker |
| `created_at` | `timestamptz` | No | Creation timestamp |
| `updated_at` | `timestamptz` | No | Last mutation timestamp |

Rules:

- Email must be stored in normalized lowercase form and may not contain leading or trailing whitespace.
- Password hashes use a dedicated password-hashing algorithm and must never be returned by API projections.
- The role column is authorization metadata, not a client-controlled project role.
- Account erasure must remove or pseudonymize content according to the retention policy rather than silently changing foreign keys.

### projects

A project is the ownership boundary for assets and processing jobs.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Project identity |
| `owner_id` | `uuid` | No | Foreign key to `users.id` |
| `name` | `text` | No | User-visible project name |
| `description` | `text` | Yes | Optional project description |
| `status` | `text` | No | `active`, `archived`, or `deleted` |
| `settings` | `jsonb` | No | Project defaults; no secrets |
| `deleted_at` | `timestamptz` | Yes | Soft-delete marker |
| `created_at` | `timestamptz` | No | Creation timestamp |
| `updated_at` | `timestamptz` | No | Last mutation timestamp |

Rules:

- Projects are owned by exactly one user in the initial implementation.
- `settings` must contain only validated application data.
- Project names are unique only within an owner's active projects if the product requires uniqueness.

### project_members

A project membership table is reserved for organization and collaboration support. It must be used instead of duplicating project access checks across services.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `project_id` | `uuid` | No | Foreign key to `projects.id` |
| `user_id` | `uuid` | No | Foreign key to `users.id` |
| `role` | `text` | No | `owner`, `editor`, or `viewer` |
| `created_at` | `timestamptz` | No | Membership creation |
| `updated_at` | `timestamptz` | No | Membership update |

The composite primary key is `(project_id, user_id)`.

### audio_assets

An asset represents one uploaded source object. It is not the object payload itself.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Asset identity |
| `project_id` | `uuid` | No | Owning project |
| `storage_key` | `text` | No | Immutable S3-compatible object key |
| `filename` | `text` | No | Sanitized storage filename |
| `original_filename` | `text` | No | User-supplied filename retained for display |
| `mime_type` | `text` | No | Canonical MIME type |
| `format` | `text` | No | `wav`, `flac`, `mp3`, `aac`, or `aiff` |
| `byte_size` | `bigint` | No | Verified object size |
| `duration_seconds` | `numeric(12,6)` | Yes | Media duration after probing |
| `sample_rate` | `integer` | Yes | Samples per second |
| `channels` | `smallint` | Yes | Channel count |
| `bit_depth` | `smallint` | Yes | Source bit depth when known |
| `status` | `text` | No | `pending_upload`, `uploading`, `available`, `invalid`, `deleting`, or `deleted` |
| `checksum_sha256` | `text` | Yes | Optional integrity checksum |
| `metadata` | `jsonb` | No | Probe and format metadata |
| `deleted_at` | `timestamptz` | Yes | Soft-delete marker |
| `created_at` | `timestamptz` | No | Creation timestamp |
| `updated_at` | `timestamptz` | No | Last mutation timestamp |

Rules:

- Presigned uploads create a pending asset record before URL issuance.
- Status transitions to `available` require a completed multipart or single upload and successful media validation.
- `byte_size` must never exceed 2 GiB in the current upload contract.
- Asset records must not be hard-deleted until storage cleanup succeeds or is confirmed by the lifecycle process.

### model_releases

Model releases pin a processing job to an immutable, auditable model artifact.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Release identity |
| `name` | `text` | No | Logical model name |
| `version` | `text` | No | Semantic or registry version |
| `runtime` | `text` | No | `onnx`, `pytorch`, `native-dsp`, or `wasm` |
| `artifact_uri` | `text` | No | Artifact registry URI |
| `status` | `text` | No | `draft`, `validated`, `active`, `deprecated`, or `retired` |
| `manifest` | `jsonb` | No | Runtime, SHA, shape, and compatibility metadata |
| `created_at` | `timestamptz` | No | Creation timestamp |
| `updated_at` | `timestamptz` | No | Last mutation timestamp |

The `(name, version, runtime)` tuple is unique.

### processing_jobs

A job is the durable command and status record for one pipeline execution.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Job identity |
| `project_id` | `uuid` | No | Owning project |
| `asset_id` | `uuid` | No | Input asset |
| `model_release_id` | `uuid` | Yes | Optional model release |
| `pipeline_type` | `text` | No | Pipeline identifier |
| `status` | `text` | No | Job state |
| `progress_percentage` | `smallint` | No | 0 through 100 |
| `parameters` | `jsonb` | No | Validated pipeline parameters |
| `attempt_count` | `smallint` | No | Completed or in-flight attempts |
| `max_attempts` | `smallint` | No | Retry limit |
| `idempotency_key` | `text` | Yes | Caller-provided deduplication key |
| `error_code` | `text` | Yes | Stable machine-readable error |
| `error_message` | `text` | Yes | Redacted operator/user-safe message |
| `submitted_at` | `timestamptz` | No | Queue submission time |
| `started_at` | `timestamptz` | No | First worker start |
| `completed_at` | `timestamptz` | No | Terminal success or failure |
| `expires_at` | `timestamptz` | Yes | Retention or result expiration |
| `created_at` | `timestamptz` | No | Creation timestamp |
| `updated_at` | `timestamptz` | No | Last mutation timestamp |

Supported status values are `queued`, `validating`, `processing`, `succeeded`, `failed`, `cancelled`, and `expired`.

Status transitions must be atomic and monotonic:

- `queued` -> `validating` -> `processing` -> `succeeded` or `failed`
- `queued`, `validating`, or `processing` may transition to `cancelled`
- Terminal jobs may transition to `expired` only after retention expiry
- `cancelled` and `failed` may not later become `processing`

`parameters` must pass JSON Schema validation before submission and must include a parameter version. Unknown parameter keys should be rejected, not silently persisted.

### job_attempts

Attempts provide execution history for retries and worker diagnostics.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Attempt identity |
| `job_id` | `uuid` | No | Parent job |
| `attempt_number` | `smallint` | No | 1-based attempt number |
| `worker_id` | `text` | Yes | Worker or pod identity |
| `runtime` | `text` | Yes | Worker runtime version |
| `status` | `text` | No | `running`, `succeeded`, or `failed` |
| `started_at` | `timestamptz` | No | Attempt start |
| `finished_at` | `timestamptz` | Yes | Attempt completion |
| `metrics` | `jsonb` | No | Runtime-safe processing metrics |
| `error_code` | `text` | Yes | Stable failure code |
| `error_message` | `text` | Yes | Redacted failure detail |

The `(job_id, attempt_number)` tuple is unique.

### job_outputs

An output is an immutable object produced by a successful attempt.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Output identity |
| `job_id` | `uuid` | No | Parent job |
| `attempt_id` | `uuid` | Yes | Producing attempt |
| `stem_name` | `text` | No | Stable output label |
| `storage_key` | `text` | No | Output object key |
| `mime_type` | `text` | No | Output MIME type |
| `format` | `text` | No | Output format |
| `byte_size` | `bigint` | No | Object size |
| `duration_seconds` | `numeric(12,6)` | Yes | Output duration |
| `sample_rate` | `integer` | Yes | Output sample rate |
| `channels` | `smallint` | Yes | Output channel count |
| `checksum_sha256` | `text` | Yes | Integrity checksum |
| `metadata` | `jsonb` | No | Encoding or analysis metadata |
| `created_at` | `timestamptz` | No | Creation timestamp |

### job_events

Job events are append-only status and progress facts used for the timeline and audit trail.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `bigint` | No | Monotonic event identity |
| `job_id` | `uuid` | No | Parent job |
| `event_type` | `text` | No | Stable event name |
| `progress_percentage` | `smallint` | Yes | Optional progress snapshot |
| `payload` | `jsonb` | No | Redacted event data |
| `request_id` | `text` | Yes | Trace correlation identifier |
| `created_at` | `timestamptz` | No | Event timestamp |

### api_keys

API keys support machine and automation access. Only a hash is stored.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `uuid` | No | Key identity |
| `user_id` | `uuid` | No | Key owner |
| `name` | `text` | No | Operator label |
| `key_hash` | `text` | No | Secure one-way key hash |
| `prefix` | `text` | No | Safe display prefix |
| `scopes` | `text[]` | No | Explicit permissions |
| `expires_at` | `timestamptz` | Yes | Optional expiry |
| `revoked_at` | `timestamptz` | Yes | Revocation timestamp |
| `last_used_at` | `timestamptz` | Yes | Last successful use |
| `created_at` | `timestamptz` | No | Creation timestamp |

Plaintext API keys must never be persisted or logged.

### audit_logs

Audit logs are append-only compliance records. They must not be exposed to tenants without authorization and must not be mutable through application APIs.

| Column | Type | Null | Definition |
|---|---|---:|---|
| `id` | `bigint` | No | Monotonic audit identity |
| `actor_id` | `uuid` | Yes | Acting user |
| `api_key_id` | `uuid` | Yes | Acting machine credential |
| `action` | `text` | No | Stable event action |
| `resource_type` | `text` | No | Affected resource category |
| `resource_id` | `uuid` | Yes | Affected resource identity |
| `metadata` | `jsonb` | No | Redacted action context |
| `request_id` | `text` | Yes | Trace correlation identifier |
| `ip_address` | `inet` | Yes | Source address when lawful |
| `created_at` | `timestamptz` | No | Event timestamp |

## Referential Integrity

- `projects.owner_id` references `users.id` with `ON DELETE RESTRICT`.
- `project_members.project_id` references `projects.id` with `ON DELETE CASCADE`.
- `project_members.user_id` references `users.id` with `ON DELETE RESTRICT`.
- `audio_assets.project_id` references `projects.id` with `ON DELETE RESTRICT`.
- `processing_jobs.project_id` references `projects.id` with `ON DELETE RESTRICT`.
- `processing_jobs.asset_id` references `audio_assets.id` with `ON DELETE RESTRICT`.
- `job_attempts.job_id` references `processing_jobs.id` with `ON DELETE CASCADE`.
- `job_outputs.job_id` references `processing_jobs.id` with `ON DELETE CASCADE`.
- `job_events.job_id` references `processing_jobs.id` with `ON DELETE CASCADE`.
- `audit_logs.actor_id` and `audit_logs.api_key_id` use `ON DELETE SET NULL` to preserve immutable audit facts.

Project deletion is a workflow: soft-delete the project, block new submissions, expire presigned URLs, quarantine or delete assets by policy, and then remove the project according to the retention and erasure schedule.

## Required Constraints

```sql
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('user', 'support', 'admin'));

ALTER TABLE users ADD CONSTRAINT users_email_normalized_check
  CHECK (email = lower(btrim(email)));

ALTER TABLE projects ADD CONSTRAINT projects_status_check
  CHECK (status IN ('active', 'archived', 'deleted'));

ALTER TABLE project_members ADD CONSTRAINT project_members_role_check
  CHECK (role IN ('owner', 'editor', 'viewer'));

ALTER TABLE audio_assets ADD CONSTRAINT audio_assets_status_check
  CHECK (status IN ('pending_upload', 'uploading', 'available', 'invalid', 'deleting', 'deleted'));

ALTER TABLE audio_assets ADD CONSTRAINT audio_assets_byte_size_check
  CHECK (byte_size >= 0 AND byte_size <= 2147483648);

ALTER TABLE processing_jobs ADD CONSTRAINT processing_jobs_status_check
  CHECK (status IN ('queued', 'validating', 'processing', 'succeeded', 'failed', 'cancelled', 'expired'));

ALTER TABLE processing_jobs ADD CONSTRAINT processing_jobs_progress_check
  CHECK (progress_percentage BETWEEN 0 AND 100);

ALTER TABLE job_attempts ADD CONSTRAINT job_attempts_status_check
  CHECK (status IN ('running', 'succeeded', 'failed'));

ALTER TABLE model_releases ADD CONSTRAINT model_releases_status_check
  CHECK (status IN ('draft', 'validated', 'active', 'deprecated', 'retired'));
```

## Index Strategy

```sql
CREATE UNIQUE INDEX users_email_unique ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX projects_owner_status_idx ON projects(owner_id, status) WHERE deleted_at IS NULL;
CREATE INDEX project_members_user_idx ON project_members(user_id);
CREATE UNIQUE INDEX audio_assets_storage_key_unique ON audio_assets(storage_key);
CREATE INDEX audio_assets_project_status_idx ON audio_assets(project_id, status) WHERE deleted_at IS NULL;
CREATE INDEX processing_jobs_project_created_idx ON processing_jobs(project_id, created_at DESC);
CREATE INDEX processing_jobs_asset_created_idx ON processing_jobs(asset_id, created_at DESC);
CREATE INDEX processing_jobs_status_created_idx ON processing_jobs(status, created_at);
CREATE UNIQUE INDEX processing_jobs_idempotency_idx
  ON processing_jobs(project_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;
CREATE UNIQUE INDEX job_outputs_storage_key_unique ON job_outputs(storage_key);
CREATE INDEX job_outputs_job_idx ON job_outputs(job_id);
CREATE INDEX job_attempts_job_attempt_idx ON job_attempts(job_id, attempt_number);
CREATE INDEX job_events_job_created_idx ON job_events(job_id, created_at DESC);
CREATE INDEX audit_logs_actor_created_idx ON audit_logs(actor_id, created_at DESC);
CREATE INDEX audit_logs_resource_created_idx ON audit_logs(resource_type, resource_id, created_at DESC);
CREATE INDEX audit_logs_created_idx ON audit_logs(created_at DESC);
CREATE INDEX api_keys_user_idx ON api_keys(user_id);
CREATE UNIQUE INDEX api_keys_hash_unique ON api_keys(key_hash) WHERE revoked_at IS NULL;
```

Indexes must be reviewed with `pg_stat_statements` and `EXPLAIN (ANALYZE, BUFFERS)` for tenant and queue workloads before adding query-specific indexes.

## Queue and Worker Integration

The queue is not a database of record. RabbitMQ or Redis delivery can be used for work distribution, but the `processing_jobs`, `job_attempts`, and `job_events` tables remain authoritative for state.

Each queue message must include:

- `jobId`
- `projectId`
- `assetId`
- `pipelineType`
- `parametersVersion`
- `modelReleaseId` when applicable
- `storageKey`
- `idempotencyKey`
- `traceId`

The worker must:

1. Atomically claim or verify the job.
2. Validate the input and parameter payload.
3. Write a new attempt row.
4. Process and checkpoint progress.
5. Write output metadata and object checksums.
6. Transition the job to a terminal state exactly once.

The worker must never infer success solely from an acknowledgement. State transitions are committed only after the required output metadata and object writes are verified.

## Transactions and Concurrency

- Use transactions for job submission, asset registration, and status transitions.
- Use optimistic or row-level locking for status updates to prevent stale workers from overwriting a terminal state.
- Use `FOR UPDATE SKIP LOCKED` only for a database-backed claim fallback, never as a substitute for queue delivery guarantees.
- Use idempotency keys to deduplicate repeated API submissions.
- Use advisory locks for migrations or singleton maintenance operations.
- Never use the queue, cache, or job event stream as the long-term source of truth for billing or retention decisions.

## Partitioning and Retention

Initial deployment does not require partitioning. Partition append-only `job_events` and `audit_logs` only after sustained throughput warrants it and after a partition archive and backup strategy exists.

Recommended retention classes:

- Active project and asset metadata: retained while the project exists
- Completed job metadata: retained for the configured user or workspace retention period
- Job events and attempts: 30 to 365 days depending on compliance requirements
- Audit logs: 1 to 7 years depending on legal and contractual requirements
- Soft-deleted projects and assets: purge only after lifecycle and export obligations complete

Deletion jobs must be bounded, resumable, idempotent, and must preserve audit events required for compliance.

## Migrations

Migrations must be forward-compatible and reversible wherever practical:

- Use an explicit migration tool and numeric or timestamped migration names.
- Never rename or drop a column in the deploy step that first depends on the new application.
- Add nullable columns and constraints in separate phases.
- Backfill in bounded batches and verify row counts and invariants.
- Use `CREATE INDEX CONCURRENTLY` for production indexes when the migration tool supports transaction isolation requirements.
- Test migrations against a restored anonymized production snapshot.

## Security and Isolation

- Separate application, migration, read-replicas, and support database roles.
- Grant least privilege; application roles must not own or administer schemas.
- Enable encrypted connections and enforce certificate verification in production.
- Encrypt disks and snapshots and rotate database credentials through the secret manager.
- Apply row-level authorization in API and service logic until PostgreSQL tenant policies are introduced with tested context handling.
- Avoid logging SQL values or parameter documents containing filenames, prompt text, or sensitive metadata.
- Audit privileged data access and schema migrations.
- Maintain an anonymized, policy-compliant test data fixture rather than copying production database dumps.

## Availability and Operations

- Use streaming replication for a primary and read replica; direct read traffic to replicas only for safe read workloads.
- Use synchronous or near-synchronous replication according to recovery objectives.
- Run `pg_dump` logical backups and provider-managed snapshots; test restores regularly.
- Set connection pools per service and use transaction or serverless pooling according to deployment architecture.
- Monitor connection utilization, long transactions, lock waits, replication lag, dead tuples, cache hit ratio, slow queries, and disk capacity.
- Define recovery procedures for promotion, failover, replay, and partial object-storage incidents.

Initial service objectives should be agreed before launch. A production baseline should target at most 5 minutes of recovery-point loss and 15 minutes of recovery time for the transactional tier, subject to legal and customer commitments.

## Data Quality and Consistency

- Asset and job project ownership must agree; reject submissions whose asset and project do not belong together.
- Output metadata must match the object reported by storage and media probing.
- A terminal job must have no more than one successful attempt associated with active outputs.
- A job with status `processing` longer than the configured stale threshold must enter retry or operator-intervention workflow.
- Periodic reconciliation must detect orphaned objects, missing assets, missing outputs, stale jobs, and audit gaps.

## Implementation Acceptance Criteria

The database implementation is complete when:

- Migrations create all tables, constraints, indexes, and immutable audit structures.
- Shared TypeScript fields for `User`, `Project`, `AudioAsset`, `ProcessingJob`, and `JobOutput` match API projections.
- Presigned upload registration and asset confirmation are atomic and idempotent.
- Job submission and status transitions prevent duplicate work and stale worker writes.
- Tenant ownership checks are enforced for projects, assets, jobs, and outputs.
- Backups and restores are verified and runbooks are documented.
- Retention and deletion workflows are implemented and tested.
