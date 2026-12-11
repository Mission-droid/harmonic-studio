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

## 4. Shared DSP Modules: Limiter
The Brickwall Limiter module provides absolute peak control and clipping prevention across both real-time monitoring and final file exports:
- **Lookahead Buffer**: Implements a small sample delay buffer (typically 1.5ms to 5ms) to anticipate incoming transients and apply gain reduction preemptively without digital distortion.
- **Attack & Release Ballistics**: Ultra-fast attack times combined with programme-dependent release profiles to maximise perceived loudness while maintaining sonic transparency.
- **Inter-Sample Peak (ISP) Control**: Oversampling stages to detect and suppress inter-sample peaks generated during digital-to-analog conversion.

## 5. Shared DSP Modules: Noise Reduction
The Noise Reduction module provides background noise suppression, stationary hum removal, and spectral gating across both client-side preview and server-side batch pipelines:
- **Spectral Subtraction & Gating**: Analyses noise floor profiles during silent passages to dynamically attenuate noise frequencies without introducing musical noise artifacts.
- **Adaptive Thresholding**: Tracks changing noise floors over time to maintain optimal signal-to-noise ratio in challenging field recordings.
- **AI/WASM Hybrid Execution**: Lightweight spectral gates run via WASM in real-time preview, while advanced deep neural network (DNN) noise suppression models execute on server-side worker nodes.

## 6. Shared DSP Modules: Stereo Processing
The Stereo Processing module provides spatial manipulation, imaging control, and mid-side (M/S) balancing across client and server environments:
- **Mid-Side Encoding & Decoding**: Converts left/right (L/R) stereo signals into mid (sum) and side (difference) components for independent processing and spatial enhancement.
- **Stereo Widening & Narrowing**: Adjusts the balance between mid and side channels to expand or narrow the perceived stereo image width safely without introducing phase cancellation issues.
- **Balance & Pan Laws**: Implements constant-power panning and channel balancing algorithms to ensure smooth level transitions during stereo spatial positioning.

## 7. Package Structure
- `packages/audio-utils/`: Shared utility functions, windowing functions, FFT wrappers, and buffer management helpers used by both client and server packages.
- `packages/shared-types/`: Shared TypeScript and Python interfaces defining audio job payloads, DSP parameter schemas, and WebSocket message contracts.

## 8. Service Boundaries
- **DSP Worker Isolation (`/services/dsp-worker`)**: Encapsulates all heavy C++/Rust/Python audio processing routines. Isolated from direct database access; communicates strictly via asynchronous message brokers (RabbitMQ/Kafka) and S3 object storage URLs.
- **API Gateway Interface**: Exposes controlled endpoints for job submission and status polling, protecting internal DSP worker nodes from direct client exposure.

## 9. Sequence Diagrams

### 9.1 Client-Side Real-Time DSP Preview Flow
