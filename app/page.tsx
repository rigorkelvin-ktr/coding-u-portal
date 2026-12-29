import Link from "next/link";
import { redirect } from "next/navigation";
import { getProgram, totalHours } from "@/lib/content";
import { loadProgress, moduleStates, nextStep, percentDone } from "@/lib/progress";
import Landing from "@/components/Landing";
import { currentUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export default async function Dashboard() {
  const me = await currentUser();
  if (!me) return <Landing />;
  if (me.role === "admin") redirect("/admin");
  if (me.role === "instructor") redirect("/instructor");
  const { program } = getProgram();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  const next = nextStep(program, p);
  const pct = percentDone(program, p);
  const states = moduleStates(program, p);
  const current = program.modules.find((m) => states.get(m.id) === "open");
  const graded = program.modules.flatMap((m) => m.items.filter((i) => i.type !== "lesson").map((i) => ({ m, i })));
  return (
    <>
      <h1>Welcome back{me.fullName ? `, ${me.fullName.split(" ")[0]}` : ""}</h1>
      <p className="mute">{program.title} · {me.email}</p>
      <div className="grid" style={{ marginTop: 20 }}>
        <div className="panel" style={{ borderColor: "var(--blue)" }}>
          <p className="small mute" style={{ margin: 0 }}>Up next</p>
          {next ? (
            <>
              <h2 style={{ margin: ".2em 0 .6em" }}>{next.label}</h2>
              <Link className="btn" href={next.href}>Continue</Link>
            </>
          ) : (
            <h2 style={{ margin: ".2em 0" }}>You’re all caught up. New lessons appear here as they are added.</h2>
          )}
        </div>
        <div className="panel">
          <p className="small mute" style={{ margin: 0 }}>Progress through the lessons loaded so far</p>
          <div className="score" style={{ margin: ".2em 0" }}>{pct}%</div>
          <div className="prog"><i style={{ width: `${pct}%` }} /></div>
          <p className="small mute">{current ? `Now on ${current.weeks}` : "All weeks passed"} · {totalHours(program)} hours in all</p>
        </div>
      </div>
      <h2>Your scores</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Assessment</th><th>Latest score</th></tr></thead>
          <tbody>
            {graded.map(({ m, i }) => {
              const a = p.latest.get(i.id);
              return (
                <tr key={i.id}>
                  <td>{m.weeks} · {i.title}</td>
                  <td>{a ? <span className={a.passed ? "ok" : "no"}>{a.score_pct}%{a.passed ? " · passed" : ""}</span> : <span className="mute">Not started</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p><Link href="/path">See the full study path</Link></p>
    </>
  );
}
