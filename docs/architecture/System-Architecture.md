# System Architecture - Core Audio Platform

## 1. Overview
The Core Audio Platform is designed as a modular, scalable microservices-based architecture optimised for low-latency audio processing, AI model inference, and real-time streaming/mixing.

## 2. High-Level Components
- **API Gateway**: Entry point for all client requests, authentication, and rate limiting.
- **Core Services**: User management, project management, and billing.
- **Processing Engine (DSP & AI)**: Worker nodes specialised in running C++/Rust DSP algorithms and Python-based AI models (PyTorch/TensorFlow).
- **Storage Layer**: Object storage (S3-compatible) for raw and processed audio files; PostgreSQL for relational metadata.
- **Message Broker**: RabbitMQ or Apache Kafka for asynchronous task queuing and inter-service communication.

## 3. Data Flow
1. Client uploads audio via the API Gateway to Object Storage.
2. An event is published to the Message Broker.
3. Processing workers pick up the task, fetch the audio, apply the requested DSP/AI pipelines, and write the output back to Object Storage.

## 4. Monorepo Structure
- `apps/`
  - `web/`: Next.js frontend application (user dashboard, project workspace, audio player).
  - `desktop/`: Tauri/Electron desktop wrapper (for offline/local processing).
- `services/`
  - `api-gateway/`: Main API gateway and routing service.
  - `core-service/`: User management, project management, and authentication business logic.
  - `dsp-worker/`: Audio processing worker nodes (C++/Rust/Python DSP & AI pipelines).
- `packages/`
  - `shared-types/`: Shared TypeScript/Python data models and API contracts.
  - `audio-utils/`: Shared audio utility libraries.
  - `config/`: Shared ESLint, TypeScript, and logging configurations.
- `docs/`
  - `architecture/`: Architecture decision records and system designs.
  - `prd/`: Product Requirements Documents for core and modules.
  - `sprints/`: Sprint plans and task breakdowns.
  - `prompts/`: AI agent system prompts.
  - `vision/`: Business model, product vision, and roadmap.

## 5. Internal Service Map
- **API Gateway (`/services/api-gateway`)**
  - Routes incoming HTTP/WebSocket traffic from `apps/web` and `apps/desktop`.
  - Handles JWT verification, rate limiting, and request forwarding to downstream internal services.
- **Core Service (`/services/core-service`)**
  - Manages users, authentication tokens, projects, and metadata persistence via PostgreSQL.
- **DSP Worker (`/services/dsp-worker`)**
  - Consumes tasks from the Message Broker.
  - Fetches raw audio from S3 storage, executes C++/Rust/Python audio pipelines, and uploads processed stems back to S3.

## 6. API Contracts
- **Protocol Standards**:
  - All external client-to-gateway communication uses REST over HTTPS and WebSockets for real-time job progress updates.
  - Internal service-to-service communication uses REST/gRPC payloads strictly typed via `packages/shared-types`.
- **Core Endpoints**:
  - `POST /api/v1/auth/login`: Authenticate user and issue JWT.
  - `POST /api/v1/projects`: Create a new project workspace.
  - `POST /api/v1/audio/upload-url`: Request a presigned S3 URL for direct audio upload.
  - `POST /api/v1/jobs`: Trigger an audio processing job (specifying pipeline type and audio asset ID).
  - `GET /api/v1/jobs/{id}`: Check processing job status and download links.

## 7. Shared Type Definitions
- **Location**: Defined within `packages/shared-types` and compiled/published for both TypeScript (frontend and Node.js services) and Python (DSP worker nodes).
- **Core Models**:
  - `User`: ID, email, role, created_at.
  - `Project`: ID, user_id, name, created_at, metadata.
  - `AudioAsset`: ID, project_id, filename, file_size, format, s3_key, status.
  - `ProcessingJob`: ID, project_id, asset_id, pipeline_type, status (queued, processing, completed, failed), progress_percentage, output_s3_keys, created_at, updated_at.

## 8. Technical Implementation Plan
- **Phase 1: Foundation & Core Services**
  - Set up monorepo structure, Docker Compose local environment, and CI/CD pipelines.
  - Implement authentication service (JWT, PostgreSQL) and API Gateway routing.
- **Phase 2: Storage & Processing Engine**
  - Integrate S3-compatible object storage for secure audio file uploads and downloads.
  - Implement message broker (RabbitMQ/Redis) and basic asynchronous worker nodes for audio ingestion.
- **Phase 3: DSP & AI Integration**
  - Integrate C++/Rust/Python processing pipelines into worker nodes.
  - Implement job status tracking and telemetry (OpenTelemetry, Prometheus).
- **Phase 4: Frontend & User Interface**
  - Develop Next.js web application for project workspaces, audio waveform visualisation, and dashboard management.

## 9. Risks and Assumptions
- **Assumptions**:
  - Users will have stable internet connectivity capable of uploading audio files up to 500MB within reasonable timeouts.
  - Target cloud infrastructure will provide adequate GPU scaling for AI-based audio restoration workloads.
- **Risks**:
  - *High latency during peak load*: Large concurrent audio uploads and heavy AI model inferences may strain message queues and worker capacity. (Mitigation: Implement horizontal pod autoscaling and chunked multipart uploads).
  - *Format compatibility issues*: Unusual or corrupted audio codecs from clients may cause worker crashes. (Mitigation: Implement strict validation and transcoding layers prior to queue ingestion).

## 10. Package Boundaries
- **Strict Dependency Direction**:
  - `apps/` and `services/` may depend on `packages/*`.
  - `packages/*` must not depend on any application or service in `apps/` or `services/`.
  - Shared packages should remain lightweight, framework-agnostic, and well-tested.
- **Cross-Service Communication**:
  - Services must communicate via well-defined REST/gRPC contracts or async message payloads defined within `packages/shared-types`. Direct database sharing between services is strictly prohibited.
