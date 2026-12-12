import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import TopNavigation from "@/components/TopNavigation";

const products = [
  {
    title: "Verbal Audio Cleaner",
    description: "Make every voice recording sound clear, balanced, and ready to share.",
    label: "VOICE & PODCAST",
    icon: "voice",
    accent: "from-sky-400/20 to-blue-500/5",
    iconColor: "text-sky-300",
    href: "/workspace",
  },
  {
    title: "MP3 Cleaner & Restorer",
    description: "Remove unwanted noise and bring detail back to your audio files.",
    label: "AUDIO RESTORATION",
    icon: "restore",
    accent: "from-violet-400/20 to-indigo-500/5",
    iconColor: "text-violet-300",
    href: "/workspace",
  },
  {
    title: "Classical Music Restorer",
    description: "Preserve the character of recordings while reducing clicks and hiss.",
    label: "MUSIC PRESERVATION",
    icon: "music",
    accent: "from-amber-400/20 to-orange-500/5",
    iconColor: "text-amber-300",
    href: "/workspace",
  },
  {
    title: "DJ Decks & Mixer",
    description: "Shape your mix with intuitive decks, controls, and live audio tools.",
    label: "PERFORMANCE",
    icon: "mixer",
    accent: "from-emerald-400/20 to-teal-500/5",
    iconColor: "text-emerald-300",
    href: "/workspace",
  },
];

function ProductIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {
    voice: (
      <>
        <path d="M12 3v18M8 7v10M4 10v4m12-7v10m4-7v4" />
      </>
    ),
    restore: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.5 9A7 7 0 0 1 17 6l3 6M4 12l3 6a7 7 0 0 0 11.5-3" />
      </>
    ),
    music: (
      <>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </>
    ),
    mixer: (
      <>
        <path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3" />
        <path d="M2 14h4m4-6h4m4 8h4" />
      </>
    ),
  };

  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <TopNavigation />
        <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.06] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-blue-200">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Your audio workspace
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-studio-primary sm:text-[34px]">Harmonic Studio</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-studio-muted">
                A clearer sound starts here. Choose a tool and bring your next audio project to life.
              </p>
            </div>
            <Link href="/workspace" className="inline-flex w-fit items-center gap-2 rounded-lg bg-studio-accent px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_24px_rgba(59,130,246,0.2)] transition hover:bg-studio-hover">
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 4a.75.75 0 0 1 .75.75v4.5h4.5a.75.75 0 0 1 0 1.5h-4.5v4.5a.75.75 0 0 1-1.5 0v-4.5h-4.5a.75.75 0 0 1 0-1.5h4.5v-4.5A.75.75 0 0 1 10 4Z" />
              </svg>
              New audio project
            </Link>
          </div>

          <section aria-labelledby="tools-heading" className="mt-10">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 id="tools-heading" className="text-sm font-semibold text-studio-primary">Choose your studio</h2>
                <p className="mt-1 text-xs text-studio-muted">Specialized tools for every kind of audio.</p>
              </div>
              <span className="text-[10px] text-studio-muted">04 TOOLS</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product.title}
                  href={product.href}
                  className="group relative overflow-hidden rounded-2xl border border-studio-border/80 bg-studio-surface/70 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-studio-surface"
                >
                  <div className={`pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${product.accent} opacity-70 blur-2xl transition group-hover:opacity-100`} />
                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <span className={`grid h-11 w-11 place-items-center rounded-xl border border-white/[0.06] bg-gradient-to-br ${product.accent} ${product.iconColor}`}>
                        <ProductIcon name={product.icon} />
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-lg text-studio-muted transition group-hover:bg-blue-500/10 group-hover:text-blue-300">
                        <svg aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3.5 10a.75.75 0 0 1 .75-.75h9.69L10.72 6.03a.75.75 0 1 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 1 1-1.06-1.06l3.22-3.22H4.25A.75.75 0 0 1 3.5 10Z" clipRule="evenodd" />
                        </svg>
                      </span>
                    </div>
                    <p className="mt-5 text-[9px] font-semibold tracking-[0.16em] text-studio-muted">{product.label}</p>
                    <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-studio-primary">{product.title}</h3>
                    <p className="mt-2 min-h-[40px] text-xs leading-5 text-studio-muted">{product.description}</p>
                    <div className="mt-5 flex items-center gap-2 border-t border-studio-border/60 pt-3.5 text-[11px] font-medium text-studio-secondary transition group-hover:text-blue-200">
                      Open studio <span aria-hidden="true" className="text-blue-300">→</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="recent-heading" className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 id="recent-heading" className="text-sm font-semibold text-studio-primary">Recent projects</h2>
                <p className="mt-1 text-xs text-studio-muted">Pick up where you left off.</p>
              </div>
              <button className="text-xs font-medium text-studio-muted transition hover:text-studio-primary">View all <span aria-hidden="true">→</span></button>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-studio-border/80 bg-white/[0.015] px-6 py-10 text-center">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-studio-border bg-studio-surface text-studio-muted">
                <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                </svg>
              </span>
              <p className="mt-3 text-xs font-medium text-studio-secondary">Your next great sound starts here</p>
              <p className="mt-1 max-w-sm text-[11px] leading-5 text-studio-muted">Create a project to keep your audio files, edits, and exports together.</p>
              <Link href="/workspace" className="mt-4 text-[11px] font-medium text-blue-300 transition hover:text-blue-200">Start a project <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
