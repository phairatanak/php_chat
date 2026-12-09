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
import { CURRENT_USER } from "@/data/mockChat";
import { User } from "@/types/chat";
import { usersApi } from "@/lib/api";

export const PROFILE_STORAGE_KEY = "chatme_profile_user";

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [user, setUser] = useState<User>({
    ...CURRENT_USER,
    email: CURRENT_USER.email ?? "alex.rivera@gmail.com",
  });
  const [name, setName] = useState(CURRENT_USER.name);
  const [username, setUsername] = useState(CURRENT_USER.username);
  const [email, setEmail] = useState(
    CURRENT_USER.email ?? "alex.rivera@gmail.com"
  );
  const [avatarPreview, setAvatarPreview] = useState(
    CURRENT_USER.avatar ?? ""
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as User;
            if (active) {
              setUser(parsed);
              setName(parsed.name ?? "");
              setUsername(parsed.username ?? "");
              setEmail(parsed.email ?? "");
              setAvatarPreview(parsed.avatar ?? "");
            }
          } catch {
            // Ignore invalid stored JSON
          }
        }
      }

      try {
        const me = await usersApi.getMe();
        if (!active || !me) return;
        setUser(me);
        setName(me.name ?? "");
        setUsername(me.username ?? "");
        if (me.email) setEmail(me.email);
        if (me.avatar) setAvatarPreview(me.avatar);
      } catch {
        // Keep local/mock profile while backend is offline
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WEBP, GIF).");
      return;
    }

    setError("");
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSavedBanner("");

    const trimmedName = name.trim();
    const rawHandle = username.trim().replace(/^@+/, "");
    const cleanUsername = `@${rawHandle}`;
    const trimmedEmail = email.trim();

    if (!trimmedName || !rawHandle || !trimmedEmail) {
      setError("Please fill out your full name, username, and Gmail account.");
      return;
    }

    setSaving(true);

    let updatedUser: User = {
      ...user,
      name: trimmedName,
      username: cleanUsername,
      email: trimmedEmail,
      avatar: avatarPreview || user.avatar,
      initials: trimmedName.slice(0, 2).toUpperCase(),
    };

    try {
      if (selectedFile) {
        const uploaded = await usersApi.uploadAvatar(selectedFile);
        if (uploaded?.avatar) {
          updatedUser = {
            ...updatedUser,
            ...uploaded,
            avatar: uploaded.avatar,
          };
          setAvatarPreview(uploaded.avatar);
        }
      }

      const saved = await usersApi.updateMe({
        name: trimmedName,
        username: cleanUsername,
        email: trimmedEmail,
        avatar: updatedUser.avatar,
      });

      if (saved) {
        updatedUser = {
          ...updatedUser,
          ...saved,
          email: saved.email ?? trimmedEmail,
          avatar: saved.avatar ?? updatedUser.avatar,
        };
      }
    } catch {
      // Keep local updates when backend is offline
    } finally {
      setUser(updatedUser);
      setUsername(updatedUser.username);
      setSelectedFile(null);

      if (typeof window !== "undefined") {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedUser));
      }

      setSavedBanner("Profile changes saved.");
      setSaving(false);
    }
  };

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

          <form onSubmit={handleSubmit} className="px-6 pb-6">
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
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Upload profile picture
              </button>
            </div>

            <div className="mb-5">
              <h1 className="text-xl font-bold tracking-tight">
                Edit Profile
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Update your name, username, Gmail account, and profile photo.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            {savedBanner && (
              <div className="mb-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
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
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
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
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@username"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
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
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 pl-10 pr-3.5 py-2.5 text-sm focus:bg-white dark:focus:bg-slate-800 focus:border-[#4338CA] focus:outline-none focus:ring-2 focus:ring-indigo-600/15 transition"
                  />
                </div>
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