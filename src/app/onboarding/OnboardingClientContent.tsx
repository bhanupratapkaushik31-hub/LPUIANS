"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Sparkles, BookOpen } from "lucide-react";

type OnboardingClientContentProps = {
  fullName: string;
};

export default function OnboardingClientContent({
  fullName,
}: OnboardingClientContentProps) {
  const router = useRouter();
  const [programCode, setProgramCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleOnboardSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    if (!programCode) {
      setError("Please select a program to continue.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programCode }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to set program. Please try again.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-6 py-12 text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="editorial-grid absolute inset-0 opacity-[0.05]" />
        <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[130px] animate-pulse duration-[8000ms]" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[130px] animate-pulse duration-[10000ms]" />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-xl font-bold text-white mb-4">
            LP
          </div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl text-white">
            Welcome to LPUIANS
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Hey <span className="text-blue-400 font-semibold">{fullName}</span>, we need one quick detail to personalize your academic dashboard.
          </p>
        </div>

        {/* Form Card */}
        <div className="arch-card shadow-2xl sm:p-8 p-6 bg-white/10 border-white/10 backdrop-blur-xl transition hover:border-white/20">
          <form onSubmit={handleOnboardSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="program"
                className="mb-2 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Choose Academic Program
              </label>
              
              <div className="space-y-3">
                {[
                  {
                    code: "P132",
                    title: "B.Tech. (Computer Science and Engineering)",
                    desc: "Focus on standard computer science curriculum including networks, cloud computing, and core engineering tracks.",
                  },
                  {
                    code: "P132-NNP",
                    title: "B.Tech. (CSE - AI and ML)",
                    desc: "Focus on machine learning foundations, optimization algorithms, and artificial intelligence tracks.",
                  },
                ].map((prog) => (
                  <label
                    key={prog.code}
                    onClick={() => setProgramCode(prog.code)}
                    className={`block rounded-2xl border p-5 cursor-pointer transition ${
                      programCode === prog.code
                        ? "border-blue-500 bg-blue-600/10 shadow-lg shadow-blue-500/5"
                        : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="program"
                          value={prog.code}
                          checked={programCode === prog.code}
                          onChange={() => setProgramCode(prog.code)}
                          className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="font-bold text-sm text-white">{prog.code}</span>
                      </div>
                      {programCode === prog.code && (
                        <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/25 animate-pulse">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-200">{prog.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{prog.desc}</p>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-4">
                <p className="text-xs font-semibold text-red-300">✕ {error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !programCode}
              className="flex w-full items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 py-3.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
            >
              {loading ? (
                <span className="flex items-center gap-3">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Personalizing Dashboard...
                </span>
              ) : (
                "Save & Access Dashboard"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
