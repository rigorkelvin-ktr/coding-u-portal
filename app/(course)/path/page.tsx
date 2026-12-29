import ModuleRow from "@/components/ModuleRow";
import { getProgram, totalHours } from "@/lib/content";
import { loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export default async function PathPage() {
  const me = await requireUser();
  const { program } = getProgram();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  const states = moduleStates(program, p);
  const firstOpen = program.modules.find((m) => states.get(m.id) === "open")?.id;
  return (
    <>
      <h1>Study path</h1>
      <p className="mute">{program.modules.length} weeks, {totalHours(program)} hours. Each week opens as soon as you pass the one before it. You can read any week’s syllabus ahead of time.</p>
      <div className="mods">
        {program.modules.map((m) => <ModuleRow key={m.id} m={m} state={states.get(m.id)!} next={m.id === firstOpen} />)}
      </div>
      {program.grading && (
        <div className="lesson">
          <h2>How the program is graded</h2>
          <div className="scroll">
            <table>
              <thead><tr><th>Part</th><th>Weight</th><th>What counts</th></tr></thead>
              <tbody>{program.grading.weights.map((w) => <tr key={w.component}><td>{w.component}</td><td>{w.weight}</td><td>{w.evidence}</td></tr>)}</tbody>
            </table>
          </div>
          <h3>Critical errors</h3>
          <p>Any of these needs remediation, whatever the score.</p>
          <ul>{program.grading.criticalErrors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
    </>
  );
}
