import Link from "next/link";
import AudioWorkspace from "@/components/AudioWorkspace";
import Sidebar from "@/components/Sidebar";
import TopNavigation from "@/components/TopNavigation";

export default function WorkspacePage() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <TopNavigation />
        <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9">
          <div className="mb-6">
            <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-[11px] text-studio-muted transition hover:text-studio-primary">
              <span aria-hidden="true">←</span> All tools
            </Link>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">Harmonic Studio</p>
                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">New audio project</h1>
                <p className="mt-1.5 text-xs text-studio-muted">Import your audio to get started with your workspace.</p>
              </div>
              <span className="rounded-md border border-studio-border/70 bg-studio-surface/70 px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-studio-muted">Untitled project</span>
            </div>
          </div>
          <AudioWorkspace />
        </main>
      </div>
    </div>
  );
}
