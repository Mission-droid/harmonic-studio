# Sprint 4: Frontend Waveform Viewer & Interactive Audio Player

## 1. Sprint Goal
Implement the frontend audio player component, HTML5 canvas waveform rendering engine, interactive scrubbing, and client-side playback state management in the Next.js web application (`apps/web`).

## 2. User Stories & Tasks
- **[CORE-13] Next.js Audio Player State Management**
  - Implement React context and hooks for global audio playback control (play, pause, seek, volume).
  - Integrate `AudioContext` singleton lifecycle management.
- **[CORE-14] Canvas Waveform Visualisation Component**
  - Build high-performance HTML5 Canvas waveform renderer consuming peak envelope data (`@harmonic/audio-utils`).
  - Support zoom levels, time markers, and selection regions.
- **[CORE-15] Interactive Scrubbing & Playhead Synchronisation**
  - Implement mouse/touch event handlers for timeline scrubbing and direct playhead positioning.
  - Synchronise canvas playhead rendering at 60fps with active audio playback time.

## 3. Definition of Done
- Code reviewed and merged into the `main` branch.
- Automated tests passing successfully in CI.
- Documentation updated where applicable.
