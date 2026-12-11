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
- **Source Nodes**: HTML5 `<audio>` elements, `AudioBufferSourceNode` loaded via fetch/decode, or live microphone input streams (`MediaStreamAudioSourceNode`).
- **Processing Nodes**: Chain of custom `AudioWorkletNode` instances executing WebAssembly (WASM) DSP modules (EQ, compression, limiting, restoration filters).
- **Analysis & Metering Nodes**: `AnalyserNode` and custom worklet-based meters tapping into the graph for real-time FFT, waveform rendering, and LUFS metering without disrupting the audio stream.
- **Destination Node**: `AudioContext.destination` routing to the system hardware output.

## 3. AudioWorklet Architecture
The AudioWorklet architecture provides sample-accurate, low-latency DSP processing executed off the main JavaScript thread:
- **AudioWorkletGlobalScope**: Dedicated real-time audio rendering thread environment running custom processors without garbage collection pauses or UI jank.
- **MessagePort Communication**: Bidirectional asynchronous messaging between the React/Next.js main thread and AudioWorklets for parameter changes, load status, and configuration updates.
- **Lock-Free Ring Buffers**: Zero-copy data exchange using `SharedArrayBuffer` and atomic ring buffers to stream spectral analysis data, peak meters, and waveform data back to the UI thread efficiently.

## 4. Real-Time Audio Pipeline
The real-time audio pipeline integrates the browser's hardware audio buffers with custom worklet processing nodes to deliver smooth playback, instantaneous parameter updates, and real-time monitoring.

## 5. Offline Rendering Pipeline
The offline rendering pipeline uses `OfflineAudioContext` to process audio non-real-time in background threads for export and batch rendering.

## 6. Waveform Generation Architecture
The waveform generation architecture provides efficient, multi-resolution audio visualisations for the frontend UI:
- **Audio Decoding**: Decodes raw audio files (`ArrayBuffer`) into PCM data via `AudioContext.decodeAudioData`.
- **Peak-Envelope Extraction**: Processes PCM samples in blocks to compute minimum and maximum peak values per pixel column across multiple zoom levels.
- **Worker Offloading**: Offloads heavy peak calculations to Web Workers to ensure the main UI thread remains fully responsive during file ingestion and rendering.

## 7. Spectrogram Architecture
The spectrogram architecture provides time-frequency visualisations for detailed audio editing and inspection:
- **Short-Time Fourier Transform (STFT)**: Computes overlapping windowed FFT frames via WASM or Web Audio AnalyserNodes to map frequency magnitude over time.
- **Color Mapping & Rendering**: Converts linear or logarithmic magnitude values into color-mapped image buffers (e.g., viridis/inferno color palettes) rendered efficiently onto HTML5 Canvas or WebGL contexts.
- **Off-Main-Thread Processing**: Computes spectrogram tiles in background Web Workers or dedicated worklets to prevent UI blocking during large audio file navigation.

## 8. LUFS, RMS, True Peak and Phase Metering Architecture
The metering architecture provides professional-grade audio analysis and measurement across both real-time playback and batch processing:
- **LUFS Calculation (ITU-R BS.1770-4)**: Computes momentary (400ms), short-term (3s), and integrated loudness measurements with K-weighting filters and gating blocks.
- **True Peak Detection**: Employs oversampling (4x) within worklets or server workers to detect inter-sample peaks that cause digital clipping upon D/A conversion.
- **RMS & Peak Metering**: Fast sample-peak and root-mean-square calculations with configurable ballistics (attack/release time constants).
- **Phase Correlation & Goniometer**: Calculates inter-channel phase correlation coefficients (-1.0 to +1.0) and Lissajous patterns to detect mono-compatibility and stereo field width issues.

## 9. File Decoding Architecture
The file decoding architecture manages efficient ingestion, validation, and decoding of multi-format audio assets across both client and server environments:
- **Supported Formats & Codecs**: Handles uncompressed formats (WAV, AIFF) and compressed codecs (FLAC, MP3, AAC, OGG).
- **Web Worker Offloading (Client-Side)**: Uses dedicated Web Workers running WASM-compiled decoders (e.g., libsndfile or ffmpeg-wasm) to decode heavy compressed files without freezing the browser UI thread.
- **Streaming & Chunked Decoding**: For large files approaching the 500MB limit, implements progressive chunk loading and partial decoding to inspect metadata and extract low-resolution waveforms instantly.
- **Server-Side Ingestion Pipeline (`/services/dsp-worker`)**: Normalises incoming audio assets into standard 32-bit float PCM WAV files at target sample rates (44.1kHz / 48kHz) prior to feeding them into downstream DSP and AI restoration pipelines.

## 10. File Export Architecture
The file export architecture manages client-side and server-side encoding and packaging of processed audio stems:
- **Client-Side Encoding (WASM)**: Lighter exports (WAV, compressed MP3/AAC via WASM-based encoders) are encoded directly in browser background workers, allowing immediate direct downloads without server storage roundtrips.
- **Server-Side Batch Packaging**: Heavy multi-stem bundles, high-bitrate FLAC exports, and complex AI restoration outputs are packaged into ZIP archives in object storage, generating secure presigned download links for the client upon task completion.
- **Metadata Tagging**: Automatically injects ID3/FLAC metadata tags (title, artist, album, processing profile applied) into exported files before delivery.
