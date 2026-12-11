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
  - `api-gateway/`: Main API gateway