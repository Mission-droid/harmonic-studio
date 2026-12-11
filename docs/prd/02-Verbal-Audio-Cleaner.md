# Product Requirements Document: Verbal Audio Cleaner

## 1. Introduction
The Verbal Audio Cleaner module is a specialised subsystem of the Core Audio Platform engineered for speech enhancement, background noise suppression, de-essing, room reverberation removal, and vocal clarity optimisation. It operates across both client-side real-time previewing (via Web Audio API and WebAssembly) and server-side high-fidelity batch processing (via deep neural network AI models).

## 2. Objectives
- Provide real-time voice cleaning and noise suppression in the browser/desktop app for immediate previewing.
- Deliver studio-grade, artifact-free speech restoration for batch uploads up to 2 hours in duration.
- Ensure seamless integration with the Core Platform's project workspace, audio asset pipeline, and export systems.

## 3. Key Features
- **AI-Powered Noise Suppression**: Suppresses stationary and non-stationary background noise (traffic, hum, wind, fans) without introducing musical noise artifacts.
- **Room Reverberation Removal (De-reverb)**: Dry up muddy or boomy recordings captured in untreated acoustic environments.
- **De-essing & Sibilance Control**: Tames harsh high-frequency sibilance (`s`, `sh`, `ch` sounds) dynamically.
- **Vocal Clarity & Presence Enhancement**: EQ profiling and spectral balancing tailored specifically for human speech intelligibility (podcasts, voiceovers, interviews, and call recordings).
- **Automatic Loudness Normalization**: Matches output dialogue to broadcast/streaming standards (e.g., -16 LUFS for podcasts).

## 4. Technical Architecture & Pipelines
- **Client-Side Real-Time Pipeline (WASM & AudioWorklet)**:
  - Lightweight spectral gating and biquad filtering executed in `AudioWorkletProcessor` via WebAssembly for zero-latency monitoring and interactive slider adjustments.
- **Server-Side Batch Pipeline (`/services/dsp-worker`)**:
  - Heavy PyTorch/ONNX deep learning models (e.g., Demucs / VoiceFixer architectures) executed on GPU-accelerated worker nodes for maximum fidelity restoration.

## 5. Technical Constraints & Limits
- **Input Formats**: WAV, FLAC, MP3, AAC, AIFF up to 2GB.
- **Processing Latency**: Sub-10ms round-trip latency for client-side preview; asynchronous background processing for server-side AI jobs.

## 6. Document Status
- **Status**: Approved for Sprint 2/3 execution.
- **Version**: 1.0
