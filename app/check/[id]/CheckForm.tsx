"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { submitCheck } from "@/app/actions";
import type { CheckResult } from "@/lib/grading";

type Last = CheckResult & { passed: boolean; answers: number[] };

export default function CheckForm(props: { id: string; questions: { q: string; options: string[] }[]; last: Last | null; canSubmit: boolean }) {
  const [answers, setAnswers] = useState<number[]>(props.last?.answers ?? props.questions.map(() => -1));
  const [result, setResult] = useState<Last | null>(props.last);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answers.includes(-1)) { setError("Answer every question first."); return; }
    start(async () => {
      try {
        setError("");
        const r = await submitCheck(props.id, answers);
        setResult({ ...r, answers });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  };

  return (
    <form onSubmit={submit}>
      {props.questions.map((q, i) => (
        <fieldset className="q" key={i}>
          <legend style={{ fontWeight: 600, padding: "0 6px" }}>Question {i + 1}</legend>
          <p style={{ marginTop: 0 }}>{q.q}</p>
          {q.options.map((o, j) => (
            <label className="opt" key={j}>
              <input type="radio" name={`q${i}`} checked={answers[i] === j} onChange={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))} />
              {q.options.length > 2 ? `${String.fromCharCode(97 + j)}) ` : ""}{o}
            </label>
          ))}
          {result && (
            <p className={`small ${result.rows[i].correct ? "ok" : "no"}`}>
              {result.rows[i].correct ? "Correct." : `Answer: ${result.rows[i].answer}.`}{" "}
              <span style={{ fontWeight: 400, color: "var(--mute)" }}>{result.rows[i].rationale}</span>
            </p>
          )}
        </fieldset>
      ))}
      <div className="row">
        <button type="submit" disabled={pending || !props.canSubmit}>{pending ? "Grading…" : "Submit answers"}</button>
        {result && <span className={result.passed ? "ok" : "no"} style={{ fontSize: 20 }}>Latest: {result.pct}% · {result.passed ? "passed" : "not yet passed"}</span>}
        {!props.canSubmit && !result?.passed && <span className="no">No tries left. Ask your instructor for a retake.</span>}
        {error && <span className="no">{error}</span>}
      </div>
      {result?.passed && <p style={{ marginTop: 18 }}><Link className="btn" href="/path">Back to the study path</Link></p>}
    </form>
  );
}
