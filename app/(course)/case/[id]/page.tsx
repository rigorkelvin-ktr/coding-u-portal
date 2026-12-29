import { notFound, redirect } from "next/navigation";
import { findItem, getProgram } from "@/lib/content";
import type { CaseResult } from "@/lib/grading";
import { loadProgress, moduleStates, triesLeft } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import CasePlayer from "./CasePlayer";

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program, cases } = getProgram();
  const found = findItem(program.id, id);
  const c = cases.find((x) => x.id === id);
  if (!found || !c) notFound();
  const db = await supabaseServer();
  const p = await loadProgress(db, me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  const { data: draft } = await db.from("drafts").select("data").eq("user_id", me.id).eq("program_id", program.id).eq("item_id", id).maybeSingle();
  const last = p.latest.get(id);
  const allowed = program.maxTries + (p.retakes.get(id) ?? 0);
  return (
    <>
      <h1>{c.title}</h1>
      <p className="mute">
        {found.item.practice
          ? "Practice record · Done once you submit it · Try as many times as you like, and the latest score counts"
          : `Level ${c.level} · Pass when every code matches the key and every code has a quoted proof · ${Math.max(0, triesLeft(program, p, id))} of ${allowed} tries left, latest score counts`}
      </p>
      {/* Only the record goes to the browser; the answer key stays on the server until a try is graded. */}
      <CasePlayer
        id={id}
        record={c.record}
        draft={(draft?.data as Draft | undefined) ?? null}
        last={last ? { ...(last.result as CaseResult), passed: last.passed } : null}
        canSubmit={triesLeft(program, p, id) > 0}
        units={!!c.units}
        ordered={c.key.some((k) => k.kind === "dx")}
        practice={!!found.item.practice}
      />
      {last && c.notes && (
        <details className="lesson keynotes">
          <summary>Read the full answer key</summary>
          <div dangerouslySetInnerHTML={{ __html: c.notes }} />
        </details>
      )}
    </>
  );
}

type Draft = { lines?: { code: string; proof: string; units?: string }[]; ws?: Record<string, string> };
