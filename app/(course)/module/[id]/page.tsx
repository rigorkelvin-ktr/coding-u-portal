import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { getProgram } from "@/lib/content";
import { itemDone, loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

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
    <>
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
            const label = it.type === "lesson" ? (done ? "Done" : "To do") : a ? (it.practice ? `Submitted · ${a.score_pct}%` : a.passed ? `Passed · ${a.score_pct}%` : `${a.score_pct}% · not yet passed`) : "To do";
            return (
              <Fragment key={it.id}>
              {it.day && it.day !== m.items[i - 1]?.day && <h2 className="dayhead">Day {it.day}: {s?.days[it.day - 1]?.title}</h2>}
              <Link className="mod" href={`/${it.type}/${it.id}`}>
                <span className="n">{i + 1}</span>
                <span><strong>{it.title}</strong></span>
                <span className={`tag${done ? " pass" : a ? " fail" : ""}`}>{label}</span>
              </Link>
              </Fragment>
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
    </>
  );
}
