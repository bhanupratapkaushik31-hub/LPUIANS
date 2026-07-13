"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import StudentNavbar from "@/components/StudentNavbar";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
      ) {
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
        "/api/profile/change-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to change password."
        );
        return;
      }

      setSuccess(
        data.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Change password error:", error);

      setError(
        "Something went wrong while changing your password."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/profile"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Profile
          </Link>

          <div className="mt-8">
            <p className="text-sm font-semibold text-blue-400">
              Account Security
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Change Password
            </h1>

            <p className="mt-3 max-w-2xl text-slate-400">
              Update your account password. You will need to
              enter your current password before setting a new
              one.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
          >
            {error && (
              <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                <p className="text-sm text-red-400">
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
                <p className="text-sm text-green-400">
                  {success}
                </p>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-sm font-semibold text-slate-300"
                >
                  Current Password
                </label>

                <input
                  id="currentPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  placeholder="Enter your current password"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                />
              </div>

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

              <div>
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
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving
                  ? "Changing Password..."
                  : "Change Password"}
              </button>

              <Link
                href="/profile"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </Link>
            </div>
          </form>

          <div className="mt-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="font-semibold text-blue-400">
              🔐 Password Security
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Choose a password that is difficult to guess and
              do not share it with anyone.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}