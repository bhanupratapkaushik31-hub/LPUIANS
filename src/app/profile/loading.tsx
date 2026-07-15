export default function ProfileLoading() {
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

      <main className="mx-auto max-w-2xl px-6 py-10 sm:py-12 space-y-8">
        <div className="h-4 w-32 rounded skeleton-shimmer" />

        {/* Profile Card Skeleton */}
        <div className="rounded-3xl border border-white/5 bg-slate-950/20 p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full skeleton-shimmer" />
            <div>
              <div className="h-6 w-48 rounded skeleton-shimmer" />
              <div className="h-3.5 w-32 rounded mt-2 skeleton-shimmer" />
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center h-12 rounded-xl bg-slate-950/10 px-4 skeleton-shimmer" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
