import ModuleRow from "@/components/ModuleRow";
import { getProgram } from "@/lib/content";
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
      <p className="mute">Each module opens as soon as you pass the one before it.</p>
      <div className="mods">
        {program.modules.map((m) => <ModuleRow key={m.id} m={m} state={states.get(m.id)!} next={m.id === firstOpen} />)}
      </div>
    </>
  );
}
