import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { API_BASE_URL, authStorage } from "@/lib/api";

export function createChatEcho(): Echo<"reverb"> | null {
  const token = authStorage.getToken();
  const key = process.env.NEXT_PUBLIC_REVERB_APP_KEY;

  if (!token || !key) {
    return null;
  }

  const apiOrigin = new URL(API_BASE_URL).origin;
  const scheme = process.env.NEXT_PUBLIC_REVERB_SCHEME ?? "http";
  const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT ?? "8081");

  return new Echo<"reverb">({
    broadcaster: "reverb",
    key,
    Pusher,
    wsHost: process.env.NEXT_PUBLIC_REVERB_HOST ?? "127.0.0.1",
    wsPort: port,
    wssPort: port,
    forceTLS: scheme === "https",
    enabledTransports: ["ws", "wss"],
    authEndpoint: `${apiOrigin}/api/broadcasting/auth`,
    auth: {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  });
}
