# Harmonic Audio Utilities Package (`packages/audio-utils`)

## 1. Overview
The `packages/audio-utils` package provides core Digital Signal Processing (DSP) helper functions, audio buffer analysis utilities, waveform peak envelope extraction, LUFS loudness calculation, and spectral noise reduction algorithms for the Core Audio Platform.

## 2. Core Modules
- **Waveform Generation (`src/waveform.ts`)**: Efficiently extracts multi-resolution minimum and maximum peak envelopes from decoded `AudioBuffer` objects to support smooth, zoom-responsive waveform visualisations in web and desktop clients.
- **LUFS Calculation (`src/lufs.ts`)**: Implements ITU-R BS.1770-4 K-weighting approximation and root-mean-square (RMS) loudness measurements for real-time and batch audio metering.
- **Noise Reduction (`src/noiseReduction.ts`)**: Provides spectral gating and noise floor attenuation functions for real-time Web Audio previewing.

## 3. Installation & Usage
This package is part of the monorepo workspace and can be imported directly by other workspace packages and applications:
