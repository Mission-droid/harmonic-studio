"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const supportedExtensions = ["mp3", "wav", "flac", "aac"] as const;

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileFormat(fileName: string) {
  return fileName.split(".").pop()?.toUpperCase() ?? "AUDIO";
}

function formatTime(seconds: number) {
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function WorkspacePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);

    if (!selectedFile) {
      setAudioUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setAudioUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function selectFile(file?: File) {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !supportedExtensions.includes(extension as (typeof supportedExtensions)[number])) {
      setSelectedFile(null);
      setError("That file type isn't supported. Choose an MP3, WAV, FLAC, or AAC file.");
      return;
    }

    setSelectedFile(file);
    setError("");
  }

  async function playAudio() {
    if (!audioRef.current) return;

    try {
      await audioRef.current.play();
      setError("");
    } catch {
      setError("This audio file could not be played by your browser.");
    }
  }

  function stopAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    if (audio.readyState > HTMLMediaElement.HAVE_NOTHING) {
      audio.currentTime = 0;
    }
    setCurrentTime(0);
  }

  function seekAudio(time: number) {
    const audio = audioRef.current;
    if (!audio || duration <= 0) return;

    audio.currentTime = time;
    setCurrentTime(time);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#0b0b0d]">
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center px-6 lg:px-10">
          <Link aria-label="Back to Harmonic Studio" className="flex items-center gap-3" href="/">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-100">
              harmonic<span className="text-zinc-500">studio</span>
            </span>
          </Link>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 py-10 lg:px-10">
        <Link
          className="mb-10 inline-flex w-fit items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
          href="/"
        >
          <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
            <path d="m15 18-6-6 6-6" />
          </svg>
          All workspaces
        </Link>

        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center pb-16 text-center">
          <div className="workspace-wave mb-7" aria-hidden="true">
            {Array.from({ length: 31 }, (_, index) => (
              <span key={index} style={{ height: `${14 + ((index * 29 + 17) % 76)}%` }} />
            ))}
          </div>
          <p className="eyebrow mb-3">RESTORE YOUR AUDIO</p>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-zinc-100 sm:text-4xl">
            MP3 Cleaner &amp; Restorer
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400">
            Upload an audio file to get started. We’ll help bring your recording back to life.
          </p>

          <div
            className={`mt-9 w-full rounded-2xl border border-dashed p-8 transition sm:p-12 ${
              isDragging
                ? "border-violet-400 bg-violet-400/[0.08]"
                : "border-white/20 bg-white/[0.025] hover:border-white/40"
            }`}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setIsDragging(false);
              }
            }}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              className="sr-only"
              type="file"
              accept=".mp3,.wav,.flac,.aac,audio/mpeg,audio/wav,audio/flac,audio/aac"
              aria-label="Choose an audio file"
              onChange={(event) => selectFile(event.currentTarget.files?.[0])}
            />
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.07] text-zinc-300">
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" viewBox="0 0 24 24">
                <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
              </svg>
            </div>
            <h2 className="text-base font-medium text-zinc-100">Drag and drop your audio file here</h2>
            <p className="mt-2 text-sm text-zinc-500">or choose a file from your device</p>
            <button
              className="primary-button mt-6"
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose File
            </button>
            <p className="mt-5 text-xs text-zinc-500">Supported formats: MP3, WAV, FLAC, AAC</p>
          </div>

          {error && (
            <p className="mt-4 w-full text-left text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          {selectedFile && (
            <div className="mt-6 w-full rounded-xl border border-white/[0.09] bg-white/[0.035] p-5 text-left">
              <audio
                ref={audioRef}
                aria-label={`Audio preview: ${selectedFile.name}`}
                src={audioUrl || undefined}
                preload="metadata"
                onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                onLoadedMetadata={(event) => {
                  const audioDuration = event.currentTarget.duration;
                  setDuration(Number.isFinite(audioDuration) ? audioDuration : 0);
                }}
                onDurationChange={(event) => {
                  const audioDuration = event.currentTarget.duration;
                  setDuration(Number.isFinite(audioDuration) ? audioDuration : 0);
                }}
                onError={() => setError("This audio file could not be played by your browser.")}
              />
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-violet-400/10 text-xs font-semibold text-violet-200">
                    {getFileFormat(selectedFile.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-medium text-zinc-100">{selectedFile.name}</h2>
                    <p className="mt-1 text-xs text-zinc-500">Ready to restore</p>
                  </div>
                </div>
                <button
                  className="shrink-0 text-sm text-zinc-500 transition hover:text-zinc-200"
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setError("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  Remove
                </button>
              </div>
              <div className="mt-5 border-t border-white/[0.08] pt-4">
                <div className="flex items-center gap-3">
                  <button
                    className="rounded-lg bg-violet-400 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-violet-300"
                    type="button"
                    onClick={playAudio}
                  >
                    Play
                  </button>
                  <button
                    className="rounded-lg border border-white/15 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/[0.07]"
                    type="button"
                    onClick={() => audioRef.current?.pause()}
                  >
                    Pause
                  </button>
                  <button
                    className="rounded-lg border border-white/15 px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/[0.07]"
                    type="button"
                    onClick={stopAudio}
                  >
                    Stop
                  </button>
                </div>
                <label className="mt-4 block" htmlFor="audio-progress">
                  <span className="sr-only">Seek through audio</span>
                  <input
                    id="audio-progress"
                    aria-label="Seek through audio"
                    className="h-2 w-full cursor-pointer accent-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
                    type="range"
                    min="0"
                    max={duration || 0}
                    step="0.1"
                    value={Math.min(currentTime, duration)}
                    disabled={duration <= 0}
                    onChange={(event) => seekAudio(Number(event.currentTarget.value))}
                  />
                </label>
                <div className="mt-1 flex justify-between text-xs tabular-nums text-zinc-500">
                  <span>Current Time: {formatTime(currentTime)}</span>
                  <span>Total Duration: {formatTime(duration)}</span>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-zinc-500">Format</dt>
                  <dd className="mt-1 text-sm text-zinc-200">{getFileFormat(selectedFile.name)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">File size</dt>
                  <dd className="mt-1 text-sm text-zinc-200">{formatFileSize(selectedFile.size)}</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-xs text-zinc-500">Last modified</dt>
                  <dd className="mt-1 text-sm text-zinc-200">
                    {new Date(selectedFile.lastModified).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
