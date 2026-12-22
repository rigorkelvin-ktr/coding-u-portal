import { createCohort } from "@/app/actions";
import { allPrograms } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import InviteForm from "./InviteForm";

export default async function AdminPage() {
  await requireUser(["admin"]);
  const db = supabaseAdmin();
  const [{ data: cohorts }, { data: people }] = await Promise.all([
    db.from("cohorts").select("id, name, program_id, starts_on").order("created_at", { ascending: false }),
    db.from("profiles").select("id, email, full_name, role, created_at").order("created_at", { ascending: false }),
  ]);
  return (
    <>
      <h1>Admin</h1>
      <div className="grid" style={{ marginTop: 12 }}>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Invite people</h2>
          <InviteForm cohorts={(cohorts ?? []).map((c) => ({ id: c.id, name: c.name }))} />
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Programs</h2>
          <table><tbody>
            {allPrograms().map(({ program, cases, checks }) => (
              <tr key={program.id}>
                <td><strong>{program.title}</strong><br /><span className="small mute">{program.modules.length} modules · {program.modules.filter((m) => m.items.length).length} loaded · {cases.length} cases · {checks.reduce((n, c) => n + c.questions.length, 0)} check questions</span></td>
              </tr>
            ))}
          </tbody></table>
          <h3>Cohorts</h3>
          <table><tbody>{(cohorts ?? []).map((c) => <tr key={c.id}><td>{c.name}</td><td className="small mute">{c.starts_on ?? ""}</td></tr>)}</tbody></table>
          <form action={createCohort} className="form">
            <label htmlFor="cname">New cohort name</label>
            <input id="cname" name="name" placeholder="February 2027" required />
            <label htmlFor="cstart">Start date</label>
            <input id="cstart" name="starts_on" type="date" />
            <div><button type="submit" className="ghost">Add cohort</button></div>
          </form>
          <p style={{ marginTop: 16 }}><a className="btn ghost" href="/admin/export">Export results (CSV)</a></p>
        </div>
      </div>
      <h2>People</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Added</th></tr></thead>
          <tbody>{(people ?? []).map((p) => <tr key={p.id}><td>{p.full_name ?? ""}</td><td>{p.email}</td><td>{p.role}</td><td className="small">{new Date(p.created_at).toLocaleDateString()}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
