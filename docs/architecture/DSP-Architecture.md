# DSP Architecture - Core Audio Platform

## 1. High-Level DSP Architecture & Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform is engineered as a hybrid client-server ecosystem. It balances instantaneous, low-latency client-side audio previewing and rendering (via Web Audio API and WebAssembly) with high-throughput, GPU-accelerated server-side AI model inference and batch processing (via Python, C++, and Rust microservices).

- **Client-Side Real-Time Subsystem**:
  - Purpose: Real-time audio playback, interactive scrubbing, live parameter tweaking, waveform rendering, and lightweight DSP/restoration previewing without network roundtrips.
  - Core Technologies: Web Audio API, `AudioWorklet`, WebAssembly (WASM), and `SharedArrayBuffer` with lock-free ring buffers.
- **Server-Side Batch & AI Processing Engine**:
  - Purpose: Heavy neural network inference (noise suppression, stem separation, classical music restoration), multi-track mixing, and large file rendering.
  - Core Technologies: Containerised worker nodes (`/services/dsp-worker`), message brokers (RabbitMQ/Kafka), PyTorch/TensorFlow, and native C++/Rust binaries.

## 2. Audio Processing Graph
The client-side audio processing graph is structured as a directed acyclic graph (DAG) managed via the Web Audio API:
- **Source Nodes**: HTML5 `<audio>` elements