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
    <main className="relative flex min-h-screen items-center justify-center bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="editorial-grid absolute inset-0 opacity-[0.6]" />
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-50 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <div className="text-center">
          <Link
            href="/"
            className="font-display text-3xl font-extrabold tracking-tight text-[#0a1b33] transition hover:text-blue-600"
          >
            LPUIANS
          </Link>

          <h1 className="mt-8 font-display text-3xl font-extrabold text-[#0a1b33]">
            Forgot Password?
          </h1>

          <p className="mt-3 leading-6 text-slate-500 text-sm">
            Enter your registration number and registered mobile number to verify your account.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 arch-card shadow-xl p-6 sm:p-8 bg-white"
        >
          {/* Error Message */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Registration Number */}
          <div>
            <label
              htmlFor="registrationNumber"
              className="block text-sm font-semibold text-slate-700 font-semibold"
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
                  event.target.value
                )
              }
              placeholder="Enter your registration number"
              className="mt-2 w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-[#0a1b33] outline-none transition placeholder:text-slate-500 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5"
            />
          </div>

          {/* Mobile Number */}
          <div className="mt-6">
            <label
              htmlFor="mobileNumber"
              className="block text-sm font-semibold text-slate-700 font-semibold"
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
              placeholder="Enter your registered mobile number"
              className="mt-2 w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-[#0a1b33] outline-none transition placeholder:text-slate-500 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5"
            />
          </div>

          {/* Verify Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#0a1b33] px-5 py-3 font-semibold text-white transition hover:bg-[#0a152d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Verifying..."
              : "Verify Account"}
          </button>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
            >
              ← Back to Login
            </Link>
          </div>
        </form>

        {/* Security Note */}
        <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-50 p-4">
          <p className="text-center text-sm leading-6 text-slate-500">
            🔐 Your account details are used only to verify
            your identity.
          </p>
        </div>
      </div>
    </main>
  );
}