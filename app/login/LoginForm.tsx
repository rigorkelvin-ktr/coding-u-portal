"use client";
import { useState } from "react";
import { requestSignIn, signInWithCode, signInWithPassword } from "@/app/actions";

type Stage = "password" | "code-email" | "code";

export default function LoginForm() {
  const [stage, setStage] = useState<Stage>("password");
  const [email, setEmail] = useState("");
  const [password, setPw] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const go = (s: Stage) => { setMsg(""); setStage(s); };

  async function withPassword(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    const { error } = await signInWithPassword(email, password);
    if (error) { setBusy(false); setMsg(error); }
    else window.location.assign("/");
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    const { error } = await requestSignIn(email);
    setBusy(false);
    if (error) setMsg(error);
    else setStage("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    const { error } = await signInWithCode(email, code);
    if (error) { setBusy(false); setMsg(error); }
    else window.location.assign("/set-password"); // full load so the server sees the new session
  }

  if (stage === "code")
    return (
      <form onSubmit={verify} className="form">
        <p>If <strong>{email}</strong> has been invited, a code is on its way. Enter it below, then you’ll choose a password. Check your spam folder if it hasn’t arrived in a minute.</p>
        <label htmlFor="code">Code from your email</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} onChange={(e) => setCode(e.target.value)} />
        {msg && <p className="no">{msg}</p>}
        <div className="row">
          <button type="submit" disabled={busy || code.trim().length < 6}>Continue</button>
          <button type="button" className="ghost" onClick={() => go("password")}>Back to sign in</button>
        </div>
      </form>
    );

  if (stage === "code-email")
    return (
      <form onSubmit={send} className="form">
        <p>We’ll email you a one-time code. Use it to set up your password, or to reset a forgotten one.</p>
        <label htmlFor="cemail">Email</label>
        <input id="cemail" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        {msg && <p className="no">{msg}</p>}
        <div className="row">
          <button type="submit" disabled={busy}>Email me a code</button>
          <button type="button" className="ghost" onClick={() => email && go("code")}>I already have a code</button>
        </div>
        <p className="small"><a href="#" onClick={(e) => { e.preventDefault(); go("password"); }}>Back to sign in</a></p>
      </form>
    );

  return (
    <form onSubmit={withPassword} className="form">
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="username" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="pw">Password</label>
      <input id="pw" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPw(e.target.value)} />
      {msg && <p className="no">{msg}</p>}
      <div><button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></div>
      <p className="small"><a href="#" onClick={(e) => { e.preventDefault(); go("code-email"); }}>First time here, or forgot your password?</a></p>
    </form>
  );
}
