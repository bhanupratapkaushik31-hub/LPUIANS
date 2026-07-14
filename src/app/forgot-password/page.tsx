"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [registrationNumber, setRegistrationNumber] =
    useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");

      if (
        !registrationNumber.trim() ||
        !mobileNumber.trim()
      ) {
        setError(
          "Registration number and mobile number are required."
        );
        return;
      }

      const response = await fetch(
        "/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            registrationNumber:
              registrationNumber.trim(),
            mobileNumber: mobileNumber.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            "Unable to verify your account details."
        );
        return;
      }

      // Make sure reset token exists
      if (!data.resetToken) {
        setError(
          "Reset token was not received. Please try again."
        );
        return;
      }

      // Redirect to reset password page
      router.push(
        `/reset-password?token=${encodeURIComponent(
          data.resetToken
        )}`
      );
    } catch (error) {
      console.error("Forgot password error:", error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="editorial-grid absolute inset-0 opacity-[0.05]" />
        <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[130px] animate-pulse duration-[8000ms]" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[130px] animate-pulse duration-[10000ms]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <div className="text-center">
          <Link
            href="/"
            className="font-display text-3xl font-extrabold tracking-tight text-white transition hover:text-blue-400"
          >
            LPUIANS
          </Link>

          <h1 className="mt-8 font-display text-3xl font-extrabold text-white">
            Forgot Password?
          </h1>

          <p className="mt-3 leading-6 text-slate-400 text-sm">
            Enter your registration number and registered mobile number to verify your account.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 arch-card shadow-2xl p-6 sm:p-8 bg-white/10 border-white/10 backdrop-blur-xl transition hover:border-white/20"
        >
          {/* Error Message */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-500/25 bg-red-500/10 p-4">
              <p className="text-sm font-semibold text-red-300">
                ✕ {error}
              </p>
            </div>
          )}

          {/* Registration Number */}
          <div>
            <label
              htmlFor="registrationNumber"
              className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Registration Number
            </label>

            <input
              id="registrationNumber"
              type="text"
              required
              value={registrationNumber}
              onChange={(event) =>
                setRegistrationNumber(
                  event.target.value.toUpperCase()
                )
              }
              placeholder="e.g. 12204533"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:bg-white/10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Mobile Number */}
          <div className="mt-6">
            <label
              htmlFor="mobileNumber"
              className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Registered Mobile Number
            </label>

            <input
              id="mobileNumber"
              type="tel"
              required
              value={mobileNumber}
              onChange={(event) =>
                setMobileNumber(event.target.value)
              }
              placeholder="e.g. 9876543210"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:bg-white/10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Verify Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3.5 font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
          >
            {isSubmitting
              ? "Verifying..."
              : "Verify Account"}
          </button>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-xs font-bold uppercase tracking-wider text-blue-400 hover:underline"
            >
              ← Back to Login
            </Link>
          </div>
        </form>

        {/* Security Note */}
        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-center">
          <p className="text-sm leading-6 text-slate-400 font-semibold">
            🔐 Your account details are used only to verify
            your identity.
          </p>
        </div>
      </div>
    </main>
  );
}