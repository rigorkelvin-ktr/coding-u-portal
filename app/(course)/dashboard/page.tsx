import type { Metadata } from "next";
import Link from "next/link";
import ModuleRow from "@/components/ModuleRow";
import { getProgram } from "@/lib/content";
import { itemDone, loadProgress, moduleStates, nextStep, percentDone } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const me = await requireUser();
  const { program } = getProgram();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  const next = nextStep(program, p);
  const pct = percentDone(program, p);
  const states = moduleStates(program, p);
  const current = program.modules.find((m) => states.get(m.id) === "open");
  const items = program.modules.flatMap((m) => m.items.map((i) => ({ m, i })));
  const group = (label: string, keep: (x: (typeof items)[number]) => boolean) => {
    const own = items.filter(keep);
    return { label, all: own.length, done: own.filter((x) => itemDone(p, x.i)).length };
  };
  const counts = [
    group("lessons completed", ({ i }) => i.type === "lesson"),
    group("practice records submitted", ({ i }) => !!i.practice),
    group("graded assessments passed", ({ i }) => i.type !== "lesson" && !i.practice),
  ].filter((c) => c.all);
  const graded = items.filter(({ i }) => i.type !== "lesson" && !i.practice);
  const practice = items.filter(({ i }) => i.practice && p.latest.has(i.id));
  return (
    <>
      <h1>Welcome back{me.fullName ? `, ${me.fullName.split(" ")[0]}` : ""}</h1>
      <div className="dash-top">
        <section className="panel" aria-label="Up next">
          <p className="small mute">Up next{current ? ` in ${current.weeks}` : ""}</p>
          {next ? (
            <>
              <h2>{next.label}</h2>
              <Link className="btn" href={next.href}>Continue</Link>
            </>
          ) : (
            <h2>You’re all caught up. New lessons appear here as they are added.</h2>
          )}
        </section>
        <section className="panel" aria-label="Progress">
          <p className="small mute">Progress through the lessons loaded so far</p>
          <div className="score">{pct}%</div>
          <div className="prog"><i style={{ width: `${pct}%` }} /></div>
          <dl className="stats">
            {counts.map((c) => <div key={c.label} style={{ display: "contents" }}><dt>{c.done} of {c.all}</dt><dd>{c.label}</dd></div>)}
          </dl>
        </section>
      </div>
      <h2>Your scores</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Assessment</th><th>To pass</th><th>Latest score</th></tr></thead>
          <tbody>
            {[...graded, ...practice].map(({ m, i }) => {
              const a = p.latest.get(i.id);
              const open = states.get(m.id) !== "locked";
              return (
                <tr key={i.id}>
                  <td>{open ? <Link href={`/${i.type}/${i.id}`}>{i.title}</Link> : i.title}<br /><span className="small mute">{m.weeks}{i.day ? `, Day ${i.day}` : ""}</span></td>
                  <td>{i.practice ? "Practice" : `${i.passMark ?? m.passMark}%`}</td>
                  <td>{!a ? <span className="mute">Not started</span> : i.practice ? `${a.score_pct}%` : <span className={a.passed ? "ok" : "no"}>{a.score_pct}%, {a.passed ? "passed" : "not passed yet"}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h2>Your weeks</h2>
      <div className="mods">
        {program.modules.map((m) => <ModuleRow key={m.id} m={m} state={states.get(m.id)!} next={m.id === current?.id} />)}
      </div>
    </>
  );
}
