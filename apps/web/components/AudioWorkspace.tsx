const waveform = Array.from({ length: 68 }, (_, index) => {
  const amplitude =
    12 +
    Math.abs(Math.sin(index * 0.47) * 25) +
    Math.abs(Math.cos(index * 0.19) * 18);
  return Math.round(amplitude);
});

export default function AudioWorkspace() {
  return (
    <section className="rounded-2xl border border-studio-border/80 bg-studio-surface/70 shadow-2xl shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-studio-border/70 px-5 py-4 sm:px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">Audio workspace</p>
          <h2 className="mt-1 text-base font-semibold">Untitled session</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-studio-border/80 px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-studio-muted">44.1 kHz</span>
          <button className="rounded-lg border border-studio-border px-3 py-2 text-xs text-studio-secondary transition hover:bg-white/[0.04]">Save session</button>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[1fr_260px]">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">Drop an audio file to begin</h3>
              <p className="mt-1 text-xs text-studio-muted">WAV, MP3, FLAC, AIFF or AAC · up to 2 GB</p>
            </div>
            <span className="hidden rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-300 sm:inline-flex">Ready</span>
          </div>

          <label className="group flex min-h-[205px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-studio-border bg-black/20 px-6 text-center transition hover:border-blue-400/50 hover:bg-blue-500/[0.03]">
            <input aria-label="Choose audio file" className="sr-only" type="file" accept="audio/*" />
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-studio-border bg-studio-elevated text-blue-300 transition group-hover:border-blue-400/40 group-hover:bg-blue-500/10">
              <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
              </svg>
            </span>
            <span className="text-sm font-medium text-studio-primary">Drag &amp; drop your audio here</span>
            <span className="mt-1.5 text-xs text-studio-muted">or <span className="text-blue-300">browse files</span> on your device</span>
          </label>

          <div className="mt-5 rounded-xl border border-studio-border/70 bg-black/20 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-studio-secondary">Waveform preview</span>
              <span className="font-mono text-[10px] tabular-nums text-studio-muted">00:00.00 / 00:00.00</span>
            </div>
            <div aria-label="Empty waveform preview" className="flex h-14 items-center justify-center gap-[3px] overflow-hidden rounded-md bg-blue-500/[0.04] px-3">
              {waveform.map((height, index) => (
                <span
                  key={index}
                  className="w-1 shrink-0 rounded-full bg-blue-400/35"
                  style={{ height: `${height}px` }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[9px] tabular-nums text-studio-muted">
              <span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span><span>01:00</span>
            </div>
          </div>
        </div>

        <aside className="border-t border-studio-border/70 p-5 sm:p-6 xl:border-l xl:border-t-0">
          <h3 className="text-xs font-semibold text-studio-secondary">Session details</h3>
          <div className="mt-4 space-y-4">
            {[
              ["Duration", "--:--"],
              ["Sample rate", "—"],
              ["Channels", "—"],
              ["Peak level", "— dB"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between border-b border-studio-border/50 pb-3">
                <span className="text-xs text-studio-muted">{label}</span>
                <span className="font-mono text-[11px] tabular-nums text-studio-secondary">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-blue-400/15 bg-blue-500/[0.06] p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-blue-200">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              Ready to process
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-studio-muted">
              Add a file to see audio analysis and available restoration tools.
            </p>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-studio-border/70 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2 text-[10px] text-studio-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Autosave enabled
        </div>
        <button disabled className="cursor-not-allowed rounded-lg bg-blue-500/40 px-4 py-2 text-xs font-medium text-white/60">
          Analyze audio
        </button>
      </div>
    </section>
  );
}
