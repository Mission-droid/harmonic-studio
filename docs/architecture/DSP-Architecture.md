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

## 5