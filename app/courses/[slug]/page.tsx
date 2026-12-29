import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CourseBanner from "@/components/CourseBanner";
import { programBySlug, totalHours } from "@/lib/content";
import { loadProgress, moduleStates, percentDone } from "@/lib/progress";
import { currentUser } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const program = programBySlug((await params).slug);
  return program ? { title: program.publicPage.headline, description: program.summary } : {};
}

export default async function CoursePage({ params }: Props) {
  const program = programBySlug((await params).slug);
  if (!program) notFound();
  const page = program.publicPage;
  const me = await currentUser();
  const progress = me && (await loadProgress(await supabaseServer(), me.id, program.id));
  const states = progress && moduleStates(program, progress);
  const pct = progress ? percentDone(program, progress) : 0;
  const hours = totalHours(program);

  return (
    <div className="site course">
      <CourseBanner title={page.headline} as="h1" />

      {progress ? (
        <div className="status">
          <div className="prog" role="progressbar" aria-label="Course progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
          <strong>{pct}% complete</strong>
          <Link className="btn" href="/path">Go to study path</Link>
        </div>
      ) : (
        <div className="status" id="enroll">
          <p><strong>Course fee: {page.fee ?? "to be announced"}</strong><br /><span className="mute">Enrollment is by invitation for now.</span></p>
          <Link className="btn" href="/login">I have an invitation</Link>
        </div>
      )}

      <section className="about">
        <h2>{program.title}</h2>
        <p>{program.summary}</p>
        <p><strong>{hours} hours</strong> of study in <strong>{program.modules.length} weeks</strong>, online and self-paced.</p>
        <h3>Objectives of the course</h3>
        <ol>{page.objectives.map((o) => <li key={o}>{o}</li>)}</ol>
      </section>

      <section id="content">
        <h2>Course content</h2>
        <ul className="contents">
          {program.modules.map((m) => {
            const state = states?.get(m.id);
            const body = (
              <>
                <span className={`dot${state === "passed" ? " done" : ""}`} aria-hidden="true">{state === "passed" ? "✓" : m.id}</span>
                <span>
                  <strong>{m.title}</strong>
                  <span className="small mute">{m.weeks} · {m.hours} hours</span>
                  {m.topics && <span className="small">{m.topics}</span>}
                </span>
                {state && <span className="tag">{state === "passed" ? "Passed" : state === "open" ? "Open" : "Locked"}</span>}
              </>
            );
            return <li key={m.id}>{state ? <Link href={`/module/${m.id}`}>{body}</Link> : <div>{body}</div>}</li>;
          })}
        </ul>
      </section>
    </div>
  );
}
