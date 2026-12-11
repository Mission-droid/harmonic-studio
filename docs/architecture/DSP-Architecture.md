# DSP Architecture - Core Audio Platform

## 1. High-Level DSP Architecture & Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform is engineered as a hybrid client-server ecosystem. It balances instantaneous, low-latency client-side audio previewing and rendering (via Web Audio API and WebAssembly) with high-throughput, GPU-accelerated server-side AI model inference and batch processing (via Python, C++, and Rust microservices).

- **Client-Side Real-Time Subsystem**:
  - Purpose: Real-time audio playback, interactive scrubbing, live parameter tweaking, waveform rendering, and lightweight DSP/restoration previewing without network roundtrips.
  - Core Technologies: Web Audio API, `AudioWorklet`, WebAssembly (WASM), and `SharedArrayBuffer` with lock-free ring buffers.
- **Server-Side Batch & AI Processing Engine**:
  - Purpose: Heavy neural network inference (noise suppression, stem separation, classical music restoration), multi-track mixing, and large file rendering.
  - Core Technologies: Containerised worker nodes (`/services/dsp-worker`), message brokers (RabbitMQ/Kafka), PyTorch/TensorFlow, and native C++/Rust binaries.

## 2. Shared DSP Modules: EQ
The Equalisation (EQ) module provides precise frequency shaping across both real-time client previewing and server-side batch rendering:
- **Filter Topologies**: Biquad filter implementations supporting peaking, low-shelf, high-shelf, low-pass, high-pass, and bandpass characteristics.
- **Coefficient Calculation**: Bilinear transform formulas computed in real-time or offline to map filter frequencies and Q factors to digital domain coefficients.
- **State Interpolation**: Parameter smoothing coefficients applied during filter gain, frequency, or Q adjustments to prevent audible zipper noise and clicks during interactive UI automation.

## 3. Shared DSP Modules: Compressor
The Dynamics Compressor module provides transparent dynamic range control, peak management, and punch enhancement across client and server environments:
- **Envelope Detection**: Peak and RMS detection algorithms with configurable attack and release time constants to track transient signals accurately.
- **Gain Computer**: Non-linear transfer function calculation supporting adjustable threshold, ratio, knee width, and makeup gain.
- **Sidechain Support**: External and internal sidechain filtering capabilities to allow frequency-conscious compression and ducking workflows.
