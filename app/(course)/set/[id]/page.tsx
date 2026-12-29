import { notFound, redirect } from "next/navigation";
import { findItem, getProgram, passMark } from "@/lib/content";
import type { SetEntry, SetResult } from "@/lib/grading";
import { loadProgress, moduleStates, triesLeft } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import SetForm from "./SetForm";

export default async function SetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program, sets } = getProgram();
  const found = findItem(program.id, id);
  const s = sets.find((x) => x.id === id);
  if (!found || !s) notFound();
  const db = await supabaseServer();
  const p = await loadProgress(db, me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  const { data: saved } = await db.from("drafts").select("data").eq("user_id", me.id).eq("program_id", program.id).eq("item_id", id).maybeSingle();
  const last = p.latest.get(id);
  const left = triesLeft(program, p, id);
  return (
    <>
      <h1>{s.title}</h1>
      <p className="mute">{s.cases.length} cases · pass at {passMark(found)}% · {Math.max(0, left)} of {program.maxTries + (p.retakes.get(id) ?? 0)} tries left, latest score counts</p>
      <div className="lesson">
        <p>Work alone. You may use your code book or encoder and the <a href="https://www.cms.gov/files/document/fy-2027-icd-10-cm-coding-guidelines.pdf" target="_blank" rel="noopener">FY 2027 guidelines</a>. Code diagnoses only. External cause codes are not required.</p>
        <p>Each case is worth 10 points: 4 for the correct first-listed diagnosis, 3 for the correct additional codes with nothing unsupported, and 3 for a quote from the case with the rule you used. The portal checks your quote against the case. Compare the rule you named with the key yourself.</p>
      </div>
      {/* Only the case text goes to the browser; the key stays on the server until a try is graded. */}
      <SetForm
        id={id}
        cases={s.cases.map((c) => c.text)}
        draft={(saved?.data as { entries?: SetEntry[] } | undefined)?.entries ?? null}
        last={last ? { ...(last.result as SetResult), passed: last.passed } : null}
        canSubmit={left > 0}
      />
      {last && s.notes && <section className="lesson model" dangerouslySetInnerHTML={{ __html: s.notes }} />}
    </>
  );
}
