import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 md:px-10">
      <header className="flex items-center gap-3 border-b border-white/10 pb-6">
        <div className="grid size-10 place-items-center rounded-xl bg-cyan-300/10 text-sm font-semibold text-cyan-200">
          SA
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">Street Agentic AI</p>
          <p className="text-xs text-slate-400">HillStreet · Open Connect workspace</p>
        </div>
      </header>
      <section className="grid flex-1 content-center gap-6 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">Unified agent workspace</p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
          One governed workspace. Multiple connected agents.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
          Street Agentic AI connects project-scoped work to Open Connect. Agent connections and private session synchronization remain disabled until their authorized interfaces are verified.
        </p>
        <div className="flex flex-wrap gap-3">
          <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-sm text-amber-100">Gateway authorization required</span>
          <span className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-slate-300">Free-only routing policy</span>
          <span className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-slate-300">Project isolation enabled by design</span>
        </div>
      </section>
      <footer className="border-t border-white/10 pt-5 text-xs text-slate-500">
        Separate application · Existing Open Connect services remain authoritative
      </footer>
    </main>
  )
}
