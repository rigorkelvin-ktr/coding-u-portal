import { notFound, redirect } from "next/navigation";
import LessonVideo from "@/components/LessonVideo";
import { findItem, getProgram, lessonHtml } from "@/lib/content";
import { loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program } = getProgram();
  const found = findItem(program.id, id);
  const html = lessonHtml(program.id, id);
  if (!found || found.item.type !== "lesson" || !html) notFound();
  const p = await loadProgress(await supabaseServer(), me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  return (
    <article className="lesson">
      <h1>{found.item.title}</h1>
      <LessonVideo url={found.item.video} title={found.item.title} staff={me.role !== "learner"} />
      {/* Lesson HTML is the program's own content, stored in the repository. */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
