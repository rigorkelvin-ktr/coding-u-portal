import Link from "next/link";
import { notFound } from "next/navigation";
import Protected from "@/components/Protected";
import { getProgram } from "@/lib/content";
import { itemDone, loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import { watermarkLabel } from "@/lib/watermark";

export default async function ModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program } = getProgram();
  const at = program.modules.findIndex((x) => x.id === id);
  const m = program.modules[at];
  if (!m) notFound();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  const locked = moduleStates(program, p).get(m.id) === "locked";
  const s = m.syllabus;
  return (
    <Protected label={watermarkLabel(me.email)}>
      <p><Link href="/path">Study path</Link></p>
      <h1>{m.weeks}: {m.title}</h1>
      <p className="mute">{m.hours} hours</p>

      {locked ? (
        <div className="zone"><p style={{ margin: 0 }}>The lessons and cases here open once you pass {program.modules[at - 1].weeks}. You can read the syllabus now.</p></div>
      ) : m.items.length === 0 ? (
        <div className="zone"><p style={{ margin: 0 }}>The lessons and graded work for this week are coming soon. You can read the syllabus now.</p></div>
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

      {s && (
        <div className="lesson">
          <h2>What you will learn</h2>
          <ul>{s.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          <h2>Day by day</h2>
          <ol className="days">
            {s.days.map((d) => (
              <li key={d.title}>
                <h3>{d.title}</h3>
                <p>{d.focus}</p>
                <p><strong>Your output:</strong> {d.output}</p>
              </li>
            ))}
          </ol>
          <h2>Weekly assessment</h2>
          <p>{s.assessment}</p>
          <div className="zone"><p style={{ margin: 0 }}><strong>Remember:</strong> {s.reminder}</p></div>
        </div>
      )}

      {!locked && !!m.scenarios?.length && (
        <div className="lesson">
          <h2>Practice scenarios</h2>
          <p className="mute">Short case prompts for your own worksheet. These are not graded in the portal.</p>
          {m.scenarios.map((x) => (
            <details key={x.id} className="scenario">
              <summary>{x.id}: {x.title}</summary>
              <p>{x.brief}</p>
              <p><strong>Your task:</strong> {x.tasks}</p>
              <p><strong>What to show:</strong> {x.evidence}</p>
            </details>
          ))}
        </div>
      )}
    </Protected>
  );
}
