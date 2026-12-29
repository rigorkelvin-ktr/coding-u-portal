import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Protected from "@/components/Protected";
import { findItem, getProgram, lessonHtml } from "@/lib/content";
import { loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";
import { watermarkLabel } from "@/lib/watermark";
import MarkDone from "./MarkDone";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program } = getProgram();
  const found = findItem(program.id, id);
  const html = lessonHtml(program.id, id);
  if (!found || found.item.type !== "lesson" || !html) notFound();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  const next = found.module.items[found.module.items.findIndex((i) => i.id === id) + 1];
  return (
    <Protected label={watermarkLabel(me.email)}>
    <article className="lesson">
      <p><Link href={`/module/${found.module.id}`}>Module {found.module.id}</Link></p>
      <h1>{found.module.title}</h1>
      <p className="mute">{found.module.hours} hours · {found.module.weeks}</p>
      {/* Lesson HTML is the program's own content, stored in the repository. */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <div className="row" style={{ marginTop: 28 }}>
        {p.lessons.has(id) ? <span className="ok">Marked complete</span> : <MarkDone id={id} />}
        {next && <Link className="btn ghost" href={`/${next.type}/${next.id}`}>Next: {next.title}</Link>}
      </div>
    </article>
    </Protected>
  );
}
