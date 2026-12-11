"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import AuthShell from "@/components/auth/AuthShell";
import { authApi, authStorage } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (isSubmitting) return;

    const normalizedName = fullName.trim().replace(/\s+/g, " ");
    const normalizedUsername = username.trim().replace(/^@+/, "");
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.split(" ").length < 2) {
      setError("Enter your first and last name.");
      return;
    }
    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(normalizedUsername)) {
      setError("Username must be 3–30 characters using letters, numbers, underscores, or hyphens.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);

    try {
      const { token } = await authApi.register({
        name: normalizedName,
        username: normalizedUsername,
        email: normalizedEmail,
        password,
        password_confirmation: confirmPassword,
      });
      authStorage.setToken(token);
      localStorage.removeItem("chatme_profile_user");
      router.replace("/");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Could not create the account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Start your account!"
      description="Create one secure account and join your ChatMe workspace."
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-2xl font-bold tracking-tight">Create account</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          All fields are required.
        </p>

        <form onSubmit={handleDetailsSubmit} className="mt-6 space-y-4" noValidate>
          <Field label="Full name" id="fullName">
            <input id="fullName" name="fullName" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} className={inputClassName} placeholder="Full Name" />
          </Field>
          <Field label="Username" id="username">
            <input id="username" name="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className={inputClassName} placeholder="user_name" />
          </Field>
          <Field label="Email" id="email">
            <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClassName} placeholder="Email.com" />
          </Field>
          <Field label="Password" id="password">
            <input id="password" name="password" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={inputClassName} placeholder="At least 8 characters" />
          </Field>
          <Field label="Confirm password" id="confirmPassword">
            <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={inputClassName} placeholder="Enter the same password again" />
          </Field>

          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700">{error}</p>}
          <SubmitButton disabled={isSubmitting} loading={isSubmitting}>
            Create account
          </SubmitButton>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-200">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

const inputClassName = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-600 dark:bg-slate-800 dark:focus:ring-indigo-700";

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      {children}
    </div>
  );
}

function SubmitButton({ children, disabled, loading }: { children: string; disabled: boolean; loading: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
      {loading ? "Please wait..." : children}
    </button>
  );
}
