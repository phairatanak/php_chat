"use client";

import React from "react";
import { SignUp } from "@clerk/nextjs";

export default function RegisterPage() {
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

        <div className="my-auto max-w-lg space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">
            Start Your Account!
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed">
            Create your account with email, phone, or username and join your
            ChatMe workspace.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-indigo-200/80">
          <span>Real-time private &amp; group messaging</span>
          <span>v2.4</span>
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

          <SignUp routing="path" path="/register" signInUrl="/login" />
        </div>
      </div>
    </div>
  );
}