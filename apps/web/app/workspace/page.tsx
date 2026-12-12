import Link from "next/link";

export default function WorkspacePage() {
  return (
    <main className="flex min-h-screen flex-col">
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
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
            viewBox="0 0 24 24"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          All workspaces
        </Link>
        <section className="flex flex-1 flex-col items-center justify-center pb-20 text-center">
          <div className="workspace-wave mb-8" aria-hidden="true">
            {Array.from({ length: 31 }, (_, index) => (
              <span
                key={index}
                style={{ height: `${14 + ((index * 29 + 17) % 76)}%` }}
              />
            ))}
          </div>
          <p className="eyebrow mb-3">A CLEARER SOUND STARTS HERE</p>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-zinc-100 sm:text-4xl">
            Your workspace is ready
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-zinc-400">
            Choose a tool from the studio dashboard to begin working with your
            audio.
          </p>
          <Link className="primary-button mt-8" href="/">
            Browse workspaces
            <svg
              aria-hidden="true"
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
          </Link>
        </section>
      </div>
    </main>
  );
}
