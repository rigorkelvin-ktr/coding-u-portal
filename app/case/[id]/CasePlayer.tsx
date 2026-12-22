"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveDraft, submitCase } from "@/app/actions";
import type { CaseResult } from "@/lib/grading";

const QUESTIONS = [
  "Primary procedure", "Approach", "Site, laterality, size, depth", "Additional work",
  "Specimens and pathology status", "Assistants or co-surgeons", "Completion", "Instruments, devices, techniques",
];

type Line = { code: string; proof: string };
type Result = CaseResult & { passed: boolean };

export default function CasePlayer(props: {
  id: string; record: string[]; draft: { lines?: Line[]; ws?: Record<string, string> } | null; last: Result | null; canSubmit: boolean;
}) {
  const [lines, setLines] = useState<Line[]>(props.draft?.lines?.length ? props.draft.lines : [{ code: "", proof: "" }, { code: "", proof: "" }]);
  const [ws, setWs] = useState<Record<string, string>>(props.draft?.ws ?? {});
  const [result, setResult] = useState<Result | null>(props.last);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const sel = useRef("");
  const recordRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Remember the latest selection made inside the record.
  useEffect(() => {
    const onSel = () => {
      const s = window.getSelection();
      if (s && s.rangeCount && s.toString().trim() && recordRef.current?.contains(s.anchorNode)) sel.current = s.toString().trim().replace(/\s+/g, " ");
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);

  // Autosave the worksheet a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => { saveDraft(props.id, { lines, ws }).catch(() => {}); }, 1200);
    return () => clearTimeout(t);
  }, [lines, ws, props.id]);

  const useSelection = (apply: (text: string) => void) => {
    if (!sel.current) { setError("Select words in the record first."); return; }
    setError("");
    apply(sel.current);
  };
  const setLine = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const submit = () =>
    start(async () => {
      try {
        setError("");
        const r = await submitCase(props.id, lines, ws);
        setResult(r);
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });

  return (
    <div className="split">
      <section className="record" aria-label="Medical record" ref={recordRef}>
        <h3 style={{ marginTop: 0 }}>Record</h3>
        <p className="note" style={{ marginTop: 0 }}>Select a sentence, then press “Use selection” beside a row to attach it as proof.</p>
        {props.record.map((para, i) => {
          const k = para.indexOf(":");
          return k > 0 && k < 40 ? <p key={i}><strong>{para.slice(0, k + 1)}</strong>{para.slice(k + 1)}</p> : <p key={i}>{para}</p>;
        })}
      </section>
      <section>
        <h3 style={{ marginTop: 0 }}>Dissection worksheet</h3>
        <div className="ws">
          {QUESTIONS.map((q, i) => (
            <div className="wsrow" key={q}>
              <div className="h">
                <strong>{i + 1}. {q}</strong>
                <button type="button" className="ghost" style={{ minHeight: 36 }} onClick={() => useSelection((t) => setWs((w) => ({ ...w, [`p${i}`]: t })))}>Use selection</button>
              </div>
              <input aria-label={`${q}: answer`} placeholder="Your answer" value={ws[`a${i}`] ?? ""} onChange={(e) => setWs((w) => ({ ...w, [`a${i}`]: e.target.value }))} />
              <textarea aria-label={`${q}: proof`} placeholder="Proof (quote from the record)" value={ws[`p${i}`] ?? ""} onChange={(e) => setWs((w) => ({ ...w, [`p${i}`]: e.target.value }))} />
            </div>
          ))}
          <div className="wsrow" style={{ borderColor: "var(--blue)" }}>
            <strong>9. Final codes</strong>
            <p className="note" style={{ margin: 0 }}>One code per row, with modifiers (for example 12345-RT). Each code needs a quote.</p>
            {lines.map((l, i) => (
              <div className="coderow" key={i}>
                <input aria-label={`Code ${i + 1}`} placeholder="Code" value={l.code} onChange={(e) => setLine(i, { code: e.target.value })} />
                <textarea aria-label={`Proof for code ${i + 1}`} placeholder="Proof (quote)" value={l.proof} onChange={(e) => setLine(i, { proof: e.target.value })} />
                <button type="button" className="ghost" onClick={() => useSelection((t) => setLine(i, { proof: t }))}>Use selection</button>
              </div>
            ))}
            <div className="row">
              <button type="button" className="ghost" onClick={() => setLines((ls) => [...ls, { code: "", proof: "" }])}>Add a code</button>
              <button type="button" className="ghost" onClick={() => setLines((ls) => (ls.length > 1 ? ls.slice(0, -1) : ls))}>Remove last row</button>
            </div>
          </div>
          <div className="row">
            <button type="button" onClick={submit} disabled={pending || !props.canSubmit}>{pending ? "Grading…" : "Submit for grading"}</button>
            {!props.canSubmit && <span className="no">No tries left. Ask your instructor for a retake.</span>}
            {error && <span className="no">{error}</span>}
          </div>
          <div ref={resultRef}>{result && <CaseResultView r={result} />}</div>
        </div>
      </section>
    </div>
  );
}

function CaseResultView({ r }: { r: Result }) {
  return (
    <div className="panel" style={{ marginTop: 18, borderColor: r.passed ? "var(--good)" : "var(--bad)" }}>
      <div className={`score ${r.passed ? "ok" : "no"}`}>{r.pct}%</div>
      <p style={{ margin: ".2em 0 0" }}>{r.passed ? "Passed. Every code matches and is proven." : "Not yet. Review the key, then try again."}</p>
      <div className="scroll">
        <table>
          <thead><tr><th>Key</th><th>You</th><th>Code</th><th>Proof</th><th>Rationale</th></tr></thead>
          <tbody>
            {r.rows.map((x) => (
              <tr key={x.key}>
                <td><strong>{x.key}</strong></td>
                <td>{x.entered ?? <span className="mute">missing</span>}</td>
                <td>{x.codeOk ? <span className="ok">Match</span> : x.modifierIssue ? <span className="no">Check the modifier</span> : <span className="no">No match</span>}</td>
                <td>{!x.codeOk ? <span className="mute">n/a</span> : x.proofOk ? <span className="ok">Found in record</span> : <span className="no">No quote found in the record</span>}</td>
                <td className="small">{x.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {r.extra.length > 0 && <p className="no">Extra codes not in the key (each costs a point): {r.extra.join(", ")}</p>}
    </div>
  );
}
