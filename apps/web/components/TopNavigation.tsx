import Link from "next/link";

export default function TopNavigation() {
  return (
    <header className="flex h-[68px] items-center justify-between border-b border-studio-border/70 px-5 sm:px-8">
      <div className="flex items-center gap-3 lg:hidden">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-studio-accent text-white">
          <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none">
            <path d="M3 12h2l2-6 4 12 4-12 3 12 2-6h1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-sm font-semibold">Harmonic Studio</span>
      </div>
      <div className="hidden items-center gap-2 text-xs text-studio-muted lg:flex">
        <span>Studio</span>
        <span className="text-studio-border">/</span>
        <span className="text-studio-secondary">My workspace</span>
      </div>

      <div className="ml-auto flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-full border border-studio-border/70 bg-studio-surface/70 px-3 py-1.5 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
          <span className="text-[11px] text-studio-secondary">All systems operational</span>
        </div>
        <button aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg text-studio-muted transition hover:bg-white/[0.05] hover:text-studio-primary">
          <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-400" />
        </button>
        <span className="h-7 w-px bg-studio-border/70" />
        <button aria-label="Open profile menu" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-blue-300/20 bg-gradient-to-br from-blue-400/30 to-indigo-500/20 text-xs font-semibold text-blue-100">
            JD
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-xs font-medium text-studio-primary">Jordan Davis</span>
            <span className="mt-0.5 block text-[10px] text-studio-muted">Creator plan</span>
          </span>
          <svg aria-hidden="true" className="hidden h-3.5 w-3.5 text-studio-muted sm:block" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.2 7.7a.75.75 0 0 1 1.06 0L10 11.44l3.74-3.75a.75.75 0 1 1 1.06 1.06l-4.27 4.28a.75.75 0 0 1-1.06 0L5.2 8.76a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </button>
        <Link href="/workspace" className="hidden rounded-lg bg-studio-accent px-3.5 py-2 text-xs font-medium text-white shadow-[0_4px_18px_rgba(59,130,246,0.22)] transition hover:bg-studio-hover md:inline-flex">
          Open workspace
        </Link>
      </div>
    </header>
  );
}
