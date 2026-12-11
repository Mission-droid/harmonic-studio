# DSP Architecture - Core Audio Platform

## 1. High-Level DSP Architecture & Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform is engineered as a hybrid client-server ecosystem. It balances instantaneous, low-latency client-side audio previewing and rendering (via Web Audio API and WebAssembly) with high-throughput, GPU-accelerated server-side AI model inference and batch processing (via Python, C++, and Rust microservices).

- **Client-Side Real-Time Subsystem**:
  - Purpose: Real-time audio playback, interactive scrubbing, live parameter tweaking, waveform rendering, and lightweight DSP/restoration previewing without network roundtrips.
  - Core Technologies: Web Audio API, `AudioWorklet`, WebAssembly (WASM), and `SharedArrayBuffer` with lock-free ring buffers.
- **Server-Side Batch & AI Processing Engine**:
  - Purpose: Heavy neural network inference (noise suppression, stem separation, classical music restoration), multi-track mixing, and large file rendering.
  - Core Technologies: Containerised worker nodes (`/services/dsp-worker`), message brokers (RabbitMQ/Kafka), PyTorch/TensorFlow, and native C++/Rust binaries.

## 2. Web Audio API Architecture
The Web Audio API architecture forms the backbone of the client-side audio engine, providing low-latency routing, synthesis, and mixing:
- **AudioContext Management**: Singleton lifecycle management of the main `AudioContext`, handling sample rate matching, suspend/resume states on user interaction, and hardware fallback.
- **Node Graph Topology**: Explicit separation of source nodes, processing worklets, analysis taps, and master destination nodes.
- **Gain & Routing Control**: Master and track-level volume controls, panning nodes, and auxiliary send/return buses for effects processing.

## 3. AudioWorklet Architecture
The AudioWorklet architecture provides sample-accurate, low-latency DSP processing executed off the main JavaScript thread:
- **AudioWorkletGlobalScope**: Dedicated real-time audio rendering thread environment running custom processors without garbage collection pauses or UI jank.
- **MessagePort Communication**: Bidirectional asynchronous messaging between the React/Next.js main thread and AudioWorklets for parameter changes, load status, and configuration updates.
- **Lock-Free Ring Buffers**: Zero-copy data exchange using `SharedArrayBuffer` and atomic ring buffers to stream spectral analysis data, peak meters, and waveform data back to the UI thread efficiently.

## 4. Real-Time DSP Chain Design
The real-time client-side DSP chain follows a strict serial and parallel topology optimized for transparency and artifact-free processing:
- **Signal Flow Order**: Input Source -> High-Pass/Low-Pass Filters -> Multi-Band Parametric EQ -> Dynamics Compression -> Brickwall Limiter -> Output Destination.
- **Bypass and Automation**: Each node supports instantaneous sample-accurate bypass switching and parameter interpolation via smooth smoothing coefficients to eliminate zipper noise during slider adjustments.
- **Latency Compensation**: Minimisation of internal block sizes (typically 128 samples per render quantum) to achieve sub-10ms round-trip latency.
