import CourseShell from "@/components/CourseShell";
import Protected from "@/components/Protected";
import { getProgram } from "@/lib/content";
import { itemDone, loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import { watermarkLabel } from "@/lib/watermark";

/** Course player around every learner page: week and lesson list, notes, previous and next. */
export default async function CourseLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const { program } = getProgram();
  const db = await supabaseServer();
  const [p, saved] = await Promise.all([
    loadProgress(db, me.id, program.id),
    db.from("drafts").select("item_id, data").eq("user_id", me.id).eq("program_id", program.id).like("item_id", "note:%"),
  ]);
  const states = moduleStates(program, p);
  const weeks = program.modules.map((m) => ({
    id: m.id,
    label: m.weeks,
    title: m.title,
    locked: states.get(m.id) === "locked",
    items: m.items.map((i) => ({ id: i.id, type: i.type, title: i.title, day: i.day, done: itemDone(p, i) })),
  }));
  const notes = Object.fromEntries((saved.data ?? []).map((n) => [n.item_id.slice(5), String((n.data as { text?: string })?.text ?? "")]));
  return (
    <Protected label={watermarkLabel(me.email)}>
      <CourseShell title={program.publicPage.headline} weeks={weeks} notes={notes}>{children}</CourseShell>
    </Protected>
  );
}
