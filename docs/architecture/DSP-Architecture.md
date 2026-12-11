# DSP Architecture - Core Audio Platform

## 1. Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform spans both client-side (browser/desktop) real-time previewing and server-side high-throughput batch processing. This document details the pipelines, modules, and execution environments.

## 2. Audio Processing Graph
The client-side audio processing graph is structured as a directed acyclic graph (DAG) managed via the Web Audio API:
- **Source Nodes**: HTML5 `<audio>` elements, `AudioBufferSourceNode` loaded via fetch/decode, or live microphone input streams (`MediaStreamAudioSourceNode`).
- **Processing Nodes**: Chain of custom `AudioWorkletNode` instances executing WebAssembly (WASM) DSP modules (EQ, compression, limiting, restoration filters).
- **Analysis & Metering Nodes**: `AnalyserNode` and custom worklet-based meters tapping into the graph for real-time FFT, waveform rendering, and LUFS metering without disrupting the audio stream.
- **Destination Node**: `AudioContext.destination` routing to the system hardware output.

## 3. Browser-Based DSP Pipeline
To enable real-time audio playback, scrubbing, previewing, and client-side light DSP/restoration directly in the browser without constant server roundtrips, the platform incorporates a robust client-side audio pipeline:

- **Web Audio API Graph**:
  - Acts as the foundational routing and mixing substrate in the browser.
  - Manages `AudioContext`, gain nodes, analyser nodes, and destination outputs.
- **AudioWorklet Nodes & Processing Graph**:
  - Custom DSP processing runs in dedicated real-time audio threads via `AudioWorkletProcessor`.
  - Avoids main-thread UI jank and audio stuttering by keeping sample-accurate buffer manipulation off the main JavaScript thread.
- **EQ Modules**:
  - Multi-band parametric EQ and filter modules implemented via WebAssembly (WASM) running inside AudioWorklets.
  - Provides real-time frequency shaping, high-pass/low-pass filters, and parametric shelf controls with zero audible latency during parameter automation.
- **Compressor Modules**:
  - Dynamic range compression, peak limiting, and sidechain processing implemented via WASM inside AudioWorklets for real-time control.
- **Limiter Modules**:
  - Brickwall limiting and transparent peak control implemented via WASM in AudioWorklets to prevent digital clipping during playback and real-time monitoring.
- **FFT Analysis**:
  - Fast Fourier Transform (FFT) frequency spectrum analysis implemented via WASM/AnalyserNodes within AudioWorklets to drive real-time graphical spectrum analysers, spectrograms, and frequency-dependent metering on the frontend UI.
- **Waveform Generation**:
  - Efficient client-side audio decoding and peak-envelope extraction using Web Audio API buffer decoding and multi-resolution peak calculation to render smooth, responsive waveform visualisations across zoom levels in the UI.
- **Offline Rendering**:
  - Utilisation of `OfflineAudioContext` for non-real-time, background rendering of complex DSP chains and audio stems directly in the browser before export or cloud sync.
- **WASM Integration**:
  - High-performance C++ and Rust DSP algorithms are compiled to WASM.
  - Loaded into the `AudioWorkletGlobalScope`, allowing near-native execution speed for real-time audio manipulation in the browser.
- **Off-Main-Thread Messaging & Ring Buffers**:
  - Utilises `MessagePort` and `SharedArrayBuffer` backed by lock-free Ring Buffers for zero-copy communication between the React/Next.js UI thread and the AudioWorklet thread.
  - Transmits parameter automation data (e.g., slider changes for filter cutoff) and visualisation data (FFT frequency bins) efficiently.

## 4. Server-Side Processing Engine
For heavy AI restoration models, multi-track mixing, and batch processing:
- **Worker Nodes (`/services/dsp-worker`)**:
  - Containerised Python/C++/Rust workers pulling tasks from the Message Broker.
  - Executes heavy PyTorch/TensorFlow AI models (noise suppression, stem separation, classical music restoration).
- **Storage Integration**:
  - Fetches raw audio from S3 object storage and writes processed multi-track outputs back with strict versioning.
