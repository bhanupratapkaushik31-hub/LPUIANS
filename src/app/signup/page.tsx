"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import ThemeToggle from "@/components/ThemeToggle";

type MessageState = {
  type: "success" | "error";
  text: string;
} | null;

type FieldName =
  | "fullName"
  | "registrationNumber"
  | "section"
  | "admissionYear"
  | "mobileNumber"
  | "password"
  | "confirmPassword"
  | "programCode";

export default function SignupPage() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  const [message, setMessage] = useState<MessageState>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorField, setErrorField] = useState<FieldName | null>(null);

  // Password checks
  const hasMinimumLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  function getInputClass(field: FieldName) {
    const base = isLight
      ? "w-full rounded-xl border px-4 py-3 text-[#051A24] text-sm outline-none transition placeholder:text-[#051A24]/35 bg-[#051A24]/04"
      : "w-full rounded-xl border bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 backdrop-blur-md focus:bg-white/10";

    if (errorField === field) {
      return `${base} border-red-400/70 focus:border-red-400 focus:ring-2 focus:ring-red-400/15`;
    }

    return `${base} ${
      isLight
        ? "border-[#051A24]/12 focus:border-[#051A24] focus:ring-2 focus:ring-[#051A24]/08"
        : "border-white/15 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
    }`;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);
    setMessage(null);
    setErrorField(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = String(formData.get("fullName") || "").trim();
    const registrationNumber = String(formData.get("registrationNumber") || "").trim().toUpperCase();
    const section = String(formData.get("section") || "").trim().toUpperCase();
    const admissionYear = Number(formData.get("admissionYear"));
    const mobileNumber = String(formData.get("mobileNumber") || "").trim();

    // Client-side validation
    if (fullName.length < 2) {
      setMessage({ type: "error", text: "Full name must be at least 2 characters." });
      setErrorField("fullName");
      setLoading(false);
      return;
    }

    if (registrationNumber.length < 5) {
      setMessage({ type: "error", text: "Enter a valid registration number." });
      setErrorField("registrationNumber");
      setLoading(false);
      return;
    }

    if (section.length < 2) {
      setMessage({ type: "error", text: "Enter a valid section." });
      setErrorField("section");
      setLoading(false);
      return;
    }

    if (!Number.isInteger(admissionYear) || admissionYear < 2020 || admissionYear > 2035) {
      setMessage({ type: "error", text: "Enter a valid admission year." });
      setErrorField("admissionYear");
      setLoading(false);
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setMessage({ type: "error", text: "Enter a valid 10-digit Indian mobile number." });
      setErrorField("mobileNumber");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setMessage({ type: "error", text: "Password must be at least 8 characters." });
      setErrorField("password");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      setErrorField("confirmPassword");
      setLoading(false);
      return;
    }

    const programCode = String(formData.get("programCode") || "").trim();
    if (!programCode) {
      setMessage({ type: "error", text: "Please select an academic program." });
      setErrorField("programCode");
      setLoading(false);
      return;
    }

    const data = { fullName, registrationNumber, section, admissionYear, mobileNumber, password, confirmPassword, programCode };

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage({ type: "error", text: result.message || "Something went wrong." });
        if (result.field) {
          setErrorField(result.field as FieldName);
        }
        return;
      }

      setMessage({
        type: "success",
        text: result.message || "Account created successfully! Redirecting to login...",
      });

      setErrorField(null);
      form.reset();
      setPassword("");
      setConfirmPassword("");

      // Redirect after success
      window.setTimeout(() => {
        router.replace("/");
      }, 1500);
    } catch {
      setMessage({ type: "error", text: "Unable to connect to the server. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  const textPrimary = isLight ? "text-[#051A24]" : "text-white";
  const textMuted = isLight ? "text-[#4a6276]" : "text-slate-400";
  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
    isLight ? "text-[#273C46]" : "text-slate-300"
  }`;

  return (
    <main
      className={`relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-12 transition-colors duration-300 ${
        isLight ? "bg-[#f8f9fb] text-[#051A24]" : "bg-slate-950 text-white"
      }`}
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {isLight ? (
          <>
            <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/60 blur-[120px]" />
            <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-indigo-100/40 blur-[120px]" />
          </>
        ) : (
          <>
            <div className="editorial-grid absolute inset-0 opacity-[0.05]" />
            <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[130px] animate-pulse" />
            <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[130px] animate-pulse" />
          </>
        )}
      </div>

      {/* Theme Toggle - floating top right */}
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className={`inline-block font-mondwest text-3xl font-semibold tracking-tight transition ${
              isLight ? "text-[#051A24] hover:text-[#0D212C]" : "text-white hover:text-blue-400"
            }`}
          >
            LPUIANS
          </Link>

          <div className={`mx-auto mt-3 h-0.5 w-12 rounded-full ${isLight ? "bg-[#051A24]" : "bg-blue-500"}`} />

          <h1 className={`mt-7 font-mondwest text-3xl font-semibold sm:text-4xl ${textPrimary}`}>
            Create your account
          </h1>

          <p className={`mt-3 text-sm leading-6 ${textMuted}`}>
            Join LPUIANS and start your learning journey.
          </p>
        </div>

        {/* Signup Card */}
        <div
          className={`rounded-3xl border p-6 sm:p-8 shadow-2xl transition-all duration-300 ${
            isLight
              ? "border-[#051A24]/08 bg-white shadow-[0_8px_40px_rgba(5,26,36,0.10)]"
              : "border-white/10 bg-white/10 backdrop-blur-xl hover:border-white/20"
          }`}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className={labelClass}>Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                placeholder="Enter your full name"
                onChange={() => { if (errorField === "fullName") setErrorField(null); }}
                className={getInputClass("fullName")}
              />
            </div>

            {/* Registration Number */}
            <div>
              <label htmlFor="registrationNumber" className={labelClass}>Registration Number</label>
              <input
                id="registrationNumber"
                name="registrationNumber"
                type="text"
                required
                autoComplete="off"
                placeholder="Enter your registration number"
                onInput={(e) => { e.currentTarget.value = e.currentTarget.value.toUpperCase(); }}
                onChange={() => { if (errorField === "registrationNumber") setErrorField(null); }}
                className={getInputClass("registrationNumber")}
              />
            </div>

            {/* Section & Admission Year */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="section" className={labelClass}>Section</label>
                <input
                  id="section"
                  name="section"
                  type="text"
                  required
                  autoComplete="off"
                  placeholder="e.g. K25AB"
                  onInput={(e) => { e.currentTarget.value = e.currentTarget.value.toUpperCase(); }}
                  onChange={() => { if (errorField === "section") setErrorField(null); }}
                  className={getInputClass("section")}
                />
              </div>
              <div>
                <label htmlFor="admissionYear" className={labelClass}>Admission Year</label>
                <input
                  id="admissionYear"
                  name="admissionYear"
                  type="number"
                  required
                  min={2020}
                  max={2035}
                  inputMode="numeric"
                  placeholder="e.g. 2025"
                  onChange={() => { if (errorField === "admissionYear") setErrorField(null); }}
                  className={getInputClass("admissionYear")}
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="mobileNumber" className={labelClass}>Mobile Number</label>
              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                required
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                placeholder="Enter 10-digit mobile number"
                onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 10); }}
                onChange={() => { if (errorField === "mobileNumber") setErrorField(null); }}
                className={getInputClass("mobileNumber")}
              />
              <p className={`mt-2 text-xs ${textMuted}`}>Enter a valid 10-digit Indian mobile number.</p>
            </div>

            {/* Course / Program */}
            <div>
              <label htmlFor="programCode" className={labelClass}>Course / Program</label>
              <select
                id="programCode"
                name="programCode"
                required
                defaultValue=""
                onChange={() => { if (errorField === "programCode") setErrorField(null); }}
                className={getInputClass("programCode")}
              >
                <option value="" disabled className={isLight ? "bg-white text-[#4a6276]" : "bg-slate-900 text-slate-400"}>
                  Select your academic program
                </option>
                <option value="P132" className={isLight ? "bg-white text-[#051A24]" : "bg-slate-900 text-white"}>
                  P132 — B.Tech. (Computer Science and Engineering)
                </option>
                <option value="P132-NNP" className={isLight ? "bg-white text-[#051A24]" : "bg-slate-900 text-white"}>
                  P132-NNP — B.Tech. (CSE - AI and ML)
                </option>
              </select>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorField === "password") setErrorField(null);
                  }}
                  className={`${getInputClass("password")} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                    isLight
                      ? "text-[#051A24] hover:bg-[#051A24]/06"
                      : "text-blue-400 hover:bg-white/5"
                  }`}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Password Requirements */}
              {password.length > 0 && (
                <div
                  className={`mt-3 grid grid-cols-2 gap-2 rounded-xl border p-3 ${
                    isLight ? "border-[#051A24]/08 bg-[#051A24]/02" : "border-white/5 bg-white/5"
                  }`}
                >
                  {[
                    { label: "8+ characters", ok: hasMinimumLength },
                    { label: "Uppercase letter", ok: hasUppercase },
                    { label: "Lowercase letter", ok: hasLowercase },
                    { label: "Number", ok: hasNumber },
                  ].map((req, i) => (
                    <p key={i} className={`text-xs ${req.ok ? "text-emerald-600" : textMuted}`}>
                      {req.ok ? "✓" : "○"} {req.label}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>Confirm Password</label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorField === "confirmPassword") setErrorField(null);
                  }}
                  className={`${getInputClass("confirmPassword")} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((p) => !p)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                    isLight
                      ? "text-[#051A24] hover:bg-[#051A24]/06"
                      : "text-blue-400 hover:bg-white/5"
                  }`}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>

              {confirmPassword.length > 0 && (
                <p className={`mt-2 text-xs font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"}`}>
                  {passwordsMatch ? "✓ Passwords match" : "✕ Passwords do not match"}
                </p>
              )}
            </div>

            {/* Success / Error Message */}
            {message && (
              <div
                role="alert"
                className={`rounded-xl border p-4 ${
                  message.type === "success"
                    ? isLight
                      ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                      : "border-green-500/25 bg-green-500/10 text-green-300"
                    : isLight
                    ? "border-red-100 bg-red-50 text-red-600"
                    : "border-red-500/25 bg-red-500/10 text-red-300"
                }`}
              >
                <p className="text-sm font-semibold">
                  {message.type === "success" ? "✓ " : "✕ "}
                  {message.text}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`flex w-full items-center justify-center rounded-xl py-3.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md btn-shadow-primary ${
                isLight
                  ? "bg-[#051A24] hover:bg-[#0D212C]"
                  : "bg-blue-600 hover:bg-blue-500"
              }`}
            >
              {loading ? (
                <span className="flex items-center gap-3">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating Account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className={`mt-7 border-t pt-6 ${isLight ? "border-[#051A24]/08" : "border-white/5"}`}>
            <p className={`text-center text-xs font-semibold ${textMuted}`}>
              Already have an account?{" "}
              <Link
                href="/"
                className={`font-bold hover:underline ${isLight ? "text-[#051A24]" : "text-blue-400"}`}
              >
                Log In
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className={`mt-6 text-center text-xs font-bold tracking-wide ${textMuted}`}>
          LPUIANS · Learn smarter, prepare better.
        </p>
      </div>
    </main>
  );
}