import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Audio workspace",
};

const lanes = [
  { name: "Track 01", bars: [22, 36, 18, 58, 30, 70, 42, 24, 55, 37, 66, 29, 48, 21, 62, 33, 74, 44, 26, 57, 38, 68, 30, 50, 23, 64, 35, 76, 46, 28, 59, 40, 70, 32, 52, 25, 66, 37, 78, 47, 29, 60, 41, 72, 33, 54, 26, 68] },
  { name: "Track 02", bars: [14, 24, 38, 20, 47, 29, 61, 34, 19, 51, 30, 67, 39, 23, 56, 33, 72, 43, 26, 60, 35, 76, 46, 28, 63, 37, 80, 48, 30, 66, 39, 74, 44, 26, 58, 34, 70, 41, 23, 55, 32, 68, 40, 22, 53, 31, 65, 38] },
];

export default function WorkspacePage() {
  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-zinc-600">
            <Link href="/" className="transition hover:text-zinc-300">Overview</Link>
            <span>/</span>
            <span className="text-zinc-400">Workspace</span>
          </div>
          <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-zinc-100 sm:text-[30px]">
            Audio workspace
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            A clear space for your next idea.
          </p>
        </div>
        <button
          type="button"
          disabled
          title="Audio import is not available yet"
          className="inline-flex h-10 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-4 text-xs font-medium text-zinc-600"
        >
          <span className="text-base leading-none">+</span>
          Import audio
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d0d10]">
        <div className="flex h-12 items-center justify-between border-b border-white/[0.07] px-4">
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <span className="text-xs font-medium text-zinc-400">Untitled session</span>
            <span className="rounded border border-white/[0.06] px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-zinc-600">
              Draft
            </span>
          </div>
          <span className="font-mono text-[10px] tabular-nums text-zinc-600">48 kHz · Stereo</span>
        </div>

        <div className="grid min-h-[410px] grid-cols-[116px_minmax(0,1fr)] sm:grid-cols-[168px_minmax(0,1fr)]">
          <div className="border-r border-white/[0.07] bg-[#0b0b0e]">
            <div className="flex h-9 items-center border-b border-white/[0.06] px-3">
              <span className="text-[9px] uppercase tracking-[0.14em] text-zinc-700">Tracks</span>
            </div>
            {lanes.map((lane, index) => (
              <div key={lane.name} className="flex h-[76px] items-center gap-2 border-b border-white/[0.06] px-3">
                <span className={`h-1.5 w-1.5 rounded-full ${index === 0 ? "bg-blue-400" : "bg-violet-400"}`} />
                <span className="text-[10px] text-zinc-500">{lane.name}</span>
              </div>
            ))}
            <div className="px-3 py-3 text-[10px] text-zinc-700">+ Add track</div>
          </div>

          <div className="relative overflow-hidden">
            <div className="flex h-9 min-w-[560px] border-b border-white/[0.06]">
              {Array.from({ length: 9 }, (_, index) => (
                <div key={index} className="flex-1 border-l border-white/[0.05] pl-2 pt-2 font-mono text-[9px] text-zinc-700">
                  {String(index + 1).padStart(2, "0")}
                </div>
              ))}
            </div>
            <div className="absolute inset-0 top-9 min-w-[560px]">
              {Array.from({ length: 9 }, (_, index) => (
                <span key={index} className="absolute bottom-0 top-0 border-l border-white/[0.04]" style={{ left: `${(index / 9) * 100}%` }} />
              ))}
            </div>
            {lanes.map((lane, laneIndex) => (
              <div key={lane.name} className="relative flex h-[76px] min-w-[560px] items-center border-b border-white/[0.06] px-2">
                <div className={`flex h-12 w-[68%] items-center gap-[2px] overflow-hidden rounded border ${laneIndex === 0 ? "border-blue-500/20 bg-blue-500/[0.07]" : "border-violet-500/20 bg-violet-500/[0.06]"}`}>
                  {lane.bars.map((height, index) => (
                    <span
                      key={index}
                      className={`w-full rounded-full ${laneIndex === 0 ? "bg-blue-400/60" : "bg-violet-400/55"}`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            ))}
            <div className="flex h-12 min-w-[560px] items-center px-3">
              <span className="text-[10px] text-zinc-700">Drop a track here to get started</span>
            </div>
          </div>
        </div>

        <div className="flex h-[52px] items-center justify-between border-t border-white/[0.07] bg-[#0b0b0e] px-4">
          <div className="flex items-center gap-2">
            <button type="button" disabled aria-label="Play" title="Playback is not available yet" className="flex h-7 w-7 cursor-not-allowed items-center justify-center rounded-md border border-white/[0.08] text-zinc-700">
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3" aria-hidden="true"><path d="M5 3.7c0-.55.6-.89 1.08-.61l6.09 3.53a.7.7 0 0 1 0 1.22l-6.1 3.53A.7.7 0 0 1 5 10.76V3.7Z" /></svg>
            </button>
            <button type="button" disabled aria-label="Stop" title="Playback is not available yet" className="flex h-7 w-7 cursor-not-allowed items-center justify-center rounded-md border border-white/[0.08] text-zinc-700">
              <span className="h-2 w-2 rounded-[1px] bg-current" />
            </button>
            <span className="ml-1 font-mono text-[10px] tabular-nums text-zinc-600">00:00:00</span>
          </div>
          <span className="text-[10px] text-zinc-700">No audio loaded</span>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-lg border border-amber-400/10 bg-amber-400/[0.03] px-4 py-3">
        <span className="mt-0.5 text-amber-400/70" aria-hidden="true">i</span>
        <p className="text-xs leading-5 text-zinc-500">
          Workspace preview only. Audio import, playback, and processing tools are not available yet.
        </p>
      </div>
    </div>
  );
}
