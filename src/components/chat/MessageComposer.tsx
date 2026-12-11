import { useEffect, useRef, type FormEventHandler } from "react";
import { ImagePlus, Smile, Send, X } from "lucide-react";

export interface MessageComposerProps {
  conversationTitle: string;
  draft: string;
  image?: File;
  sending: boolean;
  sendError: string;
  onDraftChange: (value: string) => void;
  onImageChange: (file?: File) => void;
  onSendMessage: FormEventHandler<HTMLFormElement>;
}

export function MessageComposer({
  conversationTitle,
  draft,
  image,
  sending,
  sendError,
  onDraftChange,
  onImageChange,
  onSendMessage,
}: MessageComposerProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!image || !preview.current) return;
    const url = URL.createObjectURL(image);
    preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [image]);

  return (
  <form
    onSubmit={onSendMessage}
    className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 shrink-0"
  >
    {sendError && (
      <p role="alert" className="mb-2 text-xs text-red-600 dark:text-red-400">
        {sendError}
      </p>
    )}
    {image && (
      <div className="mb-3 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- The preview is a local object URL. */}
        <img ref={preview} alt="Photo preview" className="h-20 max-w-32 rounded-lg object-contain" />
        <button type="button" aria-label="Remove photo" disabled={sending} onClick={() => onImageChange()} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
          <X className="h-4 w-4" />
        </button>
      </div>
    )}
    <div className="flex items-center gap-2.5">
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        if (file) onImageChange(file);
        event.currentTarget.value = "";
      }} />
      <button
        type="button"
        title="Attach photo"
        aria-label="Attach photo"
        disabled={sending}
        onClick={() => fileInput.current?.click()}
        className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
      >
        <ImagePlus className="w-4 h-4" />
      </button>
      <button
        type="button"
        title="Insert emoji"
        className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
      >
        <Smile className="w-4 h-4" />
      </button>

      <input
        type="text"
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
        placeholder={`Write a message to ${conversationTitle}...`}
        maxLength={5000}
        className="min-w-0 flex-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
      />

      <button
        type="submit"
        disabled={sending || (!image && !draft.trim())}
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs font-medium px-4 py-2.5 shadow-xs transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{sending ? "Sending..." : "Send"}</span>
        <Send className="w-3.5 h-3.5" />
      </button>
    </div>
  </form>
  );
}
