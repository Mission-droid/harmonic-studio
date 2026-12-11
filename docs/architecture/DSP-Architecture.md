# Digital Signal Processing (DSP) Architecture Specification - Harmonic Studio

## 1. Overview & Core Philosophy
The Digital Signal Processing (DSP) architecture of Harmonic Studio is engineered as a high-performance, hybrid client-server ecosystem. It bridges low-latency, real-time client-side previewing (powered by the Web Audio API, WebAssembly, and AudioWorklets) with high-throughput, GPU-accelerated server-side AI model inference and batch rendering (powered by C++, Rust, and Python microservices).

## 2. Audio Processing Graph
The client-side audio processing engine is structured as a directed acyclic graph (DAG) managed via the Web Audio API to ensure sample-accurate routing, low latency, and modular expandability:
- **Source Nodes**: 
  - HTML5 `<audio>` and `<video>` media elements.
  - `AudioBufferSourceNode` populated via asynchronous file decoding (`AudioContext.decodeAudioData`).
  - `MediaStreamAudioSourceNode` for live microphone or audio input streams.
- **Processing Nodes (AudioWorklet Nodes)**:
  - A chain of custom `AudioWorkletNode` instances executing WebAssembly (WASM) compiled C++ and Rust DSP modules (parametric EQ, dynamics compression, brickwall limiting, and spectral noise reduction).
- **Analysis & Metering Taps**:
  - `AnalyserNode` and custom worklet-based meters tapping into the graph to stream real-time FFT frequency data, waveform peak envelopes, and LUFS loudness metrics without interrupting or delaying the main audio signal path.
- **Master Destination Node**:
  - `AudioContext.destination` routing the final processed signal to the system hardware output device (speakers or headphones).

## 3. Client-Side Real-Time Subsystem & AudioWorklet Architecture
To ensure interactive scrubbing, zero-latency parameter adjustments, and instant feedback without network roundtrips, the browser/desktop client runs a dedicated audio rendering engine.

### 3.1 Web Audio API Graph
- **AudioContext Management**: Singleton lifecycle management handling sample rate matching (44.1kHz / 48kHz), user-interaction resume policies, and hardware fallback.
- **Node Topology**: Directed Acyclic Graph (DAG) separating source nodes, processing worklets, analysis taps, and master destination nodes.

### 3.2 AudioWorklet & Off-Main-Thread Processing Architecture
- **AudioWorkletGlobalScope**: Dedicated real-time audio thread environment running custom `AudioWorkletProcessor` instances free from garbage collection pauses, main-thread blocking, or UI jank.
- **MessagePort Communication**: Asynchronous bidirectional messaging channel between the React/Next.js main thread and AudioWorklet processors for dynamic parameter automation, loading states, and configuration updates.
- **Lock-Free Ring Buffers & SharedArrayBuffer**: Zero-copy data exchange using `SharedArrayBuffer` backed by lock-free atomic ring buffers to stream spectral analysis bins, waveform envelope peaks, and metering statistics back to the UI thread efficiently at 60fps.

### 3.3 Real-Time DAW DSP Chain
- **Signal Flow Order**: Input Source -> High/Low-Pass Filters -> Multi-Band Parametric EQ -> Dynamics Compressor -> Brickwall Limiter -> Output Destination.
- **Parameter Interpolation**: Smoothing coefficients applied during parameter automation to completely eliminate zipper noise and clicks.
- **Latency Optimisation**: Internal block sizes of 128 samples per render quantum to achieve sub-10ms round-trip latency.

## 4. Offline Rendering Pipeline
The offline rendering pipeline provides non-real-time, background audio rendering for exports, previews, and complex DSP chains without stuttering or dropouts:
- **OfflineAudioContext Instantiation**: Configured with target sample rates (e.g. 44.1kHz, 48kHz), channel counts, and exact buffer lengths matching export specifications.
- **Background Buffer Processing**: Stems and audio assets are processed through the complete serial/parallel DSP and restoration graph in a background thread.
- **Export & Encoding**: Rendered PCM buffers are extracted, encoded into target audio formats (WAV, FLAC, MP3, AAC), and bundled for download or cloud synchronisation.

## 5. Server-Side Batch & AI Processing Engine
For heavy deep learning restoration models, multi-track stem separation, and large file rendering (up to 2GB / 2 hours):
- **Worker Nodes (`/services/dsp-worker`)**: Containerised Python/C++/Rust workers pulling tasks asynchronously from message brokers (RabbitMQ/Redis).
- **AI Pipelines**: GPU-accelerated PyTorch/ONNX models for vocal isolation, spectral restoration, and classical artifact removal.
- **Storage Integration**: Fetches raw audio from S3 object storage and writes processed multi-track output bundles back with strict versioning.

## 6. Shared DSP Modules & Algorithms
Consistency between client preview and server export is maintained via shared algorithms:
- **EQ**: Biquad filters supporting peaking, shelving, and bandpass characteristics with bilinear transform coefficient calculation.
- **Compressor**: Peak and RMS envelope detectors with configurable attack, release, threshold, ratio, and knee width.
- **Limiter**: Lookahead buffer delay (1.5ms - 5ms) combined with ultra-fast attack ballistics and inter-sample peak (ISP) suppression.
- **Noise Reduction**: Spectral subtraction and gating for real-time Web Audio alongside advanced DNN noise suppression on server workers.
- **Stereo Processing**: Mid-Side (M/S) encoding/decoding, stereo widening, and constant-power panning laws.

## 7. Metering & Visualisation Architecture
- **LUFS Metering (ITU-R BS.1770-4)**: Integrated, short-term (3s), and momentary (400ms) loudness calculations with K-weighting filters.
- **True Peak & RMS**: Oversampled peak detection and fast RMS ballistics.
- **Waveform & Spectrogram Generation**: Multi-resolution peak-envelope extraction and Short-Time Fourier Transform (STFT) FFT bin calculations offloaded to Web Workers.

## 8. Module Integration Points
- **Verbal Audio Cleaner**: Speech enhancement, de-essing, and room reverb removal.
- **MP3 Cleaner Restorer**: Psychoacoustic artifact removal and bandwidth extension for lossy codecs.
- **Classical Music Restorer**: Click/pop detection and interpolation, hum notch filtering, and rumble reduction.
- **DJ Decks Mixer**: Multi-deck routing, tempo/BPM detection, beatmatching sync, and crossfader mixing.
