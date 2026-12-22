import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase-server";

// Sign-in links land here: ?token_hash=...&type=email (custom template), ?code=... (PKCE, default template),
// or #access_token=... (default template for emails sent by the server), handled by /auth/hash.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = (url.searchParams.get("type") ?? "email") as EmailOtpType;
  const code = url.searchParams.get("code");
  const supabase = await supabaseServer();
  // Neither in the query: the tokens may be in the #fragment, which only the browser can read.
  if (!tokenHash && !code) return NextResponse.redirect(new URL("/auth/hash", url.origin));
  let ok = false;
  if (tokenHash) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? "/" : "/login?error=link", url.origin));
}
