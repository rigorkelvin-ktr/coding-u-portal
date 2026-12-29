"use client";
import { useState, useTransition } from "react";
import { submitWork } from "@/app/actions";

/** The learner's own answers to a lesson's output and self-check. Submitting them opens the model answers. */
export default function WorkBox({ id, initial, submitted }: { id: string; initial: string; submitted: boolean }) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const submit = () =>
    start(async () => {
      try {
        setError("");
        await submitWork(id, text);
      } catch {
        setError("That didn’t save. Check your connection and try again.");
      }
    });
  return (
    <section className="work" aria-labelledby="work-h">
      <h2 id="work-h">Your work</h2>
      <p>{submitted ? "Submitted. The model answers are below. You can still update your work." : "Write your answers to this lesson’s output here, with any self-check answers. The model answers open after you submit. This part isn’t scored."}</p>
      <textarea aria-label="Your work" maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="row">
        <button type="button" className={submitted ? "ghost" : undefined} disabled={pending || text.trim().length < 20} onClick={submit}>
          {pending ? "Saving…" : submitted ? "Update my work" : "Submit and see the model answers"}
        </button>
        {error && <span className="no" role="alert">{error}</span>}
      </div>
    </section>
  );
}
