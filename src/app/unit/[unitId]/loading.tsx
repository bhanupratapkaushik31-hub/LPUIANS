export default function UnitLoading() {
  return (
    <div className="min-h-screen bg-transparent text-white">
      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/40 backdrop-blur-xl transition-all duration-300">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl skeleton-shimmer" />
            <div className="h-4 w-20 rounded skeleton-shimmer" />
          </div>
          <div className="flex gap-4">
            <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-12 space-y-8">
        <div className="h-4 w-32 rounded skeleton-shimmer" />

        <div className="border-b border-white/5 pb-5">
          <div className="h-3 w-24 rounded skeleton-shimmer" />
          <div className="h-10 w-96 rounded mt-3 skeleton-shimmer" />
        </div>

        {/* Tab switcher skeleton */}
        <div className="flex gap-2 border-b border-white/5 pb-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-24 rounded-lg skeleton-shimmer" />
          ))}
        </div>

        {/* Topics/Notes cards grid */}
        <div className="grid gap-4 mt-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-white/5 bg-slate-950/10 p-6 h-20 skeleton-shimmer" />
          ))}
        </div>
      </main>
    </div>
  );
}
