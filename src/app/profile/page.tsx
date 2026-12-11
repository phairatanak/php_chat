"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  User as UserIcon,
  AtSign,
  Mail,
  Check,
  Save,
} from "lucide-react";
import { ApiError, API_BASE_URL, authStorage, usersApi } from "@/lib/api";

const PROFILE_STORAGE_KEY = "chatme_profile_user";

function displayAvatar(avatar?: string) {
  return avatar?.startsWith("/storage/") ? new URL(avatar, API_BASE_URL).href : avatar;
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [savedAvatar, setSavedAvatar] = useState<string>();
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const avatarPreview = photo?.url ?? displayAvatar(savedAvatar);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!authStorage.getToken()) {
        router.replace("/login");
        return;
      }

      try {
        const profile = await usersApi.getMe();
        if (!active) return;
        setName(profile.name);
        setUsername(profile.username);
        setEmail(profile.email ?? "");
        setSavedAvatar(profile.avatar);
        setReady(true);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          authStorage.clearToken();
          router.replace("/login");
          return;
        }
        setError(error instanceof Error ? error.message : "Could not load your profile.");
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [router]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setFieldErrors((previous) => ({ ...previous, avatar: ["Select a JPG, PNG, or WebP image up to 2 MB."] }));
      return;
    }

    setFieldErrors((previous) => ({ ...previous, avatar: [] }));
    setError("");
    setSavedBanner("");
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    setError("");
    setFieldErrors({});
    setSavedBanner("");
    setSaving(true);
    let profileSaved = false;

    try {
      const profile = await usersApi.updateMe({
        name: name.trim(),
        username: username.trim().replace(/^@+/, ""),
        email: email.trim(),
      });
      profileSaved = true;
      setName(profile.name);
      setUsername(profile.username);
      setEmail(profile.email ?? "");
      setSavedAvatar(profile.avatar);
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));

      if (photo) {
        const uploaded = await usersApi.uploadAvatar(photo.file);
        setSavedAvatar(uploaded.avatar);
        setPhoto(null);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(uploaded));
      }

      setSavedBanner("Profile changes saved.");
    } catch (error) {
      if (profileSaved) setSavedBanner("Name, username, and email saved.");
      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors);
        if (error.status === 401) {
          authStorage.clearToken();
          router.replace("/login");
        }
      }
      const detail = error instanceof Error ? error.message : "Please try again.";
      setError(profileSaved ? `Avatar upload failed. ${detail}` : `Profile update failed. ${detail}`);
    } finally {
      setSaving(false);
    }
  };

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6 text-sm">
        {error ? <p role="alert">{error}</p> : <p role="status">Loading profile…</p>}
      </main>
    );
  }


  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-indigo-300 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to ChatMe</span>
          </Link>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-[#3730A3] via-[#4338CA] to-[#2563EB]" />

          <form noValidate onSubmit={handleSubmit} className="px-6 pb-6">
            <div className="-mt-12 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="relative w-fit">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={name || "Profile avatar"}
                    className="w-24 h-24 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 bg-slate-100"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-indigo-100 text-[#4338CA] text-2xl font-bold flex items-center justify-center ring-4 ring-white dark:ring-slate-900">
                    {(name || "U").slice(0, 2).toUpperCase()}
                  </div>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload profile picture"
                  title="Change profile picture"
                  className="w-8 h-8 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-slate-900 transition cursor-pointer absolute bottom-0 right-0"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={saving}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Upload profile picture
              </button>
            </div>

            <FieldError name="avatar" errors={fieldErrors} />

            <div className="mb-5">
              <h1 className="text-xl font-bold tracking-tight">
                Edit Profile
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Update your name, username, Gmail account, and profile photo.
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            {savedBanner && (
              <div role="status" className="mb-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{savedBanner}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-name"
                    disabled={saving}
                    aria-invalid={Boolean(fieldErrors.name?.length)}
                    aria-describedby={fieldErrors.name?.length ? "name-error" : undefined}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
                <FieldError name="name" errors={fieldErrors} />
              </div>

              <div>
                <label
                  htmlFor="profile-username"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-username"
                    disabled={saving}
                    aria-invalid={Boolean(fieldErrors.username?.length)}
                    aria-describedby={fieldErrors.username?.length ? "username-error" : undefined}
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@username"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
                <FieldError name="username" errors={fieldErrors} />
              </div>

              <div>
                <label
                  htmlFor="profile-gmail"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Gmail Account
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-gmail"
                    disabled={saving}
                    aria-invalid={Boolean(fieldErrors.email?.length)}
                    aria-describedby={fieldErrors.email?.length ? "email-error" : undefined}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
                <FieldError name="email" errors={fieldErrors} />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <Link
                href="/"
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 text-white text-xs font-medium shadow-sm transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function FieldError({ name, errors }: { name: string; errors: Record<string, string[]> }) {
  const messages = errors[name];
  if (!messages?.length) return null;

  return (
    <p id={`${name}-error`} className="mt-1 text-xs text-rose-600 dark:text-rose-300">
      {messages.join(" ")}
    </p>
  );
}
