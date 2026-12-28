const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { Camera, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { getActiveProfile, loadProfiles, saveProfiles, setActiveProfile, PROFILE_COLORS, PROFILES_EVENT } from "@/lib/profiles";

export const OPEN_PROFILES_EVENT = "cinider:profiles:open";
export const openProfilePicker = () => window.dispatchEvent(new CustomEvent(OPEN_PROFILES_EVENT));

const tile = "outline-none rounded-2xl transition focus-visible:ring-4 focus-visible:ring-primary focus-visible:scale-105 hover:scale-105";

/** "Who's watching?" screen, shown once per app session after onboarding. */
const ProfileGate = () => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [profiles, setProfiles] = useState(loadProfiles);
  const [manage, setManage] = useState(false);
  const [pinFor, setPinFor] = useState(null);
  const [pin, setPin] = useState("");
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("cinider:onboarding:v1") === "done" && !getActiveProfile()) setOpen(true);
    } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    const show = () => { setProfiles(loadProfiles()); setOpen(true); };
    const sync = () => setProfiles(loadProfiles());
    const onboardDone = () => { if (!getActiveProfile()) show(); };
    window.addEventListener(OPEN_PROFILES_EVENT, show);
    window.addEventListener(PROFILES_EVENT, sync);
    window.addEventListener("cinider:onboarding:done", onboardDone);
    return () => {
      window.removeEventListener(OPEN_PROFILES_EVENT, show);
      window.removeEventListener(PROFILES_EVENT, sync);
      window.removeEventListener("cinider:onboarding:done", onboardDone);
    };
  }, []);

  if (!open) return null;

  const enter = (p) => {
    setActiveProfile(p.id);
    setOpen(false); setPinFor(null); setPin(""); setManage(false);
    qc.invalidateQueries();
  };
  const pick = (p) => {
    if (manage) { setEditing({ ...p }); return; }
    if (p.pin) { setPinFor(p); setPin(""); } else enter(p);
  };
  const saveEdit = () => {
    if (!editing || !editing.name.trim()) return;
    const exists = profiles.some((p) => p.id === editing.id);
    const list = exists ? profiles.map((p) => (p.id === editing.id ? editing : p)) : [...profiles, editing];
    saveProfiles(list); setProfiles(list); setEditing(null);
  };
  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await db.integrations.Core.UploadPublicFile({ file });
      setEditing((current) => (current ? { ...current, photo: file_url } : current));
    } catch {
      /* upload failed — keep the initials avatar */
    } finally {
      setUploading(false);
    }
  };

  const remove = () => {
    if (!editing || profiles.length <= 1) return;
    const list = profiles.filter((p) => p.id !== editing.id);
    saveProfiles(list); setProfiles(list); setEditing(null);
  };

  return (
    <div className="fixed inset-0 z-[88] grid place-items-center overflow-y-auto bg-background p-6 animate-fade-in">
      {pinFor ? (
        <form className="flex flex-col items-center gap-6" onSubmit={(e) => { e.preventDefault(); if (pin === pinFor.pin) enter(pinFor); else setPin(""); }}>
          <Lock className="h-10 w-10 text-primary" />
          <h1 className="text-3xl font-bold lg:text-5xl">Enter PIN for {pinFor.name}</h1>
          <input autoFocus inputMode="numeric" type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="h-16 w-56 rounded-2xl border border-border bg-card text-center text-3xl tracking-[0.6em] outline-none focus-visible:ring-4 focus-visible:ring-primary" />
          <div className="flex gap-3">
            <button type="submit" className="h-14 rounded-full bg-primary px-10 text-lg font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring">Unlock</button>
            <button type="button" onClick={() => setPinFor(null)} className="h-14 rounded-full border border-border px-10 text-lg font-bold outline-none focus-visible:ring-4 focus-visible:ring-primary">Back</button>
          </div>
        </form>
      ) : editing ? (
        <div className="flex w-full max-w-md flex-col gap-5">
          <h1 className="text-3xl font-bold lg:text-4xl">{profiles.some((p) => p.id === editing.id) ? "Edit profile" : "Add profile"}</h1>
          <input autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Name"
            className="h-14 rounded-2xl border border-border bg-card px-5 text-xl outline-none focus-visible:ring-4 focus-visible:ring-primary" />
          <div className="flex gap-3">
            {PROFILE_COLORS.map((c) => (
              <button key={c} aria-label={`Color ${c}`} onClick={() => setEditing({ ...editing, color: c })}
                className={`h-12 w-12 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-primary ${editing.color === c ? "ring-4 ring-foreground" : ""}`} style={{ background: c }} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl text-2xl font-black text-white"
              style={{ background: editing.color }}
            >
              {editing.photo ? (
                <img src={editing.photo} alt="" className="h-full w-full object-cover" />
              ) : (
                editing.name.trim().charAt(0).toUpperCase() || "?"
              )}
            </span>
            <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-foreground/10 px-5 text-[15px] font-bold text-foreground outline-none transition hover:bg-foreground/20">
              <Camera className="h-4 w-4" />
              {uploading ? "Uploading…" : editing.photo ? "Change photo" : "Upload photo"}
              <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} disabled={uploading} />
            </label>
            {editing.photo && (
              <button
                onClick={() => setEditing({ ...editing, photo: undefined })}
                className="h-12 rounded-full px-4 text-[14px] font-bold text-muted-foreground hover:text-foreground"
              >
                Remove photo
              </button>
            )}
          </div>
          <label className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-lg focus-within:ring-4 focus-within:ring-primary">
            <input type="checkbox" checked={editing.kids} onChange={(e) => setEditing({ ...editing, kids: e.target.checked })} className="h-6 w-6 accent-primary" />
            Kids profile (family & animation only)
          </label>
          {editing.kids && (
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-lg focus-within:ring-4 focus-within:ring-primary">
              <span>Child's age</span>
              <input
                inputMode="numeric"
                type="number"
                min="1"
                max="12"
                value={editing.age ?? ""}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 2);
                  setEditing({ ...editing, age: value ? Number(value) : undefined });
                }}
                placeholder="Age"
                className="h-12 w-24 rounded-xl border border-border bg-background px-3 text-center text-xl outline-none focus-visible:ring-4 focus-visible:ring-primary"
              />
            </label>
          )}
          <input inputMode="numeric" type="password" maxLength={4} value={editing.pin || ""} onChange={(e) => setEditing({ ...editing, pin: e.target.value.replace(/\D/g, "") || undefined })}
            placeholder="4-digit PIN (optional)" className="h-14 rounded-2xl border border-border bg-card px-5 text-xl outline-none focus-visible:ring-4 focus-visible:ring-primary" />
          <div className="flex flex-wrap gap-3">
            <button onClick={saveEdit} className="h-14 rounded-full bg-primary px-8 text-lg font-bold text-primary-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring">Save</button>
            <button onClick={() => setEditing(null)} className="h-14 rounded-full border border-border px-8 text-lg font-bold outline-none focus-visible:ring-4 focus-visible:ring-primary">Cancel</button>
            {profiles.some((p) => p.id === editing.id) && profiles.length > 1 && (
              <button onClick={remove} className="flex h-14 items-center gap-2 rounded-full border border-destructive px-6 text-lg font-bold text-destructive outline-none focus-visible:ring-4 focus-visible:ring-destructive"><Trash2 className="h-5 w-5" />Delete</button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-10">
          <h1 className="text-4xl font-bold lg:text-6xl">{manage ? "Manage profiles" : "Who's watching?"}</h1>
          <div className="flex flex-wrap justify-center gap-6 lg:gap-10">
            {profiles.map((p, i) => (
              <button key={p.id} autoFocus={i === 0} onClick={() => pick(p)} className={`${tile} group flex flex-col items-center gap-3 p-2`}>
                <span className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-2xl text-5xl font-black text-primary-foreground lg:h-40 lg:w-40" style={{ background: p.color }}>
                  {p.photo ? (
                    <img src={p.photo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    p.name.trim().charAt(0).toUpperCase() || "?"
                  )}
                  {manage && <Pencil className="absolute h-8 w-8 rounded-full bg-background/70 p-1.5 text-foreground" />}
                  {p.pin && !manage && <Lock className="absolute bottom-2 right-2 h-5 w-5" />}
                </span>
                <span className="text-lg font-semibold text-muted-foreground group-focus-visible:text-foreground lg:text-2xl">
                  {p.name}
                  {p.kids ? ` · Kids${p.age ? ` ${p.age}` : ""}` : ""}
                </span>
              </button>
            ))}
            {profiles.length < 6 && (
              <button onClick={() => setEditing({ id: `p${Date.now()}`, name: "", color: PROFILE_COLORS[profiles.length % PROFILE_COLORS.length], kids: false, age: undefined })} className={`${tile} flex flex-col items-center gap-3 p-2`}>
                <span className="grid h-28 w-28 place-items-center rounded-2xl border-2 border-dashed border-border lg:h-40 lg:w-40"><Plus className="h-12 w-12 text-muted-foreground" /></span>
                <span className="text-lg font-semibold text-muted-foreground lg:text-2xl">Add profile</span>
              </button>
            )}
          </div>
          <button onClick={() => setManage((m) => !m)} className="h-14 rounded-full border border-border px-10 text-lg font-bold tracking-widest uppercase outline-none focus-visible:ring-4 focus-visible:ring-primary">
            {manage ? "Done" : "Manage profiles"}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileGate;