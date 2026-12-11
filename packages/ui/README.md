# Harmonic Studio UI Package (`packages/ui`)

## 1. Overview
The `packages/ui` package is the shared React component library for the Core Audio Platform, implementing the Harmonic Studio Design System. It provides accessible, low-latency, and theme-consistent UI components tailored specifically for Digital Audio Workstation (DAW) workflows across web (`apps/web`) and desktop (`apps/desktop`) applications.

## 2. Technology Stack
- **Framework**: React 18+ (Server and Client components support)
- **Styling**: Tailwind CSS configured with the Harmonic Studio dark-mode DAW color tokens and geometry.
- **Primitives**: Radix UI headless components for accessible dialogs, menus, tooltips, and popovers.
- **Audio Visualisation**: HTML5 Canvas and WebGL renderers optimised for 60fps waveform, spectrogram, and meter updates.

## 3. Core Components
- **Transport Controls**: Standardised playback buttons (Play, Pause, Stop, Record, Loop, Rewind) with tactile glow states (`--accent-glow`).
- **Faders & Rotary Knobs**: Precision audio sliders and circular knobs supporting vertical drag gestures, double-click to reset, and magnetic snap points.
- **Meters & Visualisers**:
  - Peak/RMS vertical and horizontal bar meters driven by AudioWorklet shared memory (`SharedArrayBuffer`).
  - LUFS loudness meters (Integrated, Short-term, Momentary per ITU-R BS.1770-4).
  - Multi-resolution waveform canvas and real-time frequency spectrum (FFT) analysers.
- **Layout Primitives**: Track headers, collapsible inspector sidebars, DAW grid containers, and modal dialogs with backdrop blur.

## 4. Usage Guidelines
- All components in `packages/ui` are framework-agnostic regarding audio context execution, accepting standard callback props or stream references from `packages/audio-utils`.
- Direct consumption via monorepo workspace imports: `import { TransportBar, RotaryKnob, PeakMeter } from '@harmonic/ui';`
