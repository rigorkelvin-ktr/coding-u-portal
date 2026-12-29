"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { requestSignIn } from "@/app/actions";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"email" | "sent">("email");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const { error } = await requestSignIn(email);
    setBusy(false);
    if (error) setMsg(error);
    else setStage("sent");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabaseBrowser().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setMsg("That code didn’t work. Check it, or request a new one.");
    else window.location.assign("/"); // full load so the server sees the new session
  }

  if (stage === "sent")
    return (
      <form onSubmit={verify} className="form">
        <p>If <strong>{email}</strong> has been invited, a sign-in code is on its way. Enter it below. Check your spam folder if it hasn’t arrived in a minute.</p>
        <label htmlFor="code">Sign-in code</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} onChange={(e) => setCode(e.target.value)} />
        {msg && <p className="no">{msg}</p>}
        <div className="row">
          <button type="submit" disabled={busy || code.trim().length < 6}>Sign in with code</button>
          <button type="button" className="ghost" onClick={() => setStage("email")}>Use a different email</button>
        </div>
      </form>
    );

  return (
    <form onSubmit={send} className="form">
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      {msg && <p className="no">{msg}</p>}
      <div className="row">
        <button type="submit" disabled={busy}>Email me a code</button>
        <button type="button" className="ghost" onClick={() => email && setStage("sent")}>I already have a code</button>
      </div>
    </form>
  );
}
