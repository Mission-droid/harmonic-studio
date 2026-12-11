# DSP Architecture - Core Audio Platform

## 1. Overview
The Digital Signal Processing (DSP) architecture of the Core Audio Platform spans both client-side (browser/desktop) real-time previewing and server-side high-throughput batch processing. This document details the pipelines, modules, and execution environments.

## 2. Web Audio API Architecture
The Web Audio API architecture forms the backbone of the client-side audio engine, providing low-latency routing, synthesis, and mixing:
- **AudioContext Management**: Singleton lifecycle management of the main `AudioContext`, handling sample rate matching, suspend/resume states on user interaction, and hardware fallback.
- **Node Graph Topology**: Explicit separation of source nodes, processing worklets, analysis taps, and master destination nodes.
- **Gain & Routing Control**: Master and track-level volume controls, panning nodes, and auxiliary send/return buses for effects