"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Finishes sign-in when Supabase puts the session in the URL fragment (#access_token=...).
export default function HashSignIn() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    if (!access_token || !refresh_token) { setFailed(true); return; }
    supabaseBrowser().auth.setSession({ access_token, refresh_token }).then(({ error }) => {
      if (error) setFailed(true);
      else window.location.replace("/");
    });
  }, []);
  return failed ? (
    <div className="zone" style={{ maxWidth: 560, margin: "8vh auto" }}>
      <h2 style={{ marginTop: 0 }}>That sign-in link didn’t work</h2>
      <p>It may have expired or already been used. <a href="/login">Request a new one</a>.</p>
    </div>
  ) : (
    <p>Signing you in…</p>
  );
}
