# DSP Architecture - Core Audio Platform

## 1. Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform spans both client-side (browser/desktop) real-time previewing and server-side high-throughput batch processing. This document details the pipelines, modules, and execution environments.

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
- **Latency Compensation**: Minimisation of internal block sizes (typically 128 samples per render quantum) to achieve sub-10ms round-trip latency during live monitoring and interactive scrubbing.

## 5. Offline Rendering Pipeline
The offline rendering pipeline uses `OfflineAudioContext` to process audio non-real-time in background threads:
- **Render Setup**: Instantiation of offline contexts with target sample rates and channel counts matching export specifications.
- **Buffer Processing**: Feeding decoded audio buffers through the complete DSP effect chain without dropouts or buffer underflows.
- **Export & Encoding**: Extracting rendered `AudioBuffer` results, encoding to target formats (WAV, FLAC, MP3), and releasing resources.

## 6. Shared Effects Architecture
The shared effects architecture ensures consistent DSP algorithms across both client-side real-time preview and server-side batch processing:
- **WASM Core Modules**: Core DSP algorithms (filters, dynamics, restoration) are implemented in C++ or Rust and compiled to WebAssembly for browser use.
- **Native Worker Libraries**: The exact same C++ or Rust source algorithms are compiled as native shared libraries (`.so`, `.dylib`, or Rust crates) for use in Python/Node.js server-side worker nodes via FFI.
- **Parity & Verification**: Automated regression test suites feed identical test signals through both the client-side WASM and server-side native pipelines to verify bit-exact or perceptually identical audio output.

## 7. Metering System Architecture
The metering system architecture provides real-time visual feedback for audio monitoring without placing computational strain on the main UI thread:
- **Worklet-Level Calculation**: Peak, RMS, and LUFS (Integrated, Short-term, and Momentary per ITU-R BS.1770-4 standards) are computed directly inside the `AudioWorkletProcessor` render loop.
- **Atomic Data Exchange**: Metering statistics are written to lock-free ring buffers backed by `SharedArrayBuffer` at audio-rate intervals.
- **UI Render Synchronisation**: The React frontend polls or receives animation frame triggers (`requestAnimationFrame`) to read latest meter values from shared memory, driving smooth 60fps UI meters and loudness history graphs.

## 8. File Export Architecture
The file export architecture manages client-side and server-side encoding and packaging of processed audio stems:
- **Client-Side Encoding (WASM)**: Lighter exports (WAV, compressed MP3/AAC via WASM-based encoders) are encoded directly in browser background workers, allowing immediate direct downloads without server storage roundtrips.
- **Server-Side Batch Packaging**: Heavy multi-stem bundles and complex restoration outputs are packaged into ZIP archives in object storage, generating secure presigned download links for the client upon task completion.

## 9. Module Integration Points
The Core Audio Platform exposes standardized DSP plugin and worker interfaces for specialised downstream audio modules:
- **Verbal Audio Cleaner**: Integrates speech enhancement, de-esser, and AI-based noise/room reverb removal models into both the client-side WASM worklet chain and server-side batch worker nodes.
- **MP3 Cleaner Restorer**: Provides psychoacoustic artifact removal, bandwidth extension, and clipping restoration algorithms designed for lossy codec recovery.
- **Classical Music Restorer**: Implements impulse response removal (click/pop detection and interpolation), hum/buzz notch filtering, and rumble reduction tailored for acoustic and orchestral recordings.
- **DJ Decks Mixer**: Connects multi-deck audio routing, tempo/bpm detection, beatmatching sync, and real-time crossfader/EQ mixing nodes directly into the Web Audio API graph.
