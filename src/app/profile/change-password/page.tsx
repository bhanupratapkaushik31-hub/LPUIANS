"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import StudentNavbar from "@/components/StudentNavbar";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      if (!currentPassword || !newPassword || !confirmPassword) {
        setError("Please fill in all password fields.");
        return;
      }

      if (newPassword.length < 8) {
        setError("New password must be at least 8 characters long.");
        return;
      }

      if (newPassword !== confirmPassword) {
        setError("New password and confirm password do not match.");
        return;
      }

      const response = await fetch("/api/profile/change-password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to change password.");
        return;
      }

      setSuccess(data.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Change password error:", error);
      setError("Something went wrong while changing your password.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="min-h-screen text-white">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/profile"
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Profile
          </Link>

          <div className="mt-8 border-b border-white/5 pb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Account Security
            </p>

            <h1 className="mt-2 text-4xl font-black text-white">
              Change Password
            </h1>

            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Update your account password. You will need to enter your current password before setting a new one.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl p-6 sm:p-8 bg-[#0B1220]/60 border border-white/10 shadow-2xl relative"
          >
            {error && (
              <div className="mb-6 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-xs font-semibold text-red-400">
                ✕ {error}
              </div>
            )}

            {success && (
              <div className="mb-6 rounded-xl border border-green-500/25 bg-green-500/10 p-4 text-xs font-semibold text-green-400">
                ✓ {success}
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5"
                >
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter your current password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 shadow-inner"
                />
              </div>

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
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Enter your new password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 shadow-inner"
                />
                <p className="mt-2 text-[10px] text-slate-500 font-semibold">
                  Password must contain at least 8 characters.
                </p>
              </div>

              <div>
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
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your new password again"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/10 shadow-inner"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-md"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Changing Password...
                  </>
                ) : (
                  "Change Password"
                )}
              </button>

              <Link
                href="/profile"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </Link>
            </div>
          </form>

          <div className="mt-6 rounded-2xl border border-blue-500/25 bg-blue-500/10 p-6 flex gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-blue-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                Password Security Guard
              </p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Choose a password that is difficult to guess and do not share it with anyone. A secure password includes numbers, special characters, and lowercase/uppercase letters.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}