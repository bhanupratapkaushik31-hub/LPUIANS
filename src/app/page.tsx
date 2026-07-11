import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
            Welcome to
          </p>

          <h1 className="text-6xl font-bold tracking-tight">
            LPUIANS
          </h1>

          <p className="mt-5 text-lg text-slate-400">
            Learn. Practice. Succeed.
          </p>

          <p className="mx-auto mt-3 max-w-xl text-slate-500">
            Your learning platform for notes, practice questions, PYQs,
            and exam preparation.
          </p>
        </div>
      </main>
    </>
  );
}