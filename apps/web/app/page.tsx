const tools = [
  {
    name: "Verbal Audio Cleaner",
    description:
      "Remove background noise and polish dialogue, podcasts, and voice recordings.",
    label: "VOICE",
    icon: "wave",
    accent: "blue",
  },
  {
    name: "MP3 Cleaner & Restorer",
    description:
      "Clean up compressed audio and bring clarity back to your favorite tracks.",
    label: "RESTORE",
    icon: "spark",
    accent: "violet",
  },
  {
    name: "Classical Music Restorer",
    description:
      "Preserve the character of every performance while reducing unwanted noise.",
    label: "ARCHIVE",
    icon: "note",
    accent: "amber",
  },
  {
    name: "DJ Decks & Mixer",
    description:
      "Shape your sound and get a hands-on mix ready for the next set.",
    label: "MIX",
    icon: "sliders",
    accent: "green",
  },
] as const;

function ToolIcon({ name }: { name: (typeof tools)[number]["icon"] }) {
  const paths = {
    wave: (
      <>
        <path d="M3 12h2l2-7 4 14 3-10 2 6 2-3h3" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
        <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </>
    ),
    note: (
      <>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3" />
        <path d="M2 14h4m4-6h4m4 8h4" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function Waveform() {
  return (
    <div aria-hidden="true" className="waveform">
      {Array.from({ length: 42 }, (_, index) => (
        <span
          key={index}
          style={{ height: `${18 + ((index * 37 + 13) % 70)}%` }}
        />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">
          <a aria-label="Harmonic Studio home" className="flex items-center gap-3" href="/">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-100">
              harmonic<span className="text-zinc-500">studio</span>
            </span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-xs text-zinc-500 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              All systems ready
            </span>
            <span className="avatar" aria-label="Your profile">
              H
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 pb-20 pt-14 lg:px-10 lg:pt-[72px]">
        <section className="mb-12">
          <p className="eyebrow mb-4">YOUR AUDIO WORKSPACE</p>
          <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-100 sm:text-5xl">
                Harmonic Studio
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-zinc-400">
                Make every recording sound its best. Choose a workspace to get
                started.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-400/10 text-blue-300">
                <svg
                  aria-hidden="true"
                  className="h-[18px] w-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 3v18m-7-7 7 7 7-7" />
                  <path d="M5 10V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
                </svg>
              </span>
              <span>
                <span className="block text-xs font-medium text-zinc-200">
                  Drop in your audio
                </span>
                <span className="mt-1 block text-[11px] text-zinc-500">
                  Start with any workspace
                </span>
              </span>
            </div>
          </div>
        </section>

        <section aria-label="Audio workspaces">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-200">Workspaces</h2>
            <span className="text-xs text-zinc-600">04 tools</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {tools.map((tool, index) => (
              <a
                className={`tool-card accent-${tool.accent} group`}
                href="/workspace"
                key={tool.name}
              >
                <div className="flex items-start justify-between">
                  <span className="tool-icon">
                    <ToolIcon name={tool.icon} />
                  </span>
                  <span className="tool-label">{tool.label}</span>
                </div>
                <div className="mt-9 flex items-end justify-between gap-5">
                  <div>
                    <h3 className="text-[17px] font-medium tracking-tight text-zinc-100">
                      {tool.name}
                    </h3>
                    <p className="mt-2 max-w-[390px] text-[13px] leading-6 text-zinc-400">
                      {tool.description}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition group-hover:translate-x-1 group-hover:border-white/20 group-hover:text-zinc-200"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 12h14m-7-7 7 7-7 7" />
                    </svg>
                  </span>
                </div>
                {index === 0 && <Waveform />}
              </a>
            ))}
          </div>
        </section>

        <footer className="mt-16 flex flex-col gap-3 border-t border-white/[0.06] pt-5 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <span>Thoughtful tools for better sound.</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
            Your audio stays yours
          </span>
        </footer>
      </div>
    </main>
  );
}
