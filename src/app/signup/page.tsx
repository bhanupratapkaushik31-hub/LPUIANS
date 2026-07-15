"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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

  const [message, setMessage] =
    useState<MessageState>(null);

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [errorField, setErrorField] =
    useState<FieldName | null>(null);

  // Password checks
  const hasMinimumLength = password.length >= 8;

  const hasUppercase = /[A-Z]/.test(password);

  const hasLowercase = /[a-z]/.test(password);

  const hasNumber = /\d/.test(password);

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  function getInputClass(field: FieldName) {
    const baseClass =
      "w-full rounded-xl border bg-white/5 border-white/10 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 backdrop-blur-md focus:bg-white/10";

    if (errorField === field) {
      return `${baseClass} border-red-500/70 focus:border-red-400 focus:ring-2 focus:ring-red-500/20`;
    }

    return `${baseClass} border-white/20 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20`;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);
    setMessage(null);
    setErrorField(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = String(
      formData.get("fullName") || ""
    ).trim();

    const registrationNumber = String(
      formData.get("registrationNumber") || ""
    )
      .trim()
      .toUpperCase();

    const section = String(
      formData.get("section") || ""
    )
      .trim()
      .toUpperCase();

    const admissionYear = Number(
      formData.get("admissionYear")
    );

    const mobileNumber = String(
      formData.get("mobileNumber") || ""
    ).trim();

    // Basic client-side checks
    if (fullName.length < 2) {
      setMessage({
        type: "error",
        text: "Full name must be at least 2 characters.",
      });

      setErrorField("fullName");
      setLoading(false);
      return;
    }

    if (registrationNumber.length < 5) {
      setMessage({
        type: "error",
        text: "Enter a valid registration number.",
      });

      setErrorField("registrationNumber");
      setLoading(false);
      return;
    }

    if (section.length < 2) {
      setMessage({
        type: "error",
        text: "Enter a valid section.",
      });

      setErrorField("section");
      setLoading(false);
      return;
    }

    if (
      !Number.isInteger(admissionYear) ||
      admissionYear < 2020 ||
      admissionYear > 2035
    ) {
      setMessage({
        type: "error",
        text: "Enter a valid admission year.",
      });

      setErrorField("admissionYear");
      setLoading(false);
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      setMessage({
        type: "error",
        text: "Enter a valid 10-digit Indian mobile number.",
      });

      setErrorField("mobileNumber");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setMessage({
        type: "error",
        text: "Password must be at least 8 characters.",
      });

      setErrorField("password");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setMessage({
        type: "error",
        text: "Passwords do not match.",
      });

      setErrorField("confirmPassword");
      setLoading(false);
      return;
    }

    const programCode = String(formData.get("programCode") || "").trim();
    if (!programCode) {
      setMessage({
        type: "error",
        text: "Please select an academic program.",
      });
      setErrorField("programCode");
      setLoading(false);
      return;
    }

    const data = {
      fullName,
      registrationNumber,
      section,
      admissionYear,
      mobileNumber,
      password,
      confirmPassword,
      programCode,
    };

    try {
      const response = await fetch(
        "/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage({
          type: "error",
          text:
            result.message ||
            "Something went wrong.",
        });

        if (result.field) {
          setErrorField(
            result.field as FieldName
          );
        }

        return;
      }

      setMessage({
        type: "success",
        text:
          result.message ||
          "Account created successfully! Redirecting to login...",
      });

      setErrorField(null);

      form.reset();

      setPassword("");
      setConfirmPassword("");

      // Redirect to login after success
      window.setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setMessage({
        type: "error",
        text: "Unable to connect to the server. Please try again.",
      });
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
          <Link
            href="/"
            className="inline-block font-display text-3xl font-extrabold tracking-tight text-white transition hover:text-blue-400"
          >
            LPUIANS
          </Link>

          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-blue-500" />

          <h1 className="mt-7 font-display text-3xl font-extrabold sm:text-4xl text-white">
            Create your account
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Join LPUIANS and start your learning journey.
          </p>
        </div>

        {/* Signup Card */}
        <div className="arch-card shadow-2xl sm:p-8 p-6 bg-white/10 border-white/10 backdrop-blur-xl transition hover:border-white/20">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Full Name
              </label>

              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                placeholder="Enter your full name"
                onChange={() => {
                  if (
                    errorField === "fullName"
                  ) {
                    setErrorField(null);
                  }
                }}
                className={getInputClass(
                  "fullName"
                )}
              />
            </div>

            {/* Registration Number */}
            <div>
              <label
                htmlFor="registrationNumber"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Registration Number
              </label>

              <input
                id="registrationNumber"
                name="registrationNumber"
                type="text"
                required
                autoComplete="off"
                placeholder="Enter your registration number"
                onInput={(event) => {
                  event.currentTarget.value =
                    event.currentTarget.value.toUpperCase();
                }}
                onChange={() => {
                  if (
                    errorField ===
                    "registrationNumber"
                  ) {
                    setErrorField(null);
                  }
                }}
                className={getInputClass(
                  "registrationNumber"
                )}
              />
            </div>

            {/* Section and Admission Year */}
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Section */}
              <div>
                <label
                  htmlFor="section"
                  className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
                >
                  Section
                </label>

                <input
                  id="section"
                  name="section"
                  type="text"
                  required
                  autoComplete="off"
                  placeholder="e.g. K25AB"
                  onInput={(event) => {
                    event.currentTarget.value =
                      event.currentTarget.value.toUpperCase();
                  }}
                  onChange={() => {
                    if (
                      errorField === "section"
                    ) {
                      setErrorField(null);
                    }
                  }}
                  className={getInputClass(
                    "section"
                  )}
                />
              </div>

              {/* Admission Year */}
              <div>
                <label
                  htmlFor="admissionYear"
                  className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
                >
                  Admission Year
                </label>

                <input
                  id="admissionYear"
                  name="admissionYear"
                  type="number"
                  required
                  min={2020}
                  max={2035}
                  inputMode="numeric"
                  placeholder="e.g. 2025"
                  onChange={() => {
                    if (
                      errorField ===
                      "admissionYear"
                    ) {
                      setErrorField(null);
                    }
                  }}
                  className={getInputClass(
                    "admissionYear"
                  )}
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label
                htmlFor="mobileNumber"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Mobile Number
              </label>

              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                required
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                placeholder="Enter 10-digit mobile number"
                onInput={(event) => {
                  event.currentTarget.value =
                    event.currentTarget.value
                      .replace(/\D/g, "")
                      .slice(0, 10);
                }}
                onChange={() => {
                  if (
                    errorField ===
                    "mobileNumber"
                  ) {
                    setErrorField(null);
                  }
                }}
                className={getInputClass(
                  "mobileNumber"
                )}
              />

              <p className="mt-2 text-xs text-slate-400">
                Enter a valid 10-digit Indian mobile
                number.
              </p>
            </div>

            {/* Course / Program */}
            <div>
              <label
                htmlFor="programCode"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Course / Program
              </label>

              <select
                id="programCode"
                name="programCode"
                required
                defaultValue=""
                onChange={() => {
                  if (errorField === "programCode") {
                    setErrorField(null);
                  }
                }}
                className={getInputClass("programCode")}
              >
                <option value="" disabled className="bg-slate-900 text-slate-400">
                  Select your academic program
                </option>
                <option value="P132" className="bg-slate-900 text-white">
                  P132 — B.Tech. (Computer Science and Engineering)
                </option>
                <option value="P132-NNP" className="bg-slate-900 text-white">
                  P132-NNP — B.Tech. (CSE - AI and ML)
                </option>
              </select>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(event) => {
                    setPassword(
                      event.target.value
                    );

                    if (
                      errorField === "password"
                    ) {
                      setErrorField(null);
                    }
                  }}
                  className={`${getInputClass(
                    "password"
                  )} pr-20`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 transition hover:bg-[#0a152d]/10 hover:text-blue-500"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>

              {/* Password Requirements */}
              {password.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/5 bg-white/5 p-3">
                  <p
                    className={`text-xs ${
                      hasMinimumLength
                        ? "text-green-400"
                        : "text-slate-400"
                    }`}
                  >
                    {hasMinimumLength
                      ? "✓"
                      : "○"}{" "}
                    8+ characters
                  </p>

                  <p
                    className={`text-xs ${
                      hasUppercase
                        ? "text-green-400"
                        : "text-slate-400"
                    }`}
                  >
                    {hasUppercase
                      ? "✓"
                      : "○"}{" "}
                    Uppercase letter
                  </p>

                  <p
                    className={`text-xs ${
                      hasLowercase
                        ? "text-green-400"
                        : "text-slate-400"
                    }`}
                  >
                    {hasLowercase
                      ? "✓"
                      : "○"}{" "}
                    Lowercase letter
                  </p>

                  <p
                    className={`text-xs ${
                      hasNumber
                        ? "text-green-400"
                        : "text-slate-400"
                    }`}
                  >
                    {hasNumber
                      ? "✓"
                      : "○"}{" "}
                    Number
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-[10px] font-bold text-slate-300 uppercase tracking-wider"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  required
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(
                      event.target.value
                    );

                    if (
                      errorField ===
                      "confirmPassword"
                    ) {
                      setErrorField(null);
                    }
                  }}
                  className={`${getInputClass(
                    "confirmPassword"
                  )} pr-20`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 transition hover:bg-[#0a152d]/10 hover:text-blue-500"
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>

              {/* Password Match Status */}
              {confirmPassword.length > 0 && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    passwordsMatch
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {passwordsMatch
                    ? "✓ Passwords match"
                    : "✕ Passwords do not match"}
                </p>
              )}
            </div>

            {/* Success / Error Message */}
            {message && (
              <div
                role="alert"
                className={`rounded-xl border p-4 ${
                  message.type === "success"
                    ? "border-green-500/25 bg-green-500/10"
                    : "border-red-500/25 bg-red-500/10"
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    message.type === "success"
                      ? "text-green-300"
                      : "text-red-300"
                  }`}
                >
                  {message.type === "success"
                    ? "✓ "
                    : "✕ "}
                  {message.text}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 py-3.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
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
          <div className="mt-7 border-t border-white/5 pt-6">
            <p className="text-center text-xs text-slate-400 font-semibold">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-blue-400 hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500 font-bold tracking-wide">
          LPUIANS · Learn smarter, prepare better.
        </p>
      </div>
    </main>
  );
}