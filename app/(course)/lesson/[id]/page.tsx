import { notFound, redirect } from "next/navigation";
import LessonVideo from "@/components/LessonVideo";
import WorkBox from "@/components/WorkBox";
import { findItem, getProgram, lessonHtml } from "@/lib/content";
import { loadProgress, moduleStates } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const { program, models } = getProgram();
  const found = findItem(program.id, id);
  const html = lessonHtml(program.id, id);
  if (!found || found.item.type !== "lesson" || !html) notFound();
  const db = await supabaseServer();
  const p = await loadProgress(db, me.id, program.id);
  if (moduleStates(program, p).get(found.module.id) === "locked") redirect(`/module/${found.module.id}`);
  const model = models[id];
  const { data: saved } = model
    ? await db.from("drafts").select("data").eq("user_id", me.id).eq("program_id", program.id).eq("item_id", `work:${id}`).maybeSingle()
    : { data: null };
  const work = saved?.data as { text?: string; submitted?: boolean } | undefined;
  return (
    <article className="lesson">
      <h1>{found.item.title}</h1>
      <LessonVideo url={found.item.video} title={found.item.title} staff={me.role !== "learner"} />
      {/* Lesson HTML is the program's own content, stored in the repository. */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {/* The model answer goes to the browser only after the learner has submitted their own work. */}
      {model && <WorkBox key={id} id={id} initial={work?.text ?? ""} submitted={!!work?.submitted} />}
      {model && work?.submitted && (
        <section className="model" aria-labelledby="model-h">
          <h2 id="model-h">Model answers</h2>
          <p className="mute">Compare your reasons as well as your results. Your wording can be different.</p>
          <div dangerouslySetInnerHTML={{ __html: model }} />
        </section>
      )}
    </article>
  );
}
