import Link from "next/link";

const projects = [
  {
    title: "Northbound — final mix",
    type: "Music",
    updated: "Edited yesterday",
    color: "from-blue-500/20 to-cyan-500/5",
    bars: [18, 30, 22, 42, 28, 54, 35, 64, 42, 76, 46, 60, 33, 72, 43, 58, 25, 45, 28, 52, 33, 68, 40, 56, 22, 44, 30, 61, 37, 49, 27, 55],
  },
  {
    title: "Field notes / episode 08",
    type: "Podcast",
    updated: "Edited 3 days ago",
    color: "from-violet-500/20 to-fuchsia-500/5",
    bars: [25, 38, 21, 48, 30, 58, 34, 43, 22, 56, 35, 68, 41, 52, 28, 44, 20, 53, 33, 47, 26, 61, 35, 50, 23, 41, 29, 57, 34, 46, 20, 39],
  },
];

function Waveform({ bars, color }: { bars: number[]; color: string }) {
  return (
    <div className="flex h-12 items-center gap-[3px]" aria-hidden="true">
      {bars.map((height, index) => (
        <span
          key={index}
          className={`w-full rounded-full bg-gradient-to-t ${color} opacity-80`}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

function SectionHeading({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <div>
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-zinc-200">{title}</h2>
        <p className="mt-1 text-xs text-zinc-600">{detail}</p>
      </div>
      <Link
        href="/workspace"
        className="text-xs font-medium text-zinc-500 transition hover:text-zinc-200"
      >
        View all <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-zinc-500">YOUR STUDIO</p>
          <h1 className="text-[26px] font-semibold tracking-[-0.04em] text-zinc-100 sm:text-[30px]">
            Good to have you back.
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Pick up where you left off, or start with a fresh session.
          </p>
        </div>
        <Link
          href="/workspace"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 text-xs font-semibold text-white shadow-[0_6px_24px_rgba(59,130,246,0.18)] transition hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-[#09090b]"
        >
          <span className="text-base leading-none">+</span>
          Open workspace
        </Link>
      </div>

      <section className="mb-10 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
          <p className="text-xs text-zinc-500">Active projects</p>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-zinc-100">02</p>
          <p className="mt-1 text-[11px] text-zinc-600">Ready for your next session</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
          <p className="text-xs text-zinc-500">Audio processed</p>
          <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-zinc-100">—</p>
          <p className="mt-1 text-[11px] text-zinc-600">Processing tools are coming soon</p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-blue-500/15 bg-gradient-to-br from-blue-500/[0.09] to-transparent p-4">
          <div className="absolute -right-7 -top-8 h-28 w-28 rounded-full bg-blue-500/[0.08] blur-2xl" />
          <p className="relative text-xs text-zinc-400">Made for focused listening</p>
          <p className="relative mt-3 text-sm font-medium text-zinc-200">Your studio, in one place.</p>
          <p className="relative mt-1 text-[11px] text-zinc-500">
            Organize projects and keep your ideas moving.
          </p>
        </div>
      </section>

      <section className="mb-10">
        <SectionHeading title="Recent projects" detail="Jump back into a recent session" />
        <div className="grid gap-3 md:grid-cols-2">
          {projects.map((project) => (
            <Link
              href="/workspace"
              key={project.title}
              className="group rounded-xl border border-white/[0.07] bg-[#101013] p-4 transition hover:border-white/[0.14] hover:bg-[#131316]"
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-[13px] font-medium text-zinc-200 transition group-hover:text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] text-zinc-600">
                    {project.type} <span className="px-1 text-zinc-800">·</span> {project.updated}
                  </p>
                </div>
                <span className="rounded-md border border-white/[0.07] px-2 py-1 text-[10px] text-zinc-500">
                  Open
                </span>
              </div>
              <div className="rounded-md border border-white/[0.04] bg-[#0b0b0e] px-3">
                <Waveform bars={project.bars} color={project.color} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Your workspace" detail="Everything you need to get started" />
        <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-white/[0.07] bg-[#101013] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400">
              <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-200">Start a new session</h3>
              <p className="mt-1 max-w-md text-xs leading-5 text-zinc-500">
                Set up a space for your next recording, mix, or restoration project. Audio processing is not enabled yet.
              </p>
            </div>
          </div>
          <Link
            href="/workspace"
            className="shrink-0 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
          >
            Go to workspace <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
