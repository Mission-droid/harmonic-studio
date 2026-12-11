# Harmonic Studio Design System Specification

## 1. Introduction
The Harmonic Studio Design System provides the foundational visual, interaction, and component guidelines for the Core Audio Platform's web (`apps/web`) and desktop (`apps/desktop`) interfaces. Tailored for professional audio engineers, producers, and creators, the design system prioritises visual clarity, low-latency tactile feedback, and a distraction-free dark-mode-first DAW (Digital Audio Workstation) aesthetic.

## 2. Design Principles
- **Precision & Readability**: High-contrast typography and precise alignment tailored for dense data displays (timecodes, frequency meters, waveforms).
- **Tactile Responsiveness**: Immediate visual states (hover, active, pressed, dragging) for knobs, faders, and transport controls to simulate hardware gear.
- **Visual Hierarchy**: Strategic use of luminance, chromatic accent colours, and spatial layering to guide focus away from peripheral chrome and onto active audio workzones.
- **Accessibility**: WCAG 2.1 AA compliance for text contrast, with clear focus rings and keyboard-navigable transport and mixing controls.

## 3. Design Tokens & Color Palette

### 3.1 Colour Palette (Dark Mode First)
- **Neutrals (Slate/Zinc scale)**:
  - Background Base (`--bg-base`): `#09090b` (Zinc 950)
  - Surface Panel (`--bg-surface`): `#18181b` (Zinc 900)
  - Surface Border (`--border-color`): `#27272a` (Zinc 800)
  - Text Primary (`--text-primary`): `#f4f4f5` (Zinc 100)
  - Text Muted (`--text-muted`): `#a1a1aa` (Zinc 400)
- **Primary Brand Accents**:
  - Harmonic Blue (`--accent-primary`): `#3b82f6` (Blue 500)
  - Glow / Active (`--accent-glow`): `rgba(59, 130, 246, 0.3)`
- **Audio Metering & Status Colors**:
  - Safe Meter (`--meter-safe`): `#10b981` (Emerald 500)
  - Warning Meter (`--meter-warning`): `#f59e0b` (Amber 500)
  - Peak / Clip (`--meter-peak`): `#ef4444` (Red 500)
  - Success (`--status-success`): `#22c55e` (Green 500)
  - Error (`--status-error`): `#ef4444` (Red 500)

### 3.2 Typography
- **UI Interface Font**: Inter / system sans-serif (`font-sans`) for general labels, navigation, and menu items.
- **Monospace Timecode / Numeric Font**: JetBrains Mono / Fira Code (`font-mono`) for transport clocks, sample rates, frequencies, and dB values.
- **Scale**:
  - `text-xs` (11px): Meter labels, track assignments
  - `text-sm` (13px): Standard body, button labels, control titles
  - `text-base` (15px): Section headings, prominent modal titles
  - `text-lg` (18px): Workspace titles, primary metrics

### 3.3 Spacing & Layout Grid
- **Base Unit**: 4px grid system (`space-1` = 4px, `space-2` = 8px, `space-4` = 16px).
- **Panel Padding**: Standard 16px (`space-4`) padding for workspace cards and inspector panels.

## 4. Component Library & Primitives

### 4.1 Transport Controls
- Standardised button group for Play, Pause, Stop, Record, Loop, and Rewind.
- Active states feature a soft chromatic glow (`--accent-glow`) and tactile inset shadows.

### 4.2 Faders & Rotary Knobs
- **Faders**: Vertical and horizontal volume/gain sliders with magnetic snap points at 0dB and infinity (-inf).
- **Rotary Knobs**: Circular interactive controls supporting drag-to-turn gestures (vertical mouse movement) and double-click to reset to default values. Display live numeric tooltips during adjustment.

### 4.3 Meters & Waveform Canvases
- **Peak/RMS Meters**: Smooth 60fps vertical/horizontal bar meters driven by AudioWorklet shared memory, featuring peak-hold indicators that decay over 1.5 seconds.
- **Waveform Canvas**: Multi-resolution waveform visualisers supporting pinch-to-zoom, horizontal scrubbing, selection bounding boxes, and region markers.

### 4.4 Modals & Inspectors
- **Inspector Panels**: Collapsible right-hand sidebars housing parameter controls for active DSP modules (EQ bands, compressor thresholds, noise reduction profiles).
- **Modals**: Centered dialogs with backdrop blur (`backdrop-blur-sm bg-black/50`) for file uploads, export configuration, and user settings.
