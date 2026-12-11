// import { useEffect, useRef, useState } from "react";
// import { X } from "lucide-react";
// import { ApiError, conversationsApi, usersApi, type ConversationDetails } from "@/lib/api";
// import type { Conversation, User } from "@/types/chat";

// interface ConversationInfoProps {
//   conversation: Conversation;
//   currentUserId: string;
//   membershipRevision: number;
//   onClose: () => void;
//   onUpdated: (conversation: Conversation) => void;
//   onLeft: () => void;
// }

// const inputClass = "w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 dark:border-slate-700";
// const actionClass = "rounded-lg px-2 py-1 text-indigo-600 disabled:opacity-50 dark:text-indigo-300";

// export function ConversationInfo({ conversation, currentUserId, membershipRevision, onClose, onUpdated, onLeft }: ConversationInfoProps) {
//   const conversationId = conversation.id;
//   const [details, setDetails] = useState<ConversationDetails>();
//   const [title, setTitle] = useState("");
//   const [photo, setPhoto] = useState<File>();
//   const photoInput = useRef<HTMLInputElement>(null);
//   const [query, setQuery] = useState("");
//   const [results, setResults] = useState<User[]>([]);
//   const [nextPage, setNextPage] = useState<number | null>(null);
//   const [searched, setSearched] = useState(false);
//   const [memberProfile, setMemberProfile] = useState<User>();
//   const [busy, setBusy] = useState(false);
//   const [status, setStatus] = useState("");
//   const [error, setError] = useState("");
//   const [confirmLeave, setConfirmLeave] = useState(false);
//   const [successorId, setSuccessorId] = useState("");
//   const initializedFields = useRef(false);

//   useEffect(() => {
//     let active = true;
//     void conversationsApi.getDetails(conversationId, currentUserId).then((loaded) => {
//       if (!active) return;
//       setDetails(loaded);
//       setError("");
//       if (!initializedFields.current) {
//         setTitle(loaded.conversation.title);
//         initializedFields.current = true;
//       }
//     }).catch((error: Error) => {
//       if (active) setError(error.message);
//     });
//     return () => { active = false; };
//   }, [conversationId, currentUserId, membershipRevision]);

//   async function run(action: () => Promise<void>) {
//     if (busy) return;
//     setBusy(true);
//     setError("");
//     setStatus("");
//     try {
//       await action();
//     } catch (error) {
//       setError(error instanceof Error ? error.message : "Could not complete this action.");
//     } finally {
//       setBusy(false);
//     }
//   }

//   async function refreshDetails() {
//     const updated = await conversationsApi.getDetails(conversationId, currentUserId);
//     setDetails(updated);
//     onUpdated(updated.conversation);
//   }

//   const searchUsers = (page = 1) => run(async () => {
//     const result = await usersApi.search(query, page);
//     setResults((previous) => page === 1 ? result.items : [
//       ...previous, ...result.items.filter((user) => !previous.some((item) => item.id === user.id)),
//     ]);
//     setNextPage(result.nextPage);
//     setSearched(true);
//   });

//   const canManage = details?.conversation.type === "group" && details.ownerId === currentUserId;
//   const successors = details?.members.filter((member) => member.id !== currentUserId) ?? [];
//   const needsSuccessor = canManage && successors.length > 0;
//   const hasSuccessor = successors.some((member) => member.id === successorId);
//   const candidates = results.filter((user) => !details?.members.some((member) => member.id === user.id));
//   const currentConversation = details?.conversation ?? conversation;
//   const group = currentConversation.type === "group" ? currentConversation : undefined;
//   const count = group?.memberCount ?? details?.members.length;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
//       <section role="dialog" aria-modal="true" aria-label={group ? "Group profile" : "Conversation info"} className="max-h-[85dvh] w-full max-w-md space-y-4 overflow-auto rounded-2xl bg-white p-5 text-sm shadow-xl dark:bg-slate-900">
//         <header className="flex items-center justify-between">
//           <div className="flex min-w-0 items-center gap-3">
//             {group && (group.avatar ? (
//               // eslint-disable-next-line @next/next/no-img-element -- The group photo can be a signed or legacy URL.
//               <img src={group.avatar} alt={`${group.title} group photo`} className="h-12 w-12 shrink-0 rounded-full object-cover" />
//             ) : (
//               <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">{group.initials}</span>
//             ))}
//             <div className="min-w-0">
//               <h2 className="break-words font-semibold">{currentConversation.title}</h2>
//               {group && count !== undefined && <p className="text-xs text-slate-500 dark:text-slate-400">{count} {count === 1 ? "member" : "members"}</p>}
//             </div>
//           </div>
//           <button type="button" onClick={onClose} aria-label="Close conversation info"><X className="h-4 w-4" /></button>
//         </header>
//         {error && <p role="alert" className="text-rose-600">{error}</p>}
//         {status && <p role="status" className="text-emerald-600">{status}</p>}
//         {!details && !error && <p role="status">Loading conversation…</p>}
//         {details && <>
//           {group && <h3 className="font-medium">Members</h3>}
//           <ul aria-label="Conversation members" className="space-y-2">
//             {details.members.map((member) => (
//               <li key={member.id} className="flex items-center justify-between">
//                 <button type="button" className={actionClass} disabled={busy} onClick={() => run(async () => setMemberProfile(await usersApi.getById(member.id)))}>
//                   {member.name} <span className="text-slate-500">@{member.username.replace(/^@+/, "")}</span>
//                 </button>
//                 <div className="flex items-center gap-2">
//                   {group && <span className="text-xs text-slate-500 dark:text-slate-400">{member.id === details.ownerId ? "Owner" : "Member"}</span>}
//                   {canManage && member.id !== details.ownerId && <button type="button" className={actionClass} disabled={busy} onClick={() => run(async () => {
//                   const result = await conversationsApi.removeMember(conversationId, member.id);
//                   setStatus(result.message);
//                   await refreshDetails();
//                   })}>Remove <span className="sr-only">{member.name}</span></button>}
//                 </div>
//               </li>
//             ))}
//           </ul>
//           {memberProfile && (
//             <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
//               <p className="font-medium">{memberProfile.name}</p>
//               <p className="text-slate-500">@{memberProfile.username.replace(/^@+/, "")}</p>
//             </div>
//           )}
//           {canManage && <>
//             <form className="space-y-2" onSubmit={(event) => {
//               event.preventDefault();
//               void run(async () => {
//                 try {
//                   await conversationsApi.updateGroup(conversationId, title.trim(), photo);
//                 } catch (error) {
//                   if (photo && error instanceof ApiError && error.status === 503) {
//                     throw new Error("Photo storage is unavailable. The group photo is unchanged.");
//                   }
//                   throw error;
//                 }
//                 setPhoto(undefined);
//                 if (photoInput.current) photoInput.current.value = "";
//                 await refreshDetails();
//                 setStatus("Group details saved.");
//               });
//             }}>

//               <label className="block">Group name<input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} required /></label>
//               <label className="block">Group photo<input ref={photoInput} className={inputClass} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => setPhoto(event.target.files?.[0])} /></label>
//               <button type="submit" className={actionClass} disabled={busy || !title.trim()}>Save group details</button>
//             </form>
//             <h3 className="border-t border-slate-200 pt-3 font-medium dark:border-slate-700">Add members</h3>
//             <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void searchUsers(); }}>
//               <input aria-label="Find users to add" placeholder="Find users to add" className={inputClass} value={query} disabled={busy} onChange={(event) => {
//                 setQuery(event.target.value);
//                 setResults([]);
//                 setNextPage(null);
//                 setSearched(false);
//               }} />
//               <button type="submit" className={actionClass} disabled={busy}>Search</button>
//             </form>
//             {searched && !candidates.length && <p className="text-slate-500">No eligible users on this page.</p>}
//             {candidates.map((user) => (
//               <div key={user.id} className="flex items-center justify-between">
//                 {user.name}
//                 <button type="button" className={actionClass} disabled={busy} onClick={() => run(async () => {
//                   const result = await conversationsApi.addMember(conversationId, user.id);
//                   setStatus(result.message);
//                   await refreshDetails();
//                 })}>Add <span className="sr-only">{user.name}</span></button>
//               </div>
//             ))}
//             {nextPage && <button type="button" className={actionClass} disabled={busy} onClick={() => searchUsers(nextPage)}>Load more users</button>}
//           </>}
//           {details.conversation.type === "group" && (
//             <div className="border-t border-slate-200 pt-3 dark:border-slate-700">
//               {!confirmLeave ? (
//                 <button type="button" className="rounded-lg px-2 py-1 text-rose-600" disabled={busy} onClick={() => {
//                   setError("");
//                   setConfirmLeave(true);
//                 }}>Leave group</button>
//               ) : (
//                 <form aria-label="Confirm leaving the group" className="space-y-3" onSubmit={(event) => {
//                   event.preventDefault();
//                   void run(async () => {
//                     await conversationsApi.leaveGroup(conversationId, needsSuccessor ? successorId : undefined);
//                     onLeft();
//                   });
//                 }}>
//                   <p>Leave this group? You will lose access to its messages.</p>
//                   {needsSuccessor && (
//                     <label className="block">
//                       Select a new owner so the remaining members can continue managing the group.
//                       <select className={inputClass} value={successorId} onChange={(event) => setSuccessorId(event.target.value)} disabled={busy} required>
//                         <option value="">Choose a member</option>
//                         {successors.map((member) => <option key={member.id} value={member.id}>{member.name} (@{member.username})</option>)}
//                       </select>
//                     </label>
//                   )}
//                   <button type="submit" className="rounded-lg bg-rose-600 px-3 py-2 text-white disabled:opacity-50" disabled={busy || (needsSuccessor && !hasSuccessor)}>Confirm leave</button>
//                   <button type="button" className={actionClass} disabled={busy} onClick={() => setConfirmLeave(false)}>Cancel</button>
//                 </form>
//               )}
//             </div>
//           )}
//         </>}
//         {busy && <p role="status">Working…</p>}
//       </section>
//     </div>
//   );
// }




import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ApiError, conversationsApi, usersApi, type ConversationDetails } from "@/lib/api";
import type { Conversation, User } from "@/types/chat";

interface ConversationInfoProps {
  conversation: Conversation;
  currentUserId: string;
  membershipRevision: number;
  onClose: () => void;
  onUpdated: (conversation: Conversation) => void;
  onLeft: () => void;
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
const inputClass = `w-full mt-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 ${focusRing}`;
const buttonBase = `shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
const primaryClass = `${buttonBase} bg-indigo-600 text-white hover:bg-indigo-700`;
const softClass = `${buttonBase} bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-200 dark:hover:bg-indigo-900`;
const quietClass = `${buttonBase} text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800`;
const dangerTextClass = `${buttonBase} text-rose-600 bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950`;
const sectionClass = "space-y-3 px-5 py-5";
const headingClass = "text-sm font-semibold text-slate-900 dark:text-slate-100";
const labelClass = "block space-y-1.5 text-md font-bold text-slate-700 dark:text-slate-300";

// Decorative only, so screen readers still hear just the person's name.
function Initials({ name }: { name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();
  return (
    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
      {initials}
    </span>
  );
}

export function ConversationInfo({ conversation, currentUserId, membershipRevision, onClose, onUpdated, onLeft }: ConversationInfoProps) {
  const conversationId = conversation.id;
  const [details, setDetails] = useState<ConversationDetails>();
  const [title, setTitle] = useState("");
  const [photo, setPhoto] = useState<File>();
  const photoInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [searched, setSearched] = useState(false);
  const [memberProfile, setMemberProfile] = useState<User>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [successorId, setSuccessorId] = useState("");
  const initializedFields = useRef(false);

  useEffect(() => {
    let active = true;
    void conversationsApi.getDetails(conversationId, currentUserId).then((loaded) => {
      if (!active) return;
      setDetails(loaded);
      setError("");
      if (!initializedFields.current) {
        setTitle(loaded.conversation.title);
        initializedFields.current = true;
      }
    }).catch((error: Error) => {
      if (active) setError(error.message);
    });
    return () => { active = false; };
  }, [conversationId, currentUserId, membershipRevision]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not complete this action.");
    } finally {
      setBusy(false);
    }
  }

  async function refreshDetails() {
    const updated = await conversationsApi.getDetails(conversationId, currentUserId);
    setDetails(updated);
    onUpdated(updated.conversation);
  }

  const searchUsers = (page = 1) => run(async () => {
    const result = await usersApi.search(query, page);
    setResults((previous) => page === 1 ? result.items : [
      ...previous, ...result.items.filter((user) => !previous.some((item) => item.id === user.id)),
    ]);
    setNextPage(result.nextPage);
    setSearched(true);
  });

  const canManage = details?.conversation.type === "group" && details.ownerId === currentUserId;
  const successors = details?.members.filter((member) => member.id !== currentUserId) ?? [];
  const needsSuccessor = canManage && successors.length > 0;
  const hasSuccessor = successors.some((member) => member.id === successorId);
  const candidates = results.filter((user) => !details?.members.some((member) => member.id === user.id));
  const currentConversation = details?.conversation ?? conversation;
  const group = currentConversation.type === "group" ? currentConversation : undefined;
  const count = group?.memberCount ?? details?.members.length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 sm:items-center sm:p-6">
      <section role="dialog" aria-modal="true" aria-label={group ? "Group profile" : "Conversation info"} className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white text-sm shadow-2xl dark:bg-slate-900">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-3">
            {group && (group.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element -- The group photo can be a signed or legacy URL.
              <img src={group.avatar} alt={`${group.title} group photo`} className="h-14 w-14 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-indigo-100 text-base font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">{group.initials}</span>
            ))}
            <div className="min-w-0">
              <h2 className="break-words text-base font-semibold leading-snug">{currentConversation.title}</h2>
              {group && count !== undefined && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{count} {count === 1 ? "member" : "members"}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close conversation info" className={`grid h-9 w-9 shrink-0 place-items-center self-start rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 ${focusRing}`}>
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Kept outside the scroll area so feedback is always visible. */}
        {error && <p role="alert" className="bg-rose-50 px-5 py-2.5 text-rose-700 dark:bg-rose-950 dark:text-rose-300">{error}</p>}
        {status && <p role="status" className="bg-emerald-50 px-5 py-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{status}</p>}
        {busy && <p role="status" className="bg-slate-50 px-5 py-2.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Working…</p>}

        <div className="min-h-0 flex-1 divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
          {!details && !error && <p role="status" className="px-5 py-8 text-center text-slate-500">Loading conversation…</p>}
          {details && <>
            
            {/* Group name and profile */}
             <form className={sectionClass} onSubmit={(event) => {
                event.preventDefault();
                void run(async () => {
                  try {
                    await conversationsApi.updateGroup(conversationId, title.trim(), photo);
                  } catch (error) {
                    if (photo && error instanceof ApiError && error.status === 503) {
                      throw new Error("Photo storage is unavailable. The group photo is unchanged.");
                    }
                    throw error;
                  }
                  setPhoto(undefined);
                  if (photoInput.current) photoInput.current.value = "";
                  await refreshDetails();
                  setStatus("Group details saved.");
                });
              }}>
                <label className={labelClass}>Group name<input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} required /></label>
                <label className={labelClass}>Group photo<input ref={photoInput} className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-200`} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => setPhoto(event.target.files?.[0])} /></label>
                <div className="flex justify-end pt-1">
                  <button type="submit" className={primaryClass} disabled={busy || !title.trim()}>Save group details</button>
                </div>
              </form>

            {/* Add member */}
            <div className={sectionClass}>
              {group && <h3 className={headingClass}>Members</h3>}
              <ul aria-label="Conversation members" className="-mx-2 space-y-1">
                {details.members.map((member) => (
                  <li key={member.id} className="flex items-center justify-between gap-2">
                    <button type="button" className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 text-left hover:bg-slate-50 disabled:opacity-50 dark:hover:bg-slate-800 ${focusRing}`} disabled={busy} onClick={() => run(async () => setMemberProfile(await usersApi.getById(member.id)))}>
                      <Initials name={member.name} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{member.name}</span>{" "}
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">@{member.username.replace(/^@+/, "")}</span>
                      </span>
                    </button>
                    {group && <span className={`shrink-0  rounded-lg px-4 py-2 text-xs font-medium ${member.id === details.ownerId ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200" : "text-slate-500 dark:text-slate-400"}`}>{member.id === details.ownerId ? "Owner" : "Member"}</span>}
                    {canManage && member.id !== details.ownerId && <button type="button" className={dangerTextClass} disabled={busy} onClick={() => run(async () => {
                      const result = await conversationsApi.removeMember(conversationId, member.id);
                      setStatus(result.message);
                      await refreshDetails();
                    })}>Remove <span className="sr-only">{member.name}</span></button>}
                  </li>
                ))}
              </ul>
              {memberProfile && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                  <Initials name={memberProfile.name} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{memberProfile.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">@{memberProfile.username.replace(/^@+/, "")}</p>
                  </div>
                </div>
              )}
            </div>

            {canManage && <>
            
              <div className={sectionClass}>
                <h3 className={headingClass}>Add members</h3>
                <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void searchUsers(); }}>
                  <input aria-label="Find users to add" placeholder="Find users to add" className={inputClass} value={query} disabled={busy} onChange={(event) => {
                    setQuery(event.target.value);
                    setResults([]);
                    setNextPage(null);
                    setSearched(false);
                  }} />
                  <button type="submit" className={softClass} disabled={busy}>Search</button>
                </form>
                {searched && !candidates.length && <p className="rounded-lg border border-dashed border-slate-300 p-3 text-center text-slate-500 dark:border-slate-700">No eligible users on this page.</p>}
                {candidates.map((user) => (
                  <div key={user.id} className="flex items-center gap-3">
                    <Initials name={user.name} />
                    <span className="min-w-0 flex-1 truncate font-medium">{user.name}</span>
                    <button type="button" className={softClass} disabled={busy} onClick={() => run(async () => {
                      const result = await conversationsApi.addMember(conversationId, user.id);
                      setStatus(result.message);
                      await refreshDetails();
                    })}>Add <span className="sr-only px-3">{user.name}</span></button>
                  </div>  
                ))}
                {nextPage && <button type="button" className={`${quietClass} w-full`} disabled={busy} onClick={() => searchUsers(nextPage)}>Load more users</button>}
              </div>
            </>}

            {details.conversation.type === "group" && (
              <div className="px-5 py-4">
                {!confirmLeave ? (
                  <button type="button" className={`${dangerTextClass} w-full border `}  disabled={busy} onClick={() => {
                    setError("");
                    setConfirmLeave(true);
                  }}>Leave group</button>
                ) : (
                  <form aria-label="Confirm leaving the group" className="space-y-4 rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/40" onSubmit={(event) => {
                    event.preventDefault();
                    void run(async () => {
                      await conversationsApi.leaveGroup(conversationId, needsSuccessor ? successorId : undefined);
                      onLeft();
                    });
                  }}>
                    <p className="font-medium text-rose-600 dark:text-rose-600">Leave this group? You will lose access to its messages.</p>
                    {needsSuccessor && (
                      <label className={labelClass}>
                        Select a new owner so the remaining members can continue managing the group.
                        <select className={inputClass} value={successorId} onChange={(event) => setSuccessorId(event.target.value)} disabled={busy} required>
                          <option value="">Choose a member</option>
                          {successors.map((member) => <option key={member.id} value={member.id}>{member.name} (@{member.username.replace(/^@+/, "")})</option>)}
                        </select>
                      </label>
                    )}
                    <div className="flex flex-row-reverse gap-2">
                      <button type="submit" className={`${buttonBase} bg-rose-400 text-white hover:bg-rose-700`} disabled={busy || (needsSuccessor && !hasSuccessor)}>Confirm leave</button>
                      <button type="button" className={quietClass} disabled={busy} onClick={() => setConfirmLeave(false)}>Cancel</button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </>}
        </div>
      </section>
    </div>
  );
}