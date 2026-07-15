export default function SemesterLoading() {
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
        {/* Back navigation */}
        <div className="h-4 w-32 rounded skeleton-shimmer" />

        {/* Semester Header */}
        <div className="border-b border-white/5 pb-5">
          <div className="h-3 w-16 rounded skeleton-shimmer" />
          <div className="h-10 w-64 rounded mt-3 skeleton-shimmer" />
        </div>

        {/* Subjects list skeleton */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-2xl border border-white/5 bg-slate-950/10 p-6 h-40 skeleton-shimmer" />
          ))}
        </div>
      </main>
    </div>
  );
}
