# Verbal Audio Cleaner Architecture - Core Audio Platform

## 1. Overview
The Verbal Audio Cleaner module is a specialised subsystem designed for speech enhancement, background noise suppression, de-essing, room reverberation removal, and vocal clarity optimisation. It operates across both client-side real-time previewing (via Web Audio API and WASM) and server-side high-fidelity batch processing (via PyTorch/ONNX AI models).

## 2. Processing Pipelines

### 2.1 Client-Side Real-Time Pipeline (WASM & AudioWorklet)
For instant previewing and lightweight cleanup in the browser or desktop applications:
- **Audio Routing**: Taps into the active `AudioContext` timeline via custom `AudioWorkletNode` instances.
- **Real-Time DSP Processing**: Executes C++/Rust compiled WebAssembly modules inside the `AudioWorkletGlobalScope` for spectral gating, biquad filtering, and dynamic range compression.
- **Latency Target**: Achieves sub-10ms round-trip latency to ensure natural live monitoring and responsive interactive slider adjustments without audio dropouts or main-thread UI jank.

### 2.2 Server-Side Batch Pipeline (`/services/dsp-worker`)
For deep restoration and multi-track separation on long-form audio up to 2 hours:
- **Asynchronous Ingestion**: Pulls queued tasks from the message broker and fetches raw audio assets from S3 object storage.
- **AI Model Inference**: Executes GPU-accelerated PyTorch/ONNX neural networks (e.g., Demucs / VoiceFixer) for advanced speech enhancement and reverberation removal.
- **Output Bundling**: Writes processed speech stems and cleanup reports back to object storage with strict versioning.
