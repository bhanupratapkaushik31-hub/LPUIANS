"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, X, Check } from "lucide-react";

type ElectiveOption = {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
};

type ElectiveSelectCardProps = {
  basketId: string;
  basketName: string;
  options: ElectiveOption[];
  recommendation?: string; // code of recommended subject
};

export default function ElectiveSelectCard({
  basketId,
  basketName,
  options,
  recommendation,
}: ElectiveSelectCardProps) {
  const router = useRouter();
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isPairedCoreElective =
    basketName.toUpperCase().includes("CORE ELECTIVE 1") ||
    basketName.toUpperCase().includes("CORE ELECTIVE 2") ||
    basketName.toUpperCase().includes("CORE_ELECTIVE_1") ||
    basketName.toUpperCase().includes("CORE_ELECTIVE_2");

  async function handleSave(subjectIdToSave?: string) {
    const targetId = subjectIdToSave || selectedSubjectId;
    if (!targetId) {
      setError("Please select an option.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/electives/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          basketId,
          subjectId: targetId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to save selection.");
        return;
      }

      setSuccess(true);
      setIsModalOpen(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // --- Inline layout for Core Electives 1 & 2 ---
  if (isPairedCoreElective) {
    return (
      <div className="group flex flex-col justify-between rounded-2xl border border-dashed border-blue-500/25 bg-[#0B1220]/40 p-6 shadow-md relative overflow-hidden transition hover:border-blue-500/40">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
        
        <div>
          <div className="flex items-start justify-between gap-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
              Core Elective Paired Allocation
            </p>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[9px] font-bold text-blue-400 uppercase tracking-wider">
              Required
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold text-white">
            {basketName}
          </h3>
          
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Choose the subject allotted to you for Semester 1.
          </p>

          {/* Option buttons */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            {options.map((opt) => {
              const isSelected = selectedSubjectId === opt.subjectId;
              return (
                <button
                  key={opt.subjectId}
                  disabled={loading || success}
                  onClick={() => {
                    setSelectedSubjectId(opt.subjectId);
                    setError("");
                  }}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border font-bold transition text-xs cursor-pointer ${
                    isSelected
                      ? "bg-blue-600/15 border-blue-500 text-white shadow-inner shadow-blue-500/10"
                      : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-slate-300"
                  }`}
                >
                  <span className="text-sm font-extrabold">{opt.subjectCode}</span>
                  <span className="mt-1 text-[9px] font-medium text-slate-400 text-center line-clamp-1">
                    {opt.subjectName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {error && (
            <p className="mt-3 text-xs font-semibold text-red-400">
              ✕ {error}
            </p>
          )}

          <button
            onClick={() => handleSave()}
            disabled={loading || !selectedSubjectId || success}
            className="mt-6 w-full flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-xs font-bold uppercase tracking-wider text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                Saving...
              </span>
            ) : success ? (
              "✓ Selection Saved"
            ) : (
              "Confirm Selection"
            )}
          </button>
        </div>
      </div>
    );
  }

  // --- Modal-based layout for Language and generic Electives ---
  const displayBasketName = basketName.toUpperCase().includes("LANGUAGE") ? "Language Elective" : basketName;
  const isLanguageBasket = basketName.toUpperCase().includes("LANGUAGE");

  return (
    <>
      <div className="group flex flex-col justify-between rounded-2xl border border-dashed border-blue-500/25 bg-[#0B1220]/40 p-6 shadow-md relative overflow-hidden transition hover:border-blue-500/40">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
        
        <div>
          <div className="flex items-start justify-between gap-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
              Elective Allocation
            </p>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[9px] font-bold text-blue-400 uppercase tracking-wider">
              Required
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold text-white">
            {displayBasketName}
          </h3>
          
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {isLanguageBasket 
              ? "Select the language course allotted to you." 
              : "Choose an elective subject from this basket to personalize your semester learning path."}
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setIsModalOpen(true);
          }}
          disabled={success}
          className="mt-8 w-full flex items-center justify-center rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 py-3 text-xs font-bold uppercase tracking-wider text-blue-400 transition cursor-pointer"
        >
          {success ? "✓ Selection Saved" : isLanguageBasket ? "Select Language →" : "Select Subject →"}
        </button>
      </div>

      {/* Polish Modal Backdrop */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0E1726] p-6 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {displayBasketName}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Select your allotted course option.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content - List of Options */}
            <div className="mt-4 overflow-y-auto pr-1 py-1 space-y-2 flex-1">
              {options.map((opt) => {
                const isSelected = selectedSubjectId === opt.subjectId;
                const isRecommended = recommendation === opt.subjectCode;
                return (
                  <div
                    key={opt.subjectId}
                    onClick={() => {
                      setSelectedSubjectId(opt.subjectId);
                      setError("");
                    }}
                    className={`relative flex items-center justify-between rounded-xl border p-4 cursor-pointer transition duration-200 ${
                      isSelected
                        ? "bg-blue-600/15 border-blue-500 text-white"
                        : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-slate-300"
                    }`}
                  >
                    <div className="flex flex-col pr-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-white">{opt.subjectCode}</span>
                        {isRecommended && (
                          <span className="text-[9px] bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 font-bold px-1.5 py-0.5 rounded-md">
                            Recommended track continuation
                          </span>
                        )}
                      </div>
                      <span className="mt-1 text-xs text-slate-400 font-medium">
                        {opt.subjectName}
                      </span>
                    </div>

                    <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-all ${
                      isSelected 
                        ? "border-blue-500 bg-blue-500 text-white" 
                        : "border-white/20 bg-transparent"
                    }`}>
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-white/5 space-y-3">
              {error && (
                <p className="text-xs font-semibold text-red-400">
                  ✕ {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 py-3 text-xs font-bold uppercase tracking-wider text-slate-300 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSave()}
                  disabled={loading || !selectedSubjectId}
                  className="flex-1 flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-xs font-bold uppercase tracking-wider text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                      Saving...
                    </span>
                  ) : (
                    "Confirm Allocation"
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
