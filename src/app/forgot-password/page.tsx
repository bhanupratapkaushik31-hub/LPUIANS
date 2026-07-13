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
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center">
          <Link
            href="/"
            className="text-3xl font-bold tracking-tight"
          >
            <span className="text-blue-400">
              LPU
            </span>
            IANS
          </Link>

          <h1 className="mt-8 text-3xl font-bold">
            Forgot Password?
          </h1>

          <p className="mt-3 leading-6 text-slate-400">
            Enter your registration number and registered
            mobile number to verify your account.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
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
              className="block text-sm font-semibold text-slate-300"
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
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Mobile Number */}
          <div className="mt-6">
            <label
              htmlFor="mobileNumber"
              className="block text-sm font-semibold text-slate-300"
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
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Verify Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Verifying..."
              : "Verify Account"}
          </button>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              ← Back to Login
            </Link>
          </div>
        </form>

        {/* Security Note */}
        <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
          <p className="text-center text-sm leading-6 text-slate-400">
            🔐 Your account details are used only to verify
            your identity.
          </p>
        </div>
      </div>
    </main>
  );
}