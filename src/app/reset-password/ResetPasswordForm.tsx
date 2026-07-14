"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      if (!token) {
        setError(
          "Invalid password reset link. Please start again."
        );
        return;
      }

      if (!newPassword || !confirmPassword) {
        setError("Please fill in all password fields.");
        return;
      }

      if (newPassword.length < 8) {
        setError(
          "New password must be at least 8 characters long."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        setError(
          "New password and confirm password do not match."
        );
        return;
      }

      const response = await fetch(
        "/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            newPassword,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            "Unable to reset your password."
        );
        return;
      }

      setSuccess(
        data.message ||
          "Password reset successfully."
      );

      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Reset password error:", error);

      setError(
        "Something went wrong while resetting your password."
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
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />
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
            Reset Password
          </h1>

          <p className="mt-3 leading-6 text-slate-500 text-sm">
            Create a new password for your LPUIANS account.
          </p>
        </div>

        {/* Invalid Token */}
        {!token && (
          <div className="mt-10 arch-card shadow-xl p-6 border-red-500/20 bg-red-500/5 text-center bg-white">
            <p className="font-semibold text-red-400">
              Invalid Reset Link
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              This password reset link is invalid. Please
              restart the password recovery process.
            </p>

            <Link
              href="/forgot-password"
              className="mt-5 inline-flex rounded-xl bg-[#0a1b33] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0a152d]"
            >
              Try Again
            </Link>
          </div>
        )}

        {/* Reset Form */}
        {token && (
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

            {/* Success Message */}
            {success && (
              <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
                <p className="text-sm text-green-400">
                  {success}
                </p>
              </div>
            )}

            {/* New Password */}
            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-semibold text-slate-700 font-semibold"
              >
                New Password
              </label>

              <input
                id="newPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                placeholder="Enter your new password"
                className="mt-2 w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-[#0a1b33] outline-none transition placeholder:text-slate-500 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5"
              />

              <p className="mt-2 text-xs text-slate-500">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div className="mt-6">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-slate-700 font-semibold"
              >
                Confirm New Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Enter your new password again"
                className="mt-2 w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-[#0a1b33] outline-none transition placeholder:text-slate-500 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || Boolean(success)}
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-[#0a1b33] px-5 py-3 font-semibold text-white transition hover:bg-[#0a152d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Resetting Password..."
                : success
                  ? "Password Reset Successfully"
                  : "Reset Password"}
            </button>

            {/* Login Link after success */}
            {success && (
              <Link
                href="/login"
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 font-semibold transition hover:bg-slate-100"
              >
                Continue to Login →
              </Link>
            )}
          </form>
        )}

        {/* Back Link */}
        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}