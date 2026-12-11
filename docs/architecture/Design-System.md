# Harmonic Studio Design System Specification

## 1. Introduction
The Harmonic Studio Design System provides the foundational visual, interaction, and component guidelines for the Core Audio Platform's web (`apps/web`) and desktop (`apps/desktop`) interfaces. Tailored for professional audio engineers, producers, and creators, the design system prioritises visual clarity, low-latency tactile feedback, and a distraction-free dark-mode-first DAW (Digital Audio Workstation) aesthetic.

## 2. Design Principles
- **Precision & Readability**: High-contrast typography and precise alignment tailored for dense data displays (timecodes, frequency meters, waveforms).
- **Tactile Responsiveness**: Immediate visual states (hover, active, pressed, dragging) for knobs, faders, and transport controls to simulate hardware gear.
- **Visual Hierarchy**: Strategic use of luminance, chromatic accent colours, and spatial layering to guide focus away from peripheral chrome and onto active audio workzones.
- **Accessibility**: WCAG 2.1 AA compliance for text contrast, with clear focus rings and keyboard-navigable transport and mixing controls.

## 3. Design Tokens & Color Palette

### 3.1 Comprehensive Colour Palette (Dark Mode First DAW Aesthetic)
- **Neutrals (Slate/Zinc scale)**:
  - Background Base (`--bg-base`): `#09090b` (Zinc 950) - Main application viewport background.
  - Surface Panel (`--bg-surface`): `#18181b` (Zinc 900) - Inspector panels, track headers, and modal containers.
  - Surface Elevated (`--bg-elevated`): `#27272a` (Zinc 800) - Dropdown menus, tooltips, and active card layers.
  - Surface Border (`--border-color`): `#3f3f46` (Zinc 700) - Dividers, track grid lines, and interactive component borders.
  - Text Primary (`--text-primary`): `#f4f4f5` (Zinc 100) - Primary headings, active timecodes, and high-emphasis labels.
  - Text Secondary (`--text-secondary`): `#d4d4d8` (Zinc 300) - Secondary labels and descriptions.
  - Text Muted (`--text-muted`): `#a1a1aa` (Zinc 400) - Inactive controls, minor metadata, and timestamps.
- **Primary Brand & Interaction Accents**:
  - Harmonic Blue (`--accent-primary`): `#3b82f6` (Blue 500) - Primary actions, active transport playhead, and selected states.
  - Harmonic Blue Hover (`--accent-hover`): `#2563eb` (Blue 600) - Interactive hover state for primary buttons.
  - Glow / Active (`--accent-glow`): `rgba(59, 130, 246, 0.3)` - Ambient focus rings and active plugin highlights.
- **Audio Metering & Status Semantic Colors**:
  - Safe Meter (`--meter-safe`): `#10b981` (Emerald 500) - Normal audio operating levels (-60dB to -18dB).
  - Warning Meter (`--meter-warning`): `#f59e0b` (Amber 500) - Headroom warning levels (-18dB to -3dB).
  - Peak / Clip (`--meter-peak`): `#ef4444` (Red 500) - Overload and clipping indicator (>0dB).
  - Success (`--status-success`): `#22c55e` (Green 500) - Successful processing job completion and healthy status badges.
  - Warning (`--status-warning`): `#f59e0b` (Amber 500) - Job warnings or non-blocking issues.
  - Error (`--status-error`): `#ef4444` (Red 500) - Processing failures, failed uploads, and critical errors.

### 3.2 Typography & Numeric Displays
- **UI Interface Font**: Inter / system sans-serif (`font-sans`) for general labels, navigation, and menu items.
- **Monospace Timecode / Numeric Font**: JetBrains Mono / Fira Code (`font-mono`) with tabular figures (`font-variant-numeric: tabular-nums`) for transport clocks, sample rates, frequencies, and dB values to prevent layout jitter during live updates.
- **Font Weights**:
  - Regular (`font-normal`, 400): Body copy, general metadata.
  - Medium (`font-medium`, 500): UI labels, button text, active states.
  - Semibold (`font-semibold`, 600): Section headings, prominent values.
- **Scale**:
  - `text-xs` (11px, line-height: 16px): Meter labels, track assignments, waveform time markers.
  - `text-sm` (13px, line-height: 18px): Standard body, button labels, control titles.
  - `text-base` (15px, line-height: 22px): Section headings, prominent modal titles.
  - `text-lg` (18px, line-height: 24px): Workspace titles, primary metrics.

### 3.3 Spacing, Layout Grid & DAW Geometry
- **Base Unit**: 4px grid system (`space-1` = 4px, `space-2` = 8px, `space-3` = 12px, `space-4` = 16px, `space-6` = 24px, `space-8` = 32px).
- **Panel Padding**: Standard 16px (`space-4`) padding for workspace cards, inspector panels, and dialog contents. Compact 8px (`space-2`) padding for dense mixer channel strips and toolbar controls.
- **DAW Workspace Geometry**:
  - Track Header Height: Fixed 64px (`h-16`) standard height for audio track headers in timeline views.
  - Timeline Grid Snap: Aligned to 8px columns representing bar/beat divisions at standard zoom levels.
  - Inspector Sidebar Width: Fixed 320px (`w-80`) collapsible right-hand panel for parameter editing.
  - Transport Bar Height: Fixed 56px bottom or top fixed navigation bar for global playback and clock display.

## 4. Component Library & Primitives

### 4.1 Transport Controls
- Standardised button group for Play, Pause, Stop, Record, Loop, and Rewind.
- Active states feature a soft chromatic glow (`--accent-glow`) and tactile inset shadows.

### 4.2 Faders & Rotary Knobs
- **Faders**: Vertical and horizontal volume/gain sliders with magnetic snap points at 0dB and infinity (-inf).
- **Rotary Knobs**: Circular interactive controls supporting drag-to-turn gestures (vertical mouse movement) and double-click to reset to default values. Display live numeric tooltips during adjustment.

### 4.3 Meter Components & Audio Visualisation
- **Peak / RMS Bar Meters**: High-refresh (60fps) vertical or horizontal bar meters driven by AudioWorklet shared memory. Includes color-segmented thresholds (green for safe levels, amber for warning headroom, red for clipping) and peak-hold indicators that decay over 1.5 seconds with click-to-reset peak hold flags.
- **LUFS Loudness Meters**: Integrated, short-term (3s), and momentary (400ms) loudness metering displays compliant with ITU-R BS.1770-4 standards, providing numeric readout and target level markers (e.g., -14 LUFS for streaming, -24 LUFS for broadcast).
- **True Peak Meters**: Oversampled peak meters highlighting inter-sample clipping risks during D/A conversion.
- **Phase Correlation Meter**: Linear horizontal bar meter ranging from -1.0 to +1.0 to monitor mono compatibility and stereo image phase coherence.
- **Waveform Canvas**: Multi-resolution waveform visualisers supporting pinch-to-zoom, horizontal scrubbing, selection bounding boxes, and region markers.

### 4.4 Chart Components & Visual Analytics
- **Real-Time Frequency Spectrum (FFT Canvas)**: High-performance HTML5 Canvas component rendering logarithmic frequency bins (20Hz - 20kHz) with adjustable decibel scale overlays (-60dB to 0dB).
- **LUFS Loudness History Graph**: Line chart component tracking integrated, short-term, and momentary LUFS over time to verify broadcast compliance (e.g., -24 LUFS EBU R128).
- **Stereo Goniometer / Phase Scope**: Lissajous XY scatter plot rendering phase correlation and stereo field distribution to detect mono compatibility issues.
- **Spectrogram View**: Time-frequency heatmaps utilizing viridis/inferno color gradients for surgical noise and transient inspection.

### 4.5 Modals & Inspectors
- **Inspector Panels**: Collapsible right-hand sidebars housing parameter controls for active DSP modules (EQ bands, compressor thresholds, noise reduction profiles).
- **Modals**: Centered dialogs with backdrop blur (`backdrop-blur-sm bg-black/50`) for file uploads, export configuration, and user settings.

## 5. Dashboard Structure & Layout Hierarchy
- **Top Navigation Bar**: Global branding, workspace/project switcher, user profile menu, and system status indicators.
- **Sidebar Navigation**: Collapsible left-hand menu for switching between Projects, Audio Assets, Processing Jobs, Presets, and Settings.
- **Main Workspace Canvas**: Central viewport dedicated to audio timelines, waveform editors, multi-track mixing consoles, and spectrogram visualisers.
- **Inspector & Telemetry Sidebar**: Right-hand collapsible panel displaying active module parameters, real-time LUFS/True Peak meters, and job execution logs.
- **Bottom Transport & Status Bar**: Fixed docking area for global transport controls, timecode display, CPU/memory performance indicators, and asynchronous job progress notifications.

## 6. Audio Workspace Layouts
- **Multitrack Arrangement View**: Optimised for stem separation and multi-channel audio arrangement, featuring stacked horizontal audio track lanes with individual mute, solo, volume automation curves, and zoom-responsive waveform rendering.
- **Mixing Console View**: Traditional DAW mixer layout presenting vertical channel strips side-by-side with large peak/RMS meters, rotary pan knobs, insert slots for EQs/compressors, and hardware-style faders.
- **Restoration & Spectral Editor View**: Dual-pane or overlaid spectrogram and waveform view optimised for surgical audio cleaning (click/pop removal, spectral noise reduction brushing, transient shaping).
- **Podcast & Voice Recording Layout**: Streamlined single-track or dual-host voice layout focusing on dialogue isolation, automatic loudness leveling (LUFS target matching), and one-click podcast enhancement presets.
