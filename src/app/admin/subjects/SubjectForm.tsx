"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Semester = {
  id: string;
  number: number;
  title: string;
};

type Subject = {
  id: string;
  name: string;
  code: string;
  semesterId: string;
  description: string | null;
  programSubjects?: { programCode: string }[];
};

type SubjectFormProps = {
  semesters: Semester[];
  initialSubject?: Subject;
};

export default function SubjectForm({
  semesters,
  initialSubject,
}: SubjectFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialSubject?.name ?? "");
  const [code, setCode] = useState(initialSubject?.code ?? "");
  const [semesterId, setSemesterId] = useState(
    initialSubject?.semesterId ?? ""
  );
  const [description, setDescription] = useState(
    initialSubject?.description ?? ""
  );
  const [compulsoryPrograms, setCompulsoryPrograms] = useState<string[]>(
    initialSubject?.programSubjects?.map((ps) => ps.programCode) ?? []
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(initialSubject);
  const actionUrl = isEditMode
    ? `/api/admin/subjects/${initialSubject!.id}`
    : "/api/admin/subjects";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (!name.trim() || !code.trim() || !semesterId) {
      setError("Subject name, subject code and semester are required.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("code", code.trim().toUpperCase());
      formData.append("semesterId", semesterId);
      formData.append("description", description.trim());
      formData.append("compulsoryPrograms", JSON.stringify(compulsoryPrograms));

      const response = await fetch(actionUrl, {
        method: "POST",
        body: formData,
      });

      // If response has JSON error payload
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || "Something went wrong. Please try again.");
        setIsLoading(false);
        return;
      }

      // Success
      router.push("/admin/subjects");
      router.refresh();
    } catch (error) {
      console.error("Subject form submission error:", error);
      setError("Unable to connect to the server. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/25 bg-red-500/10 p-4"
        >
          <p className="text-sm font-semibold text-red-300">✕ {error}</p>
        </div>
      )}

      {/* Subject Code */}
      <div>
        <label
          htmlFor="code"
          className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
        >
          Subject Code
        </label>

        <input
          id="code"
          type="text"
          required
          disabled={isLoading}
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            if (error) setError("");
          }}
          placeholder="e.g. CSE205"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 uppercase text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 shadow-inner"
        />
      </div>

      {/* Subject Name */}
      <div>
        <label
          htmlFor="name"
          className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
        >
          Subject Name
        </label>

        <input
          id="name"
          type="text"
          required
          disabled={isLoading}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError("");
          }}
          placeholder="e.g. Data Structures and Algorithms"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 shadow-inner"
        />
      </div>

      {/* Semester */}
      <div>
        <label
          htmlFor="semesterId"
          className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
        >
          Semester
        </label>

        <select
          id="semesterId"
          required
          disabled={isLoading}
          value={semesterId}
          onChange={(event) => {
            setSemesterId(event.target.value);
            if (error) setError("");
          }}
          className="w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 py-3 text-white outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 shadow-inner cursor-pointer"
        >
          <option value="" className="bg-[#0B1220] text-slate-400">Select Semester</option>

          {semesters.map((semester) => (
            <option key={semester.id} value={semester.id} className="bg-[#0B1220] text-white">
              Semester {semester.number} — {semester.title}
            </option>
          ))}
        </select>
      </div>

      {/* Program Mappings */}
      <div>
        <label className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider">
          Compulsory for Programs
        </label>
        <div className="mt-2 space-y-2.5">
          {[
            { code: "P132", name: "P132 — B.Tech. (Computer Science and Engineering)" },
            { code: "P132-NNP", name: "P132-NNP — B.Tech. (CSE - AI and ML)" },
          ].map((prog) => (
            <label key={prog.code} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                disabled={isLoading}
                checked={compulsoryPrograms.includes(prog.code)}
                onChange={(event) => {
                  if (event.target.checked) {
                    setCompulsoryPrograms([...compulsoryPrograms, prog.code]);
                  } else {
                    setCompulsoryPrograms(
                      compulsoryPrograms.filter((p) => p !== prog.code)
                    );
                  }
                  if (error) setError("");
                }}
                className="h-4.5 w-4.5 rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-xs text-slate-300">{prog.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
        >
          Description
        </label>

        <textarea
          id="description"
          rows={4}
          disabled={isLoading}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Enter a short description of the subject"
          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 shadow-inner"
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
              Saving...
            </span>
          ) : isEditMode ? (
            "Save Changes"
          ) : (
            "Add Subject"
          )}
        </button>

        <Link
          href="/admin/subjects"
          className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-300 transition hover:bg-white/10 cursor-pointer shadow-md"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
