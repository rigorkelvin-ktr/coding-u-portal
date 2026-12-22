import { getProgram } from "@/lib/content";
import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const { program } = getProgram();
  return (
    <section className="hero">
      <div>
        <p className="mute" style={{ fontWeight: 600 }}>{program.title}</p>
        <h1>Built for the move from profee to facility coding.</h1>
        <p style={{ fontSize: 18, maxWidth: "34em" }}>{program.summary}</p>
        <ol>
          <li><strong>Study, then prove it.</strong> Every lesson leads to a check or a case.</li>
          <li><strong>Dissect real records.</strong> Every code you assign needs a quoted sentence from the chart.</li>
          <li><strong>Move at your pace.</strong> The next module opens as soon as you pass the last one.</li>
        </ol>
      </div>
      <div className="zone" style={{ padding: 28 }}>
        <h2 style={{ marginTop: 0 }}>Sign in</h2>
        {error && <p className="no">That sign-in link didn’t work. It may have expired; request a new one.</p>}
        <LoginForm />
        <p className="small mute" style={{ marginTop: 18 }}>Access is by invitation only. Ask your program administrator if you have not received an invite.</p>
      </div>
    </section>
  );
}
