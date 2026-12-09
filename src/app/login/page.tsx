"use client";

import React from "react";
import { SignIn } from "@clerk/nextjs";
import { FolderKanban } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white text-slate-900">
      <div className="hidden lg:flex flex-col justify-between p-10 xl:p-12 text-white bg-gradient-to-br from-[#3730A3] via-[#4338CA] to-[#2563EB]">
        <div className="flex items-center gap-3">
          <img
            src="/logo2.jpg"
            alt="ChatMe logo"
            className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 border border-white/25 shrink-0"
          />
          <span className="text-lg font-semibold tracking-tight">ChatMe</span>
        </div>

        <div className="my-auto max-w-xl mx-auto w-full">
          <h1 className="text-4xl font-bold tracking-tight">Welcome Back!</h1>
          <p className="mt-2 text-indigo-100 text-base">
            Connect with your people. Continue your conversations.
          </p>

          <div className="mt-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 shadow-2xl">
            <div className="mt-2 grid grid-cols-2 gap-3">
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

      <div className="flex flex-col justify-center items-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md flex flex-col items-center">
          <div className="flex items-center gap-2.5 lg:hidden mb-6 self-start">
            <img
              src="/logo2.jpg"
              alt="ChatMe logo"
              className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 border border-slate-200 shrink-0"
            />
            <span className="font-semibold text-base text-slate-900">
              ChatMe
            </span>
          </div>

          <SignIn routing="path" path="/login" signUpUrl="/register" />
        </div>
      </div>
    </div>
  );
}