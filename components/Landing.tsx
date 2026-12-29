import Link from "next/link";
import CourseBanner from "@/components/CourseBanner";
import { allPrograms } from "@/lib/content";

const STEPS = [
  ["Explore", "the course page to see what each module covers."],
  ["Enroll", "and get your invitation by email."],
  ["Learn", "one module at a time, at your own pace."],
  ["Practice", "on case records that are graded right away."],
  ["Finish", "with the final competency check."],
];

/** Public home page, shown at / to anyone signed out. */
export default function Landing() {
  const programs = allPrograms().map((p) => p.program);
  const first = programs[0];
  return (
    <div className="site">
      <section className="lead">
        <h1>Learn to code from the chart, and prove it.</h1>
        <p>For profee coders, working coders and coding teams ready for hospital outpatient work.</p>
      </section>
      <CourseBanner title={first.publicPage.headline} />

      <section className="why">
        <h2>Why Coding U?</h2>
        <p>
          A code is only as good as the sentence behind it. At Coding U you read the record, choose the code, and quote the line that
          supports it. Every lesson leads to a check or a case, so you always know where you stand.
        </p>
      </section>

      <section id="courses">
        <h2 className="center">Our current courses</h2>
        {programs.map((p) => (
          <article className="offer" key={p.id}>
            <CourseBanner title={p.publicPage.headline} />
            <div>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <p className="mute">Course fee: {p.publicPage.fee ?? "to be announced"}</p>
              <Link className="btn cta" href={`/courses/${p.publicPage.slug}`}>View course</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="band mint">
        <h2>See exactly what you will study</h2>
        <Link className="btn cta" href={`/courses/${first.publicPage.slug}#content`}>Open the course outline</Link>
      </section>

      <section>
        <h2 className="center">How it works</h2>
        <ol className="steps">
          {STEPS.map(([verb, rest]) => <li key={verb}><span><strong>{verb}</strong> {rest}</span></li>)}
        </ol>
      </section>

      <section>
        <h2 className="center">Our courses are built for</h2>
        <div className="grid">
          {first.publicPage.audience.map((a) => <p key={a.who}><strong>{a.who}</strong> {a.why}</p>)}
        </div>
      </section>

      <section className="band navy">
        <h2>Already a learner?</h2>
        <p>Log in with your email to pick up where you left off.</p>
        <Link className="btn cta" href="/login">Log in</Link>
      </section>
    </div>
  );
}
