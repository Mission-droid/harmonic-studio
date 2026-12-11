# AI Architecture Specification

## Status

This document describes the production AI and inference architecture for Harmonic Studio. The repository currently contains foundational audio utilities and architecture documentation, but server-side inference workers and model-serving infrastructure are not yet implemented. This specification distinguishes the target system from the current repository state and provides implementation and operational requirements.

## Scope

The AI subsystem provides:

- Speech noise suppression and reverberation removal
- Vocal and instrumental stem separation
- Audio restoration, including MP3 artifact remediation and classical-music restoration
- Source separation and processing pipelines
- Optional transcription or semantic analysis when enabled
- Model-assisted analysis that supports, but never replaces, deterministic DSP processing

All AI features operate within the media-processing control plane described in `System-Architecture.md`, `DSP-Architecture.md`, and `Database-Schema.md`.

## Architectural Principles

1. **Audio data is immutable at ingestion.** Jobs read from a source object and write versioned outputs; they do not mutate source assets.
2. **Pipelines are deterministic inputs.** A job pins parameters and model-release identifiers so results can be reproduced.
3. **The worker is replaceable.** Job state and artifacts survive worker restarts and rescheduling.
4. **Deterministic DSP and AI remain separable.** DSP can run before, during, or after inference according to a validated pipeline graph.
5. **Inference is asynchronous.** Interactive previews use bounded lightweight processing; expensive jobs use durable queue consumers.
6. **Model artifacts are signed, versioned, and pinned.** A deployed model is never selected by an unqualified mutable name.
7. **Outputs are untrusted external content.** Storage, format, metadata, and model events are validated before publication.
8. **Failures are explicit.** Retryability, timeout, cancellation, and degraded behavior are modeled in the job state machine.

## Target Component Architecture

```mermaid
flowchart LR
    C[Web or Desktop Client] --> G[API Gateway]
    G --> A[Asset API]
    G --> J[Job API]
    A --> S[(S3 Object Storage)]
    A --> P[(PostgreSQL)]
    J --> P
    J --> Q[(RabbitMQ)]

    Q --> W[Inference Workers]
    W --> S
    W --> R[(Model Registry)]
    W --> P
    W --> M[Metrics, Traces, Logs]

    subgraph Cache
        Redis[(Redis)]
    end

    J --> Redis
    W --> Redis
```

### API Gateway

The gateway authenticates the caller, authorizes project access, validates request schemas, generates upload and download URLs, and creates processing jobs. It must not perform inference or inspect raw audio payloads.

### Job and Core Services

The core service owns project and asset state, job submission, status transitions, output registration, and cancellation. It validates parameters and resolves a model release before publication to RabbitMQ.

### Queue

RabbitMQ is the initial work-distribution mechanism. Redis can support short-lived claim state, status fan-out, and deduplication but is not the durable job ledger.

### Inference Workers

Workers consume pipeline jobs, download immutable inputs, load pinned model releases, execute stages, verify outputs, upload versioned artifacts, and report state. GPU workers and CPU workers must be deployable independently.

### Model Registry

The registry stores model artifacts, hashes, manifests, compatibility constraints, and release metadata. It may be implemented by an object registry plus PostgreSQL `model_releases`, or a dedicated registry service.

### Object Storage

Object storage holds source media and output stems. Storage keys follow:

```text
projects/{projectId}/assets/{assetId}/{filename}
projects/{projectId}/jobs/{jobId}/outputs/{attemptId}/{stemName}.{format}
projects/{projectId}/models/{modelName}/{version}/...
```

Artifacts use server-side encryption and bucket or prefix policies that prevent cross-project access.

## Processing Pipeline

```mermaid
sequenceDiagram
    participant User
    participant API as API Gateway
    participant DB as PostgreSQL
    participant Queue as RabbitMQ
    participant Worker
    participant Storage as Object Storage
    participant Registry as Model Registry

    User->>API: Submit processing job
    API->>DB: Validate project, asset, parameters
    API->>DB: Insert queued job and idempotency record
    API->>Queue: Publish job envelope
    Worker->>Queue: Ack after claim or fetch
    Worker->>DB: Create attempt and set processing
    Worker->>Storage: Download source
    Worker->>Registry: Resolve and verify model release
    Worker->>Worker: Probe, pre-process, infer, post-process
    Worker->>Storage: Upload versioned output objects
    Worker->>DB: Verify output metadata and set succeeded
    API-->>User: Status and presigned output URLs
```

### Stage Contract

Every pipeline stage has a typed contract:

- `stageId`: stable pipeline stage identifier
- `stageVersion`: contract version
- `inputFormat`: expected channels, sample rate, container, and PCM properties
- `outputFormat`: exact output contract
- `parametersSchema`: JSON Schema for stage parameters
- `modelReleaseId`: optional immutable model identity
- `runtimeRequirements`: CPU, GPU, memory, and acceleration requirements
- `timeout`: stage-level deadline
- `retryPolicy`: retry class and attempt limit
- `qualityChecks`: required output invariants

Stages must produce either complete output metadata or a typed failure. Partial outputs must remain private and be cleaned up or marked `unpublished`.

### Pre-Processing

Pre-processing is deterministic and includes:

- Container and codec probing
- Duration and channel validation
- Sample-rate normalization when the pipeline requires it
- Channel-layout normalization
- Audio decoding to a canonical PCM representation
- LUFS or peak measurement for guardrails
- Corruption, silence, clipping, and input-length checks

A 2-hour or 2 GiB asset must not be loaded as one unbounded buffer. Workers must use streaming, chunking, or memory-mapped processing and release intermediate buffers promptly.

### Inference

Inference uses a runtime-specific adapter around a pinned model artifact. The adapter owns:

- Model download and checksum verification
- Runtime initialization
- Input tensor conversion
- Device placement
- Chunk overlap and streaming
- Output denormalization
- Resource cleanup
- Runtime telemetry

The output must be reproducible from the stored pipeline configuration and model release, apart from explicitly documented stochastic operations.

### Post-Processing

Post-processing verifies that inferred content is valid and combines deterministic DSP with model output:

- Channel and sample-rate restoration
- Peak and loudness guardrails
- DC offset and clipping checks
- Fade-in or overlap handling
- Encoding to requested format
- SHA-256 checksum generation
- Optional preview waveform and metadata extraction

## Pipeline Types

The initial pipeline registry should include:

| Pipeline | Purpose | Runtime strategy |
|---|---|---|
| `verbal_cleanup` | Speech noise, de-ess, and reverb reduction | WASM preview; ONNX or PyTorch server batch |
| `stem_separation` | Vocals, accompaniment, drums, bass, and stems | GPU batch inference |
| `mp3_restore` | Lossy codec artifact and bandwidth restoration | Hybrid DSP and model stages |
| `classical_restore` | Click, pop, hum, and rumble remediation | Hybrid DSP and model stages |
| `dj_mix_analysis` | Tempo, beat, key, and section analysis | CPU or GPU analysis worker |
| `loudness_analysis` | LUFS, RMS, true peak, and range measurements | Deterministic CPU processing |

Model names and pipeline names are separate identifiers. A pipeline may run multiple model releases or none.

## Model Lifecycle

### Release States

- `draft`: artifact and metadata exist but no production job may select it
- `validated`: automated and human quality gates pass
- `active`: one or more production pipelines may resolve it
- `deprecated`: existing jobs may complete, but new jobs require migration
- `retired`: no new or replayed jobs may use it

### Registration

Model registration requires:

- Semantic or immutable version
- Artifact URI and SHA-256 digest
- Runtime and framework versions
- Supported sample rates and channel layouts
- Input and output tensor or audio contracts
- License and usage classification
- Memory and accelerator requirements
- Evaluation metrics and known limitations
- Reproducible training or conversion provenance when available

### Promotion

Promote a model only after:

1. Unit tests cover preprocessing and tensor contracts.
2. Integration tests run the complete storage and queue path.
3. Evaluation fixtures cover representative genres and noisy or silent inputs.
4. Quality and regression thresholds are measured.
5. Resource limits and cancellation behavior are verified.
6. Security, licensing, and bias reviews are complete.
7. Rollback to the prior active release is possible.

### Artifact Security

- Verify artifact signatures or checksums before loading.
- Store artifacts on a private model bucket or registry.
- Use short-lived worker credentials scoped to the required artifact prefix.
- Disable network access from inference containers except approved endpoints.
- Prevent model files or outputs from being returned through public API paths.
- Scan model and container artifacts in CI and registries.

## Queue Contract

Messages must be small, signed by the trusted API boundary, and reference object storage instead of embedding audio or parameters larger than needed.

```json
{
  "jobId": "uuid",
  "projectId": "uuid",
  "assetId": "uuid",
  "pipelineType": "verbal_cleanup",
  "pipelineVersion": "1",
  "modelReleaseId": "uuid",
  "parametersVersion": "1",
  "parameters": {},
  "storageKey": "projects/uuid/assets/uuid/source.wav",
  "idempotencyKey": "caller-or-service-generated-key",
  "traceId": "trace-id",
  "attemptNumber": 1,
  "submittedAt": "2026-01-01T00:00:00Z"
}
```

Queue requirements:

- Use durable queues and persistent messages where supported.
- Use explicit acknowledgements only after an attempt stage is durably recorded.
- Dead-letter retryable and terminal failures.
- Set per-stage and end-to-end deadlines.
- Use a prefetch of one or another bounded value for expensive GPU work.
- Use a dead-letter alert rather than silently dropping failed jobs.
- Deduplicate by job ID and attempt number.
- Redact audio filenames and parameter contents from queue logs.

## State and Error Handling

The API and database treat processing state as authoritative. Workers must send typed progress events and terminal outcomes.

| Error class | Retryable | Behavior |
|---|---:|---|
| Transient storage outage | Yes | Backoff with bounded retries |
| Queue delivery failure | Yes | Redelivery or dead-letter processing |
| Worker eviction or crash | Yes | Reclaim attempt if within max attempts |
| Invalid media or codec | No | Terminal `failed` with `INVALID_MEDIA` |
| Parameter validation failure | No | Terminal `failed` with `INVALID_PARAMETERS` |
| Unsupported channel layout | No | Terminal `failed` with `UNSUPPORTED_FORMAT` |
| Model artifact unavailable | Conditional | Retry if registry is transient; otherwise model outage |
| GPU out of memory | Conditional | Retry on larger worker or fail with resource guidance |
| Cancellation | No | Terminal `cancelled` and cleanup |
| Output verification failure | Conditional | Retry before terminal `OUTPUT_INVALID` |

Retries must use exponential backoff with jitter. No stage should retry indefinitely. Retryable model failures must be separated from permanent quality or schema failures.

## Cancellation

Cancellation is cooperative. The API sets the database and queue control state, and workers poll or receive a cancellation signal at safe boundaries.

A worker must:

- Stop taking new chunks after a cancellation request.
- Close model and decoder sessions.
- Delete private partial output objects.
- Record `cancelled` once, not `failed`.
- Preserve the latest valid progress event for audit.

## Client-Side Preview Architecture

Lightweight inference and DSP run in an isolated browser thread. It does not contact server-side models unless an explicit feature requires it.

### Browser Runtime

- Use Web Audio API and `AudioWorkletProcessor` for real-time processing.
- Use `SharedArrayBuffer` only with the required cross-origin isolation headers.
- Use WebAssembly for CPU-DSP modules that must stay identical across preview and export.
- Use Web Workers for peak extraction, STFT analysis, and metadata computation.
- Use MessagePort or typed worker messages for bounded parameter updates.
- Do not run remote inference jobs directly from the main thread.

### Preview Boundaries

- Target no more than 10 ms DSP round-trip where DSP conditions allow.
- Keep preview models below the memory and startup limits of supported devices.
- Degrade gracefully to CPU or disabled preview when WASM or hardware constraints prevent it.
- Mark preview output as non-authoritative and do not overwrite server-generated job outputs.
- Keep preview parameter ranges identical to server-side validation ranges.

The existing `@harmonic/audio-utils` package provides waveform peak extraction, LUFS calculation, and spectral gating primitives. These utilities are the preferred starting point for shared client-side analysis.

## GPU and Resource Management

- Pin GPU runtime and accelerator library versions in container images.
- Configure memory limits and GPU shard placement explicitly.
- Prevent one job from monopolizing a GPU by queue partitioning or worker concurrency limits.
- Set a maximum batch size and maximum input duration for each model release.
- Warm up required models without retaining more than the configured model count.
- Evict least-recently-used models only when memory and in-flight jobs permit.
- Track GPU utilization, memory, occupancy, temperature, and driver errors.
- For CPU fallback, throttle queue consumers and reject new GPU jobs according to capacity policy.

## Security

### Tenant Isolation

Every storage and database operation must prove project ownership. Workers must receive the minimum project context required and must not accept a caller-supplied storage key without verifying project and asset relationships.

### Media Safety

- Decode media in isolated workers or containers.
- Limit codecs, containers, file sizes, durations, decompression ratios, and metadata sizes.
- Store source and output objects in private buckets.
- Generate presigned URLs with short lifetimes and narrowly scoped operations.
- Delete temporary decoded PCM and intermediate artifacts after processing.
- Strip or escape untrusted filenames and metadata before logs or API responses.

### Model and Prompt Safety

Models must not receive secrets or tenant credentials. Prompt-like fields, if introduced later, must be validated, audited, and treated as untrusted text. Generated text must not execute commands or be used as authorization input.

### Supply Chain

- Build worker images reproducibly and pin framework versions.
- Scan container images and Python dependencies.
- Verify model artifacts.
- Restrict registries and inference networks by IAM and network policy.
- Sign and attest release images and manifests.

## Observability

### Traces

Propagate `traceId`, `jobId`, `attemptId`, `modelReleaseId`, and `pipelineType` through API, queue, worker, and storage operations.

### Metrics

Minimum metrics:

- Queue depth and oldest message age
- Claim and acknowledgement latency
- Jobs submitted, active, succeeded, failed, cancelled, and expired
- Attempt count and retry count
- Stage duration and end-to-end duration
- Input and output bytes
- GPU utilization and memory
- Model load, inference, preprocessing, and post-processing time
- Storage download and upload time
- Worker availability and pod restarts
- Dead-letter volume
- Cache hit and miss rate

### Logs

Logs must be structured JSON and include service, environment, trace ID, job ID, attempt ID, stage, and terminal error code. Logs must not include plaintext audio, API keys, presigned URLs, credentials, or unredacted user filenames.

### Quality Signals

Track model quality through evaluation jobs and fixture results:

- Speech intelligibility or selected objective metric
- Noise and reverberation reduction score
- Stem separation separation metric
- True peak and loudness compliance
- Silence, clipping, and channel mismatch rate
- Artifact and hallucination rates
- Human quality sample score when available

## Reliability and Scaling

### Queue Scaling

Scale CPU and GPU workers independently using queue depth and oldest-message age. Add stabilization and cooldown behavior to avoid pod thrashing.

### Worker Scaling

Workers must handle SIGTERM by stopping claims, finishing only interruptible work, and requeuing or deferring unfinished jobs. Pod or VM replacement must not leave a job permanently in `processing`; stale-job reconciliation must recover or retry it.

### Model Memory

Load one model at a time or an explicit bounded set according to accelerator memory. Separate models with incompatible dependencies into separate worker pools.

### Storage

Use multipart upload and ranged download where supported. Add integrity validation to every copy and encode. Output object operations must be idempotent because retries can recreate artifacts.

### Capacity Targets

Initial deployment targets must be derived from measured RTF (real-time factor) and max input duration. Do not publish capacity guarantees without load testing.

Required pre-launch benchmarks:

- 1 minute, 10 minute, 1 hour, and 2 hour source audio
- Mono, stereo, and multichannel sources where supported
- CPU and GPU worker paths
- 44.1 kHz and 48 kHz inputs
- Lossy and lossless formats
- Maximum and minimum file sizes
- Queue burst and sustained throughput
- Worker cancellation and failure recovery
- Storage outage and queue outage behavior

## Deployment

### Container Images

- Separate API, core, queue consumer, CPU inference, and GPU inference images.
- Use minimal runtime images and non-root users.
- Use read-only application filesystems where worker design permits.
- Mount ephemeral scratch storage for decoding and inference.
- Mount models through a read-only volume or verified registry pull.
- Set health, readiness, and startup probes appropriate to GPU initialization.

### Configuration

Configuration must come from environment variables or a secret manager. Required configuration groups:

- Database and Redis endpoints
- RabbitMQ endpoints and credentials
- S3 endpoints and buckets
- Model registry and cache location
- Worker concurrency and resource limits
- Retry and timeout policy
- Telemetry exporter endpoint

Production secrets must not be embedded in Docker Compose or committed configuration.

## Testing Strategy

### Unit Tests

- Parameter and media format validation
- Pipeline stage contracts
- Model artifact checksum validation
- State-transition enforcement
- Chunk overlap and output stitching
- LUFS and true-peak calculations
- Queue envelope serialization and redaction

### Integration Tests

- API to queue to worker to storage to database flow
- Duplicate job submissions
- Worker retry and dead-letter behavior
- Cancellation and stale-job recovery
- Presigned upload and output URL authorization
- Cross-project access denial
- Model promotion and downgrade

### Model Evaluation

Maintain a versioned fixture corpus and expected tolerances for:

- Noise-only and speech samples
- Music and classical recordings
- Heavy codecs and resampled audio
- Silence and near-silence
- Clipping, hum, and pop artifacts
- Short and multi-hour inputs

Evaluation must run in CI or a gated model registry pipeline. Threshold failures block promotion.

### Chaos and Resilience

Test worker termination, queue restart, database failover, storage throttling, model registry outage, GPU OOM, and stale worker acknowledgements before production launch.

## API Behavior

Processing endpoints must expose:

- Submission with project and asset IDs
- Pipeline and parameters
- Idempotency key
- Job status and progress
- Attempt and stage summary
- Output metadata and short-lived download URLs
- Cancellation
- Typed error code and safe message

Endpoints must never return storage credentials or raw internal model errors.

## Privacy and Retention

- Source and output objects share project retention and deletion policies.
- Processing intermediates have short retention and must be deleted after attempts end.
- Model telemetry must not store audio snippets unless separately authorized.
- Audit logs must record model-release selection and configuration changes.
- Retention jobs must delete database metadata and object storage content consistently, with resumable reconciliation.

## Implementation Acceptance Criteria

The AI subsystem is production-ready when:

- A submitted job is durable, authorized, idempotent, and pinned to model and pipeline versions.
- Workers can restart without losing or duplicating terminal job state.
- Outputs are verified, checksummed, private, and linked to immutable storage objects.
- Model releases require validated manifests and signed or checksummed artifacts.
- Client preview behavior and server processing share validation and DSP contracts where applicable.
- GPU and CPU capacity are isolated and automatically bounded.
- Queue, worker, model, storage, and database telemetry are correlated by trace and job IDs.
- Cancellation and stale-job reconciliation are implemented and tested.
- Security, supply-chain, retention, and deletion policies are enforced.
- Load, recovery, evaluation, and chaos tests pass against production-like assets and infrastructure.
