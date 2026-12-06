"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  User,
  Lock,
  Eye,
  EyeOff,
  FolderKanban,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password.trim()) {
      setError("Please enter both your email/username and password.");
      return;
    }

    setLoading(true);
    try {
      // TODO: Connect to your PHP login endpoint:
      // const res = await fetch("http://localhost/chat_api/api/auth/login.php", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   credentials: "include",
      //   body: JSON.stringify({ identifier, password, rememberMe }),
      // });
      // const data = await res.json();
      // if (!res.ok) throw new Error(data.message || "Login failed");

      await new Promise((r) => setTimeout(r, 400));
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-slate-900">
      {/* Left Brand & Preview Column */}
      <div className="hidden lg:flex flex-col justify-between p-10 xl:p-12 text-white bg-gradient-to-br from-[#3730A3] via-[#4338CA] to-[#2563EB]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            ConnectHub
          </span>
        </div>

        <div className="my-auto max-w-xl mx-auto w-full">
          <h1 className="text-4xl font-bold tracking-tight">Welcome Back!</h1>
          <p className="mt-2 text-indigo-100 text-base">
            Connect with your people. Continue your conversations.
          </p>

          <div className="mt-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-2xl">
            <div className="rounded-xl bg-gradient-to-tr from-indigo-950/60 via-blue-900/40 to-sky-400/20 p-6 flex flex-col items-center justify-center min-h-[230px] relative overflow-hidden">
              <div className="w-full max-w-md space-y-2.5 mb-5">
                <div className="flex items-center gap-2 bg-white/95 text-slate-800 rounded-xl px-3.5 py-2 text-xs font-medium shadow-sm w-fit">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  <span>Design handoff tokens synced for v2.4</span>
                </div>
                <div className="flex items-center justify-end">
                  <div className="bg-indigo-600 text-white rounded-xl px-3.5 py-2 text-xs font-medium shadow-sm">
                    Looks great! Ready to ship team threads.
                  </div>
                </div>
              </div>

              <p className="text-xs uppercase tracking-widest text-indigo-200/80 font-medium">
                Team Collaboration Workspace
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-white text-slate-900 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-semibold truncate">Maya Lin</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Online · Ready to chat
                  </p>
                </div>
              </div>

              <div className="bg-white text-slate-900 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FolderKanban className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    Design Systems
                  </span>
                </div>
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                  3
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-indigo-200/80">
          <span>Real-time private &amp; group messaging</span>
          <span className="tabular-nums">v2.4</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col justify-center items-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2.5 lg:hidden mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="font-semibold text-base text-slate-900">
              ConnectHub
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to ConnectHub
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your account details to access your messages.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="identifier"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Email or Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or username"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                />
                <span>Remember me</span>
              </label>

              <Link
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  alert("Hook this to your PHP password reset flow.");
                }}
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 text-white font-medium text-sm py-2.5 shadow-sm transition cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                alert("Hook this to your PHP registration route.");
              }}
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}