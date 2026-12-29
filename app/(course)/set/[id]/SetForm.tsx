"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveDraft, submitSet } from "@/app/actions";
import type { SetEntry, SetResult } from "@/lib/grading";

type Result = SetResult & { passed: boolean };
const Mark = ({ ok, points, children }: { ok: boolean; points: number; children: string }) => (
  <li className={ok ? "ok" : "no"}>{children}: {ok ? points : 0} of {points}</li>
);

export default function SetForm(props: { id: string; cases: string[]; draft: SetEntry[] | null; last: Result | null; canSubmit: boolean }) {
  const [entries, setEntries] = useState<SetEntry[]>(props.cases.map((_, i) => props.draft?.[i] ?? { codes: "", proof: "", rule: "" }));
  const [result, setResult] = useState<Result | null>(props.last);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const first = useRef(true);
  const top = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => { saveDraft(props.id, { entries }).catch(() => {}); }, 800);
    return () => clearTimeout(t);
  }, [entries, props.id]);

  const set = (i: number, patch: Partial<SetEntry>) => setEntries((es) => es.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const open = entries.flatMap((e, i) => (e.codes.trim() ? [] : [i + 1]));
    if (open.length) { setError(`Code every case first. Still open: ${open.join(", ")}.`); return; }
    start(async () => {
      try {
        setError("");
        setResult(await submitSet(props.id, entries));
        setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
      } catch {
        setError("That didn’t submit. Check your connection and try again.");
      }
    });
  };

  return (
    <form onSubmit={submit}>
      {result && <p ref={top} className={`score ${result.passed ? "ok" : "no"}`}>{result.pct}% · {result.passed ? "passed" : "not yet passed"}</p>}
      {props.cases.map((text, i) => {
        const r = result?.rows[i];
        return (
          <fieldset className="q" key={i}>
            <legend>Case {i + 1}</legend>
            <p className="record-text">{text}</p>
            <div className="setrow">
              <label>Codes in order<input placeholder="First-listed code first, separated by commas" value={entries[i].codes} onChange={(e) => set(i, { codes: e.target.value })} /></label>
              <label>Rule you used<input placeholder="Guideline section" value={entries[i].rule} onChange={(e) => set(i, { rule: e.target.value })} /></label>
              <label className="wide">Words that prove it<textarea placeholder="Quote from the case" value={entries[i].proof} onChange={(e) => set(i, { proof: e.target.value })} /></label>
            </div>
            {r && (
              <div className="setkey">
                <ul><Mark ok={r.first} points={4}>First-listed diagnosis</Mark><Mark ok={r.rest} points={3}>Additional codes, nothing unsupported</Mark><Mark ok={r.rationale} points={3}>Quote found, rule given</Mark></ul>
                <p><strong>Key: {r.codes}</strong> (rule {r.rule})</p>
                <p>{r.why}</p>
              </div>
            )}
          </fieldset>
        );
      })}
      <div className="row">
        <button type="submit" disabled={pending || !props.canSubmit}>{pending ? "Grading…" : "Submit for grading"}</button>
        {!props.canSubmit && !result?.passed && <span className="no">No tries left. Ask your instructor for a retake.</span>}
        {error && <span className="no" role="alert">{error}</span>}
      </div>
    </form>
  );
}
