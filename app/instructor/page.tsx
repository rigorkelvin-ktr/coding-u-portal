import { getProgram } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import RetakeButton from "./RetakeButton";

type Row = { user_id: string; item_id: string; score_pct: number; passed: boolean; created_at: string };

export default async function InstructorPage() {
  await requireUser(["instructor", "admin"]);
  const { program } = getProgram();
  const db = supabaseAdmin();
  const [{ data: learners }, { data: attempts }, { data: retakes }, { data: lessons }] = await Promise.all([
    db.from("profiles").select("id, email, full_name").eq("role", "learner").order("email"),
    db.from("attempts").select("user_id, item_id, score_pct, passed, created_at").eq("program_id", program.id).order("created_at"),
    db.from("retakes").select("user_id, item_id").eq("program_id", program.id),
    db.from("lesson_progress").select("user_id, lesson_id, completed_at").eq("program_id", program.id),
  ]);
  const graded = program.modules.flatMap((m) => m.items.filter((i) => i.type !== "lesson").map((i) => ({ m, i })));
  const rows = (learners ?? []).map((l) => {
    const mine = ((attempts ?? []) as Row[]).filter((a) => a.user_id === l.id);
    const latest = new Map<string, Row>();
    const tries = new Map<string, number>();
    mine.forEach((a) => { latest.set(a.item_id, a); tries.set(a.item_id, (tries.get(a.item_id) ?? 0) + 1); });
    const extra = (id: string) => (retakes ?? []).filter((r) => r.user_id === l.id && r.item_id === id).length;
    const stuck = graded.filter(({ i }) => !i.practice && !latest.get(i.id)?.passed && (tries.get(i.id) ?? 0) >= program.maxTries + extra(i.id));
    const times = [...mine.map((a) => a.created_at), ...(lessons ?? []).filter((x) => x.user_id === l.id).map((x) => x.completed_at)].sort();
    const below = graded.some(({ i }) => !i.practice && latest.has(i.id) && !latest.get(i.id)!.passed);
    return { l, latest, stuck, lastActive: times.at(-1), below };
  });
  return (
    <>
      <h1>Cohort progress</h1>
      <p className="mute">{program.title}</p>
      <div className="grid" style={{ margin: "18px 0" }}>
        <div className="panel"><p className="small mute" style={{ margin: 0 }}>Learners</p><div className="score">{rows.length}</div></div>
        <div className="panel"><p className="small mute" style={{ margin: 0 }}>Below a pass mark now</p><div className="score">{rows.filter((r) => r.below).length}</div></div>
        <div className="panel"><p className="small mute" style={{ margin: 0 }}>Out of tries</p><div className="score">{rows.filter((r) => r.stuck.length).length}</div></div>
      </div>
      {rows.length === 0 ? (
        <p>No learners yet. Invite them from the Admin page.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr><th>Learner</th>{graded.map(({ m, i }) => <th key={i.id}>{m.weeks} · {i.title.split(":")[0]}</th>)}<th>Last active</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.l.id}>
                  <td><strong>{r.l.full_name || r.l.email}</strong><br /><span className="small mute">{r.l.email}</span></td>
                  {graded.map(({ i }) => {
                    const a = r.latest.get(i.id);
                    return <td key={i.id}>{a ? <span className={a.passed ? "ok" : "no"}>{a.score_pct}%</span> : <span className="mute">—</span>}</td>;
                  })}
                  <td className="small">{r.lastActive ? new Date(r.lastActive).toLocaleDateString() : "Never"}</td>
                  <td>{r.stuck.length ? r.stuck.map(({ i }) => <RetakeButton key={i.id} userId={r.l.id} itemId={i.id} label={i.title.split(":")[0]} />) : <span className="mute">None needed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
