import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Protected from "@/components/Protected";
import { findItem, getProgram, passMark } from "@/lib/content";
import type { CheckResult } from "@/lib/grading";
import { loadProgress, moduleStates, triesLeft } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import { watermarkLabel } from "@/lib/watermark";
import CheckForm from "./CheckForm";

export default async function CheckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program, checks } = getProgram();
  const found = findItem(program.id, id);
  const c = checks.find((x) => x.id === id);
  if (!found || !c) notFound();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  const last = p.latest.get(id);
  const left = triesLeft(program, p, id);
  return (
    <Protected label={watermarkLabel(me.email)}>
      <p><Link href={`/module/${found.module.id}`}>{found.module.weeks}</Link></p>
      <h1>{c.title}</h1>
      <p className="mute">{c.questions.length} questions · pass at {passMark(found)}% · {Math.max(0, left)} of {program.maxTries + (p.retakes.get(id) ?? 0)} tries left, latest score counts</p>
      {/* Questions go to the browser without answers; grading happens on the server. */}
      <CheckForm
        id={id}
        questions={c.questions.map((q) => ({ q: q.q, options: q.options }))}
        last={last ? { ...(last.result as CheckResult), passed: last.passed, answers: (last.answers as { answers: number[] }).answers } : null}
        canSubmit={left > 0}
      />
    </Protected>
  );
}
