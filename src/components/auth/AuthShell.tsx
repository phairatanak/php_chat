import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export default function AuthShell({
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <main className="auth-shell grid min-h-dvh w-full grid-cols-1 text-slate-900 lg:grid-cols-2 dark:text-slate-100">
      <section className="hidden flex-col justify-between p-10 text-white lg:flex xl:p-12">
        <div className="flex items-center gap-3">
          <Image
            src="/logo2.jpg"
            alt="ChatMe logo"
            width={36}
            height={36}
            className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 border border-white/25 shrink-0"
          />
          <span className="text-lg font-semibold tracking-tight">ChatMe</span>
        </div>

        <div className="my-auto max-w-xl mx-auto w-full">
          <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-indigo-100 text-base leading-relaxed">
            {description}
          </p>
          <div className="mt-7 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 shadow-2xl">
            <p className="text-sm font-semibold">Private conversations, one secure account.</p>
            <p className="mt-1 text-sm text-indigo-100">
              Sign in to continue your existing chats, groups, and messages.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-indigo-200/80">
          <span>Real-time private &amp; group messaging</span>
          <span className="tabular-nums">v2.4</span>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center px-6 py-10 sm:px-12 lg:bg-slate-50 dark:lg:bg-slate-950">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2.5 lg:hidden mb-7">
            <Image
              src="/logo2.jpg"
              alt="ChatMe logo"
              width={32}
              height={32}
              className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 border border-slate-200 shrink-0"
            />
            <span className="text-base font-semibold text-white">ChatMe</span>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
