# Product Requirements Document: Core Platform

## 1. Introduction
The Core Platform provides the foundational infrastructure, authentication, project management, file handling, and orchestration capabilities required by all specialised audio cleaning and restoration modules.

## 2. Objectives
- Provide secure user authentication and multi-tenant organisation management.
- Establish reliable file upload, storage, and retrieval mechanisms for large audio assets.
- Deliver a robust task orchestration framework to manage CPU-heavy and GPU-heavy DSP/AI jobs.

## 3. Key Features
- **User Authentication & Authorisation**: OAuth2/JWT-based secure login and role-based access control.
- **Project Workspace**: 
  - Ability to create, update, archive, and delete dedicated project workspaces.
  - Group multiple audio assets and stems into logical project folders and nested sub-folders.
  - Manage processing pipelines and track version history of processed audio assets within the workspace.
  - Collaborative sharing permissions for team members within organisations.
- **Job Management Dashboard**: Real-time tracking of audio processing tasks (queued, processing, completed, failed).
- **Storage & Streaming**: Secure temporary storage and streaming playback of processed audio outputs.
- **Export Capabilities**:
  - **Multi-Format Support**: Export processed audio and stems in WAV (16/24/32-bit), FLAC, and high-bitrate MP3/AAC.
  - **Stem Bundling**: Package multi-track restoration outputs (e.g., vocals, accompaniment, noise stems) into compressed ZIP archives with secure presigned download links.
  - **Metadata Tagging**: Automatically embed ID3/FLAC metadata tags (title, artist, album, processing profile applied) into exported audio assets.
  - **Client & Server Rendering**: Support instant browser-based export rendering via WASM/OfflineAudioContext for lighter tasks, alongside robust background server-side rendering for heavy AI batch jobs.
- **Presets Management**:
  - **Factory Presets**: Pre-configured processing profiles (e.g., Podcast Voice Enhancement, Vinyl Restoration, Live Concert Mastering) tailored for common audio cleanup scenarios.
  - **User-Defined Presets**: Ability for users to save, update, share, and delete custom parameter configurations for EQs, compressors, limiters, and AI restoration pipelines.
- **Audit Logging**:
  - Comprehensive logging of security events (logins, failed authentication attempts, password changes).
  - Tracking of resource lifecycle events (project creation, audio asset uploads, job execution, file exports) for accountability, troubleshooting, and compliance.

## 4. Technical Constraints & Limits
- **Supported Audio Formats**: WAV, FLAC, MP3, AIFF, AAC (uncompressed preferred for processing pipelines).
- **File Size Limits**: Up to 2GB per individual audio upload (supporting long-form recordings up to 2 hours).
- **Rate Limiting**: API request throttling applied per user/tier to prevent resource exhaustion.

## 5. Non-Functional Requirements
- High availability and horizontal scalability for worker nodes.
- Secure handling and encryption of user audio data at rest and in transit.
- API response times under 200ms for standard CRUD operations.
- Graceful degradation and clear user notification if processing workers fail or time out.

## 6. Document Status
- **Status**: Approved for Sprint 1 execution.
- **Version**: 1.6
