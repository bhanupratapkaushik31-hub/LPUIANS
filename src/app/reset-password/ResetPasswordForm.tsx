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
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center">
          <Link
            href="/"
            className="text-3xl font-bold tracking-tight"
          >
            <span className="text-blue-400">LPU</span>
            IANS
          </Link>

          <h1 className="mt-8 text-3xl font-bold">
            Reset Password
          </h1>

          <p className="mt-3 leading-6 text-slate-400">
            Create a new password for your LPUIANS account.
          </p>
        </div>

        {/* Invalid Token */}
        {!token && (
          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
            <p className="font-semibold text-red-400">
              Invalid Reset Link
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This password reset link is invalid. Please
              restart the password recovery process.
            </p>

            <Link
              href="/forgot-password"
              className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Try Again
            </Link>
          </div>
        )}

        {/* Reset Form */}
        {token && (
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
                className="block text-sm font-semibold text-slate-300"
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
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />

              <p className="mt-2 text-xs text-slate-500">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div className="mt-6">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-slate-300"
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
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || Boolean(success)}
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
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
            className="text-sm font-semibold text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}