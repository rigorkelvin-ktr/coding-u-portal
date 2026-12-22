import { NextResponse } from "next/server";
import { DEFAULT_PROGRAM } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";

const cell = (v: unknown) => {
  const s = String(v ?? "");
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s; // stop spreadsheet formula injection
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET() {
  await requireUser(["admin"]);
  const db = supabaseAdmin();
  const [{ data: people }, { data: attempts }] = await Promise.all([
    db.from("profiles").select("id, email, full_name"),
    db.from("attempts").select("user_id, item_id, score_pct, passed, created_at").eq("program_id", DEFAULT_PROGRAM).order("created_at"),
  ]);
  const byId = new Map((people ?? []).map((p) => [p.id, p]));
  const lines = [["email", "name", "item", "score_pct", "passed", "submitted_at"].map(cell).join(",")];
  for (const a of attempts ?? []) {
    const p = byId.get(a.user_id);
    lines.push([p?.email, p?.full_name, a.item_id, a.score_pct, a.passed, a.created_at].map(cell).join(","));
  }
  return new NextResponse(lines.join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="results-${DEFAULT_PROGRAM}.csv"` },
  });
}
