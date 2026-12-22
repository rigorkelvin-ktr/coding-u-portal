import Link from "next/link";
import { notFound } from "next/navigation";
import { getProgram } from "@/lib/content";
import { itemDone, loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export default async function ModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program } = getProgram();
  const m = program.modules.find((x) => x.id === id);
  if (!m) notFound();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  if (moduleStates(program, p).get(m.id) === "locked")
    return (<><h1>That module is locked</h1><p>Pass the module before it to open this one.</p><Link className="btn" href="/path">Back to the study path</Link></>);
  return (
    <>
      <p><Link href="/path">Study path</Link></p>
      <h1>Module {m.id}: {m.title}</h1>
      <p className="mute">{m.weeks} · {m.hours} hours · Assessment: {m.assessment}</p>
      {m.items.length === 0 ? (
        <div className="zone"><p style={{ margin: 0 }}>This module’s lessons and cases are being loaded. Check back soon.</p></div>
      ) : (
        <div className="mods" style={{ marginTop: 20 }}>
          {m.items.map((it, i) => {
            const a = p.latest.get(it.id);
            const done = itemDone(p, it);
            const label = it.type === "lesson" ? (done ? "Done" : "To do") : a ? (a.passed ? `Passed · ${a.score_pct}%` : `${a.score_pct}% · not yet passed`) : "To do";
            return (
              <Link key={it.id} className="mod" href={`/${it.type}/${it.id}`}>
                <span className="n">{i + 1}</span>
                <span><strong>{it.title}</strong></span>
                <span className={`tag${done ? " pass" : a ? " fail" : ""}`}>{label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
