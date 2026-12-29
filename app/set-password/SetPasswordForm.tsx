"use client";
import { useState } from "react";
import { setPassword } from "@/app/actions";

export default function SetPasswordForm() {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    const { error } = await setPassword(pw, again);
    if (error) { setBusy(false); setMsg(error); }
    else window.location.assign("/");
  }

  return (
    <form onSubmit={save} className="form">
      <label htmlFor="npw">New password</label>
      <input id="npw" type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
      <p className="small mute" style={{ margin: 0 }}>At least 8 characters.</p>
      <label htmlFor="npw2">Type it again</label>
      <input id="npw2" type="password" autoComplete="new-password" minLength={8} required value={again} onChange={(e) => setAgain(e.target.value)} />
      {msg && <p className="no">{msg}</p>}
      <div><button type="submit" disabled={busy}>{busy ? "Saving…" : "Save password"}</button></div>
    </form>
  );
}
