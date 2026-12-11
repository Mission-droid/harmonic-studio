export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

export interface PlaybackOptions {
  autoplay?: boolean;
  loop?: boolean;
  startTime?: number;
}

export interface PlaybackController {
  readonly state: PlaybackState;
  play(): void;
  pause(): void;
  stop(): void;
  seek(time: number): void;
  setVolume(volume: number): void;
}
