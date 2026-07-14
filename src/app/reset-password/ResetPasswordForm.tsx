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
            Reset Password
          </h1>

          <p className="mt-3 leading-6 text-slate-400 text-sm">
            Create a new password for your LPUIANS account.
          </p>
        </div>

        {/* Invalid Token */}
        {!token && (
          <div className="mt-10 arch-card shadow-2xl p-6 border-red-500/20 bg-red-500/5 text-center backdrop-blur-xl">
            <p className="font-semibold text-red-400">
              Invalid Reset Link
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This password reset link is invalid. Please
              restart the password recovery process.
            </p>

            <Link
              href="/forgot-password"
              className="mt-5 inline-flex rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-bold text-white transition shadow-md cursor-pointer"
            >
              Try Again
            </Link>
          </div>
        )}

        {/* Reset Form */}
        {token && (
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

            {/* Success Message */}
            {success && (
              <div className="mb-6 rounded-xl border border-green-500/25 bg-green-500/10 p-4">
                <p className="text-sm font-semibold text-green-300">
                  ✓ {success}
                </p>
              </div>
            )}

            {/* New Password */}
            <div>
              <label
                htmlFor="newPassword"
                className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5"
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
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:bg-white/10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />

              <p className="mt-2 text-[10px] text-slate-500 font-semibold">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div className="mt-6">
              <label
                htmlFor="confirmPassword"
                className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5"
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
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:bg-white/10 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || Boolean(success)}
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3.5 font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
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
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-blue-400 hover:text-white transition hover:bg-white/10"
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
            className="text-xs font-bold uppercase tracking-wider text-blue-400 hover:underline"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}