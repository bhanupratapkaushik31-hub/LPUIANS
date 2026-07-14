"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  useState,
} from "react";

type ErrorField =
  | "registrationNumber"
  | "password"
  | null;

export default function LoginPage() {
  const router = useRouter();
  console.log("LoginPage Rendered");

  const [
    registrationNumber,
    setRegistrationNumber,
  ] = useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] =
    useState("");

  const [errorField, setErrorField] =
    useState<ErrorField>(null);

  const [isLoading, setIsLoading] =
    useState(false);

  function getInputClass(
    field:
      | "registrationNumber"
      | "password"
  ) {
    const baseClass =
      "w-full rounded-xl border bg-slate-50 border-slate-200/80 px-4 py-3 text-[#0a1b33] outline-none transition placeholder:text-slate-400 focus:bg-white";

    if (errorField === field) {
      return `${baseClass} border-red-500/70 focus:border-red-400 focus:ring-2 focus:ring-red-500/5`;
    }

    return `${baseClass} border-slate-200/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5`;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    // Prevent double submit
    if (isLoading) {
      return;
    }

    setError("");
    setSuccess("");
    setErrorField(null);

    // Normalize registration number
    const normalizedRegistrationNumber =
      registrationNumber
        .trim()
        .toUpperCase();

    // Client-side validation
    if (!normalizedRegistrationNumber) {
      setError(
        "Registration number is required."
      );

      setErrorField(
        "registrationNumber"
      );

      return;
    }

    if (!password) {
      setError("Password is required.");

      setErrorField("password");

      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            registrationNumber:
              normalizedRegistrationNumber,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            data.error ||
            "Login failed."
        );

        if (
          data.field ===
            "registrationNumber" ||
          data.field === "password"
        ) {
          setErrorField(data.field);
        }

        return;
      }

      setSuccess(
        `Welcome back, ${data.user.fullName}! Redirecting to your dashboard...`
      );

      // Short delay so success message is visible
      window.setTimeout(() => {
        if (data.user?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      }, 700);
    } catch (error) {
      console.error(
        "Login request error:",
        error
      );

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="editorial-grid absolute inset-0 opacity-[0.6]" />
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-500/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-block font-display text-3xl font-extrabold tracking-tight text-[#0a1b33] transition hover:text-blue-600"
          >
            LPUIANS
          </Link>

          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-blue-600" />

          <h1 className="mt-7 font-display text-3xl font-extrabold sm:text-4xl">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Login to continue your learning journey.
          </p>
        </div>

        {/* Login Card */}
        <div className="arch-card shadow-xl sm:p-8 p-6 bg-white">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Registration Number */}
            <div>
              <label
                htmlFor="registrationNumber"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Registration Number
              </label>

              <input
                id="registrationNumber"
                name="registrationNumber"
                type="text"
                value={registrationNumber}
                onChange={(event) => {
                  const value =
                    event.target.value.toUpperCase();

                  setRegistrationNumber(value);

                  if (
                    errorField ===
                    "registrationNumber"
                  ) {
                    setErrorField(null);
                  }

                  if (error) {
                    setError("");
                  }
                }}
                placeholder="Enter your registration number"
                required
                autoComplete="username"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={isLoading}
                className={getInputClass(
                  "registrationNumber"
                )}
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-4">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-blue-600 transition hover:text-blue-500"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) => {
                    setPassword(
                      event.target.value
                    );

                    if (
                      errorField ===
                      "password"
                    ) {
                      setErrorField(null);
                    }

                    if (error) {
                      setError("");
                    }
                  }}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  disabled={isLoading}
                  className={`${getInputClass(
                    "password"
                  )} pr-20`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (previous) =>
                        !previous
                    )
                  }
                  disabled={isLoading}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/10 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 p-4"
              >
                <p className="text-sm font-medium text-red-400">
                  ✕ {error}
                </p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-500/20 bg-green-500/10 p-4"
              >
                <p className="text-sm font-medium text-green-400">
                  ✓ {success}
                </p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-xl bg-[#0a1b33] px-4 py-3.5 font-semibold text-white transition hover:bg-[#0a152d] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-md"
            >
              {isLoading ? (
                <span className="flex items-center gap-3">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                  Logging in...
                </span>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Create Account */}
          <div className="mt-7 border-t border-slate-100 pt-6">
            <p className="text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-blue-600 transition hover:text-blue-500"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-slate-600">
          © 2026 LPUIANS. All Rights
          Reserved.
        </p>
      </div>
    </main>
  );
}