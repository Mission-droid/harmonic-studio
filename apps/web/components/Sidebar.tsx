import Link from "next/link";

const navigation = [
  { label: "Overview", href: "/", icon: "grid" },
  { label: "Workspace", href: "/workspace", icon: "wave" },
  { label: "Audio assets", href: "/workspace", icon: "file" },
  { label: "Processing jobs", href: "/workspace", icon: "activity" },
  { label: "Presets", href: "/workspace", icon: "sliders" },
];

function NavIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    wave: <path d="M3 12h2l2-7 4 14 4-14 3 14 2-7h1" />,
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
    activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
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
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden w-[244px] shrink-0 border-r border-studio-border/70 bg-black/10 px-4 py-6 lg:flex lg:flex-col">
      <Link href="/" className="mb-10 flex items-center gap-3 px-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-studio-accent text-white shadow-[0_0_24px_rgba(59,130,246,0.28)]">
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
            <path d="M3 12h2l2-6 4 12 4-12 3 12 2-6h1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-semibold tracking-wide text-studio-primary">Harmonic</span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-studio-muted">Audio studio</span>
        </span>
      </Link>

      <div className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-studio-muted">
        Workspace
      </div>
      <nav aria-label="Main navigation" className="space-y-1">
        {navigation.map((item, index) => (
          <Link
            key={item.label}
            href={item.href}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
              index === 0
                ? "bg-blue-500/10 font-medium text-blue-300 ring-1 ring-inset ring-blue-400/15"
                : "text-studio-muted hover:bg-white/[0.04] hover:text-studio-primary"
            }`}
          >
            <NavIcon name={item.icon} />
            {item.label}
            {item.label === "Processing jobs" && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
          </Link>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-studio-border/70 bg-studio-surface/70 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-studio-secondary">Studio storage</span>
          <span className="text-[10px] text-studio-muted">68%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full w-[68%] rounded-full bg-blue-500" />
        </div>
        <p className="mt-2 text-[10px] text-studio-muted">6.8 GB of 10 GB used</p>
        <button className="mt-3 text-xs font-medium text-blue-300 transition hover:text-blue-200">
          Manage plan <span aria-hidden="true">→</span>
        </button>
      </div>
    </aside>
  );
}
