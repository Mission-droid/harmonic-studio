"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    label: "Overview",
    href: "/",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="5.5" height="5.5" rx="1.25" />
        <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.25" />
        <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.25" />
        <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.25" />
      </svg>
    ),
  },
  {
    label: "Workspace",
    href: "/workspace",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 5.5h5l1.5 1.75H17v7.5a1.25 1.25 0 0 1-1.25 1.25h-11A1.75 1.75 0 0 1 3 14.25v-8.5A.25.25 0 0 1 3.25 5.5Z" />
        <path d="M6 10v3m2-5v5m2-3v3m2-5v5m2-3v3" />
      </svg>
    ),
  },
];

function BrandMark() {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
        <path
          d="M3 12h2.5l2-6 4 12 3.25-9 2.25 6H21"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentPage = navigation.find((item) => item.href === pathname)?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-harmonic-base">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-white/[0.07] bg-[#0c0c0f] px-4 py-5 lg:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-[-0.03em] text-zinc-100">
            harmonic<span className="text-zinc-500">.studio</span>
          </span>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
          Studio
        </p>
        <nav aria-label="Main navigation" className="space-y-1">
          {navigation.map((item) => {
            const isActive = item.href === pathname;

            return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                isActive
                  ? "bg-blue-500/10 font-medium text-blue-300"
                  : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
              }`}
            >
              <span className="h-[18px] w-[18px] [&_svg]:h-full [&_svg]:w-full [&_svg]:stroke-current [&_svg]:stroke-[1.4]">
                {item.icon}
              </span>
              {item.label}
            </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-medium text-zinc-300">All systems ready</span>
          </div>
          <p className="text-[11px] leading-5 text-zinc-600">
            Your audio workspace is ready when you are.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-white/[0.07] px-2 pt-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-semibold text-zinc-300">
            HS
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-zinc-300">Studio account</p>
            <p className="mt-0.5 text-[10px] text-zinc-600">Personal workspace</p>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-10 flex h-[62px] items-center justify-between border-b border-white/[0.07] bg-[#09090b]/90 px-5 backdrop-blur-xl sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <BrandMark />
            <span className="text-sm font-semibold tracking-[-0.03em]">
              harmonic<span className="text-zinc-500">.studio</span>
            </span>
          </Link>
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1 lg:flex">
            <span className="text-xs text-zinc-600">Studio</span>
            <span className="px-1 text-zinc-700">/</span>
            <span className="text-xs text-zinc-300">{currentPage}</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] px-2.5 py-1 text-[10px] text-zinc-500 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              System operational
            </span>
            <button
              type="button"
              aria-label="Account menu"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-[10px] font-semibold text-zinc-400 transition hover:border-white/20 hover:text-white"
            >
              HS
            </button>
          </div>
        </header>
        <nav aria-label="Main navigation" className="flex gap-1 border-b border-white/[0.07] bg-[#0c0c0f] px-5 py-2 lg:hidden">
          {navigation.map((item) => {
            const isActive = item.href === pathname;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                  isActive ? "bg-blue-500/10 text-blue-300" : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="mx-auto w-full max-w-[1440px] px-5 pb-12 pt-8 sm:px-8 sm:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
